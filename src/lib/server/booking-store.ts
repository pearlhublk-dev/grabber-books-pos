import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Booking engine shared by Rooms (hotel nights) and Rent (rental days). A
 * booking has a subject (room/item), a per-period rate, a date range, optional
 * extras and a refundable deposit. Checking out settles into a sale.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "bookings.json");

export type BookingType = "room" | "rent";
export type BookingStatus = "booked" | "active" | "closed";

export interface BookingExtra {
  id: string;
  description: string;
  amount: number;
}

export interface Booking {
  id: string;
  type: BookingType;
  customer: string;
  phone: string;
  subject: string;
  rate: number;
  startDate: string;
  endDate: string;
  deposit: number;
  status: BookingStatus;
  extras: BookingExtra[];
  createdAt: string;
  updatedAt: string;
}

async function readAll(): Promise<Booking[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Booking[];
  } catch {
    return [];
  }
}
async function writeAll(items: Booking[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export function bookingTotals(b: Booking) {
  let duration = 0;
  if (b.startDate && b.endDate) {
    const days = Math.round(
      (new Date(b.endDate).getTime() - new Date(b.startDate).getTime()) /
        86_400_000,
    );
    duration = Math.max(1, days);
  }
  const stayCharge = duration * (Number(b.rate) || 0);
  const extras = b.extras.reduce((s, e) => s + e.amount, 0);
  return { duration, stayCharge, extras, total: stayCharge + extras };
}

export async function listBookings(type: BookingType): Promise<Booking[]> {
  return (await readAll())
    .filter((b) => b.type === type)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getBooking(id: string): Promise<Booking | null> {
  return (await readAll()).find((b) => b.id === id) ?? null;
}

export async function createBooking(type: BookingType): Promise<Booking> {
  const today = new Date().toISOString().slice(0, 10);
  const booking: Booking = {
    id: (type === "room" ? "BK-" : "RN-") + randomUUID().slice(0, 8),
    type,
    customer: "",
    phone: "",
    subject: "",
    rate: 0,
    startDate: today,
    endDate: "",
    deposit: 0,
    status: "booked",
    extras: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await writeAll([...(await readAll()), booking]);
  return booking;
}

async function mutate(
  id: string,
  fn: (b: Booking) => Booking,
): Promise<Booking | null> {
  const items = await readAll();
  const current = items.find((b) => b.id === id);
  if (!current) return null;
  const next = { ...fn(current), updatedAt: new Date().toISOString() };
  await writeAll(items.map((b) => (b.id === id ? next : b)));
  return next;
}

export async function updateMeta(
  id: string,
  meta: Partial<
    Pick<
      Booking,
      "customer" | "phone" | "subject" | "rate" | "startDate" | "endDate" | "deposit" | "status"
    >
  >,
): Promise<Booking | null> {
  return mutate(id, (b) => ({
    ...b,
    ...meta,
    rate: meta.rate != null ? Number(meta.rate) || 0 : b.rate,
    deposit: meta.deposit != null ? Number(meta.deposit) || 0 : b.deposit,
  }));
}

export async function addExtra(
  id: string,
  description: string,
  amount: number,
): Promise<Booking | null> {
  return mutate(id, (b) => ({
    ...b,
    extras: [
      ...b.extras,
      { id: "X-" + randomUUID().slice(0, 6), description, amount },
    ],
  }));
}

export async function removeExtra(
  id: string,
  extraId: string,
): Promise<Booking | null> {
  return mutate(id, (b) => ({
    ...b,
    extras: b.extras.filter((e) => e.id !== extraId),
  }));
}

export async function removeBooking(id: string): Promise<void> {
  const items = await readAll();
  await writeAll(items.filter((b) => b.id !== id));
}
