import "server-only";
import { promises as fs } from "fs";
import { readFileSync } from "fs";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Generic file-backed CRUD store for simple management collections
 * (categories, brands, suppliers, customers, expenses, …) in the local/demo
 * backend. One JSON file per collection under data/. In the durable backend
 * these become RLS-scoped Supabase tables; the API contract stays the same.
 */
const DATA_DIR = path.join(process.cwd(), "data");

export interface Entity {
  id: string;
  createdAt: string;
  [key: string]: unknown;
}

function fileFor(name: string): string {
  return path.join(DATA_DIR, `collection-${name}.json`);
}

async function readAll(name: string): Promise<Entity[]> {
  try {
    return JSON.parse(await fs.readFile(fileFor(name), "utf8")) as Entity[];
  } catch {
    return [];
  }
}

async function writeAll(name: string, items: Entity[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = fileFor(name) + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, fileFor(name));
}

export function listSync(name: string): Entity[] {
  try {
    return JSON.parse(readFileSync(fileFor(name), "utf8")) as Entity[];
  } catch {
    return [];
  }
}

export async function listCollection(name: string): Promise<Entity[]> {
  const items = await readAll(name);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getEntity(
  name: string,
  id: string,
): Promise<Entity | null> {
  const items = await readAll(name);
  return items.find((e) => e.id === id) ?? null;
}

export async function createEntity(
  name: string,
  data: Record<string, unknown>,
): Promise<Entity> {
  const items = await readAll(name);
  const entity: Entity = {
    ...data,
    id: name.slice(0, 3).toUpperCase() + "-" + randomUUID().slice(0, 8),
    createdAt: new Date().toISOString(),
  };
  await writeAll(name, [...items, entity]);
  return entity;
}

export async function updateEntity(
  name: string,
  id: string,
  data: Record<string, unknown>,
): Promise<Entity | null> {
  const items = await readAll(name);
  const existing = items.find((e) => e.id === id);
  if (!existing) return null;
  const updated: Entity = { ...existing, ...data, id, createdAt: existing.createdAt };
  await writeAll(
    name,
    items.map((e) => (e.id === id ? updated : e)),
  );
  return updated;
}

export async function deleteEntity(name: string, id: string): Promise<boolean> {
  const items = await readAll(name);
  if (!items.some((e) => e.id === id)) return false;
  await writeAll(
    name,
    items.filter((e) => e.id !== id),
  );
  return true;
}
