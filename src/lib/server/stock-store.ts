import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { findById } from "./product-repo";
import { upsertOverride } from "./product-write-store";

/**
 * Stock operations for the local/demo backend: goods received (GRN), customer
 * returns (restock) and damages (write-off). Each applies a signed quantity
 * change to the product and appends an append-only movement, mirroring the
 * Supabase stock_movements ledger.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const DOCS_FILE = path.join(DATA_DIR, "stock-docs.json");
const MOVES_FILE = path.join(DATA_DIR, "stock-movements.json");

export type StockOpType = "grn" | "return" | "damage";

/** +1 adds stock, -1 removes it. */
export const DIRECTION: Record<StockOpType, 1 | -1> = {
  grn: 1,
  return: 1,
  damage: -1,
};

export interface StockLineInput {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

export interface StockLine {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface StockDoc {
  id: string;
  type: StockOpType;
  party: string | null;
  reference: string | null;
  note: string | null;
  date: string;
  lines: StockLine[];
  total: number;
  createdAt: string;
}

interface Movement {
  id: string;
  productId: string;
  delta: number;
  balanceAfter: number;
  reason: StockOpType;
  reference: string;
  createdAt: string;
}

async function readJson<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

async function writeJson<T>(file: string, items: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = file + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export async function createStockDoc(
  type: StockOpType,
  input: {
    party?: string;
    reference?: string;
    note?: string;
    date?: string;
    lines: StockLineInput[];
  },
): Promise<StockDoc> {
  if (!input.lines?.length) throw new Error("Add at least one line");

  const dir = DIRECTION[type];
  const lines: StockLine[] = [];
  const movements = await readJson<Movement>(MOVES_FILE);

  for (const l of input.lines) {
    const product = findById(l.productId);
    if (!product) throw new Error(`Unknown product: ${l.productId}`);
    const qty = Number(l.quantity);
    if (!(qty > 0)) throw new Error(`Invalid quantity for ${product.name}`);
    if (dir < 0 && product.quantity < qty) {
      throw new Error(
        `Only ${product.quantity} of ${product.name} in stock`,
      );
    }

    const unitPrice =
      l.unitPrice != null ? Number(l.unitPrice) : product.costPrice;
    const newQty = Math.max(0, product.quantity + dir * qty);

    // GRN updates the product's cost price to the latest received cost.
    await upsertOverride({
      ...product,
      quantity: newQty,
      costPrice: type === "grn" && l.unitPrice != null ? unitPrice : product.costPrice,
    });

    movements.push({
      id: "MV-" + randomUUID().slice(0, 8),
      productId: product.id,
      delta: dir * qty,
      balanceAfter: newQty,
      reason: type,
      reference: input.reference ?? "",
      createdAt: new Date().toISOString(),
    });

    lines.push({ productId: product.id, name: product.name, quantity: qty, unitPrice });
  }

  await writeJson(MOVES_FILE, movements);

  const doc: StockDoc = {
    id: type.toUpperCase() + "-" + randomUUID().slice(0, 8),
    type,
    party: input.party?.trim() || null,
    reference: input.reference?.trim() || null,
    note: input.note?.trim() || null,
    date: input.date || new Date().toISOString().slice(0, 10),
    lines,
    total: lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
    createdAt: new Date().toISOString(),
  };

  const docs = await readJson<StockDoc>(DOCS_FILE);
  await writeJson(DOCS_FILE, [...docs, doc]);
  return doc;
}

export async function listStockDocs(
  type: StockOpType,
  limit = 50,
): Promise<StockDoc[]> {
  const docs = await readJson<StockDoc>(DOCS_FILE);
  return docs
    .filter((d) => d.type === type)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
