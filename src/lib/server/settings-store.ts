import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { settingsSchema, DEFAULT_SETTINGS, type Settings } from "@/lib/settings";

/** Single-record business settings for the local/demo backend. */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "settings.json");

export async function readSettings(): Promise<Settings> {
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8"));
    return settingsSchema.parse({ ...DEFAULT_SETTINGS, ...raw });
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function writeSettings(input: unknown): Promise<Settings> {
  const settings = settingsSchema.parse(input);
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(settings, null, 2), "utf8");
  await fs.rename(tmp, FILE);
  return settings;
}
