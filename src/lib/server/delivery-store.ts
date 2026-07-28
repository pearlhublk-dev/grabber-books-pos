import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { findById } from "./product-repo";

/**
 * Delivery orders — customer + address + driver + status, with the same
 * item/send engine as restaurant orders. Settling converts to a sale.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "delivery-orders.json");

export type DeliveryStatus = "new" | "preparing" | "out" | "delivered";

export interface DeliveryLine {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  sentQty: number;
}

export interface DeliveryOrder {
  id: string;
  customer: string;
  phone: string;
  address: string;
  driver: string;
  status: DeliveryStatus;
  lines: DeliveryLine[];
  createdAt: string;
  updatedAt: string;
}

async function readAll(): Promise<DeliveryOrder[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as DeliveryOrder[];
  } catch {
    return [];
  }
}

async function writeAll(items: DeliveryOrder[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export function orderTotal(o: DeliveryOrder): number {
  return o.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
}

export async function listActive(): Promise<DeliveryOrder[]> {
  return (await readAll()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function getOrder(id: string): Promise<DeliveryOrder | null> {
  return (await readAll()).find((o) => o.id === id) ?? null;
}

export async function createOrder(): Promise<DeliveryOrder> {
  const order: DeliveryOrder = {
    id: "DEL-" + randomUUID().slice(0, 8),
    customer: "",
    phone: "",
    address: "",
    driver: "",
    status: "new",
    lines: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await writeAll([...(await readAll()), order]);
  return order;
}

async function mutate(
  id: string,
  fn: (o: DeliveryOrder) => DeliveryOrder,
): Promise<DeliveryOrder | null> {
  const items = await readAll();
  const current = items.find((o) => o.id === id);
  if (!current) return null;
  const next = { ...fn(current), updatedAt: new Date().toISOString() };
  await writeAll(items.map((o) => (o.id === id ? next : o)));
  return next;
}

export async function updateMeta(
  id: string,
  meta: Partial<Pick<DeliveryOrder, "customer" | "phone" | "address" | "driver" | "status">>,
): Promise<DeliveryOrder | null> {
  return mutate(id, (o) => ({ ...o, ...meta }));
}

export async function addItem(
  id: string,
  productId: string,
  qty = 1,
): Promise<DeliveryOrder | null> {
  const product = findById(productId);
  if (!product) throw new Error(`Unknown product: ${productId}`);
  return mutate(id, (o) => {
    const existing = o.lines.find((l) => l.productId === productId);
    const lines = existing
      ? o.lines.map((l) =>
          l.productId === productId ? { ...l, quantity: l.quantity + qty } : l,
        )
      : [
          ...o.lines,
          {
            productId,
            name: product.name,
            unitPrice: product.salePrice,
            quantity: qty,
            sentQty: 0,
          },
        ];
    return { ...o, lines };
  });
}

export async function setQty(
  id: string,
  productId: string,
  quantity: number,
): Promise<DeliveryOrder | null> {
  return mutate(id, (o) => ({
    ...o,
    lines:
      quantity <= 0
        ? o.lines.filter((l) => l.productId !== productId)
        : o.lines.map((l) =>
            l.productId === productId ? { ...l, quantity } : l,
          ),
  }));
}

export async function markSent(
  id: string,
): Promise<{ order: DeliveryOrder | null; sent: { name: string; quantity: number }[] }> {
  const sent: { name: string; quantity: number }[] = [];
  const order = await mutate(id, (o) => ({
    ...o,
    lines: o.lines.map((l) => {
      const delta = l.quantity - l.sentQty;
      if (delta > 0) sent.push({ name: l.name, quantity: delta });
      return { ...l, sentQty: l.quantity };
    }),
  }));
  return { order, sent };
}

export async function removeOrder(id: string): Promise<void> {
  const items = await readAll();
  await writeAll(items.filter((o) => o.id !== id));
}
