import "server-only";
import { promises as fs } from "fs";
import path from "path";

/** Recent mobile-reload log (the sale itself is the financial record). */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "reloads.json");

export interface ReloadEntry {
  id: string;
  provider: string;
  mobile: string;
  amount: number;
  saleId: string;
  createdAt: string;
}

async function readAll(): Promise<ReloadEntry[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as ReloadEntry[];
  } catch {
    return [];
  }
}

export async function listReloads(limit = 20): Promise<ReloadEntry[]> {
  return (await readAll())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function logReload(
  entry: Omit<ReloadEntry, "id" | "createdAt">,
): Promise<ReloadEntry> {
  const items = await readAll();
  const record: ReloadEntry = {
    ...entry,
    id: "RL-" + (items.length + 1).toString().padStart(5, "0"),
    createdAt: new Date().toISOString(),
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify([...items, record], null, 2), "utf8");
  await fs.rename(tmp, FILE);
  return record;
}
