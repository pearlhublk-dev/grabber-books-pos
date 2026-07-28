import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Play-area sessions billed by time. Check-in stamps the start; check-out bills
 * elapsed hours × the hourly rate as a sale.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "play-sessions.json");

export interface PlaySession {
  id: string;
  name: string;
  ratePerHour: number;
  startTime: string;
}

async function readAll(): Promise<PlaySession[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as PlaySession[];
  } catch {
    return [];
  }
}
async function writeAll(items: PlaySession[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

/** Elapsed hours (min 1 minute) and the charge for a session at `now`. */
export function sessionCharge(session: PlaySession, now = Date.now()) {
  const ms = Math.max(60_000, now - new Date(session.startTime).getTime());
  const hours = ms / 3_600_000;
  const charge = Math.ceil(hours * session.ratePerHour);
  return { minutes: Math.round(ms / 60_000), hours, charge };
}

export async function listSessions(): Promise<PlaySession[]> {
  return (await readAll()).sort((a, b) =>
    b.startTime.localeCompare(a.startTime),
  );
}

export async function getSession(id: string): Promise<PlaySession | null> {
  return (await readAll()).find((s) => s.id === id) ?? null;
}

export async function checkIn(
  name: string,
  ratePerHour: number,
): Promise<PlaySession> {
  const session: PlaySession = {
    id: "PLY-" + randomUUID().slice(0, 8),
    name: name.trim() || "Guest",
    ratePerHour: Math.max(0, Number(ratePerHour) || 0),
    startTime: new Date().toISOString(),
  };
  await writeAll([...(await readAll()), session]);
  return session;
}

export async function removeSession(id: string): Promise<void> {
  const items = await readAll();
  await writeAll(items.filter((s) => s.id !== id));
}
