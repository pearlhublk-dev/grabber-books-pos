import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Sale } from "@/lib/types";

/**
 * File-backed sales store for local/dev use.
 * Swap this module for a database-backed implementation in production —
 * callers only depend on listSales/createSale.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const SALES_FILE = path.join(DATA_DIR, "sales.json");

async function readAll(): Promise<Sale[]> {
  try {
    const raw = await fs.readFile(SALES_FILE, "utf8");
    return JSON.parse(raw) as Sale[];
  } catch {
    return [];
  }
}

async function writeAll(sales: Sale[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = SALES_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(sales, null, 2), "utf8");
  await fs.rename(tmp, SALES_FILE);
}

export async function listSales(limit = 100): Promise<Sale[]> {
  const sales = await readAll();
  return sales
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function findSaleById(id: string): Promise<Sale | null> {
  const sales = await readAll();
  return sales.find((s) => s.id === id) ?? null;
}

export async function createSale(
  input: Omit<Sale, "id" | "createdAt">,
): Promise<Sale> {
  const sale: Sale = {
    ...input,
    id: "S-" + randomUUID().slice(0, 8).toUpperCase(),
    createdAt: new Date().toISOString(),
  };
  const sales = await readAll();
  await writeAll([...sales, sale]);
  return sale;
}

export async function salesStats() {
  const sales = await readAll();
  const today = new Date().toISOString().slice(0, 10);
  const todaySales = sales.filter((s) => s.createdAt.startsWith(today));
  return {
    todayCount: todaySales.length,
    todayRevenue: todaySales.reduce((sum, s) => sum + s.total, 0),
    totalCount: sales.length,
    totalRevenue: sales.reduce((sum, s) => sum + s.total, 0),
  };
}
