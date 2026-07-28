import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { findById } from "./product-repo";

/**
 * Live restaurant orders, one open order per table, persisted server-side so a
 * cashier can move between tables/devices without losing an order. Settling an
 * order converts it into a sale (handled by the API route) and clears it here.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "restaurant-orders.json");

export interface OrderLine {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  /** How many of this line have already been sent to the kitchen/bar. */
  sentQty: number;
}

export interface Order {
  tableId: string;
  lines: OrderLine[];
  updatedAt: string;
}

type OrderMap = Record<string, Order>;

async function readAll(): Promise<OrderMap> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as OrderMap;
  } catch {
    return {};
  }
}

async function writeAll(map: OrderMap): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(map, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

function orderTotal(order: Order): number {
  return order.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
}

export async function getOrder(tableId: string): Promise<Order | null> {
  return (await readAll())[tableId] ?? null;
}

export async function listOpenOrders(): Promise<
  { tableId: string; total: number; items: number }[]
> {
  const map = await readAll();
  return Object.values(map).map((o) => ({
    tableId: o.tableId,
    total: orderTotal(o),
    items: o.lines.reduce((s, l) => s + l.quantity, 0),
  }));
}

async function mutate(
  tableId: string,
  fn: (order: Order) => Order | null,
): Promise<Order | null> {
  const map = await readAll();
  const current: Order = map[tableId] ?? {
    tableId,
    lines: [],
    updatedAt: new Date().toISOString(),
  };
  const next = fn(current);
  if (next === null || next.lines.length === 0) {
    delete map[tableId];
    await writeAll(map);
    return null;
  }
  next.updatedAt = new Date().toISOString();
  map[tableId] = next;
  await writeAll(map);
  return next;
}

export async function addItem(
  tableId: string,
  productId: string,
  qty = 1,
): Promise<Order | null> {
  const product = findById(productId);
  if (!product) throw new Error(`Unknown product: ${productId}`);
  return mutate(tableId, (order) => {
    const existing = order.lines.find((l) => l.productId === productId);
    const lines = existing
      ? order.lines.map((l) =>
          l.productId === productId ? { ...l, quantity: l.quantity + qty } : l,
        )
      : [
          ...order.lines,
          {
            productId,
            name: product.name,
            unitPrice: product.salePrice,
            quantity: qty,
            sentQty: 0,
          },
        ];
    return { ...order, lines };
  });
}

export async function setQty(
  tableId: string,
  productId: string,
  quantity: number,
): Promise<Order | null> {
  return mutate(tableId, (order) => ({
    ...order,
    lines:
      quantity <= 0
        ? order.lines.filter((l) => l.productId !== productId)
        : order.lines.map((l) =>
            l.productId === productId ? { ...l, quantity } : l,
          ),
  }));
}

export async function removeItem(
  tableId: string,
  productId: string,
): Promise<Order | null> {
  return mutate(tableId, (order) => ({
    ...order,
    lines: order.lines.filter((l) => l.productId !== productId),
  }));
}

/** Mark all outstanding quantities as sent; return the newly-sent lines. */
export async function markSent(
  tableId: string,
): Promise<{ order: Order | null; sent: { name: string; quantity: number }[] }> {
  const sent: { name: string; quantity: number }[] = [];
  const order = await mutate(tableId, (o) => ({
    ...o,
    lines: o.lines.map((l) => {
      const delta = l.quantity - l.sentQty;
      if (delta > 0) sent.push({ name: l.name, quantity: delta });
      return { ...l, sentQty: l.quantity };
    }),
  }));
  return { order, sent };
}

export async function clearOrder(tableId: string): Promise<void> {
  const map = await readAll();
  delete map[tableId];
  await writeAll(map);
}
