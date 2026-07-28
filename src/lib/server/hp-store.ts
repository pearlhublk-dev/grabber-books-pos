import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

/** Hire-purchase agreements: a total paid off over installments. */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "hire-purchase.json");

export interface HPPayment {
  id: string;
  amount: number;
  date: string;
}
export interface HPAgreement {
  id: string;
  customer: string;
  phone: string;
  item: string;
  total: number;
  downPayment: number;
  installments: number;
  payments: HPPayment[];
  status: "active" | "completed";
  createdAt: string;
}

async function readAll(): Promise<HPAgreement[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as HPAgreement[];
  } catch {
    return [];
  }
}
async function writeAll(items: HPAgreement[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export function hpBalance(a: HPAgreement) {
  const paid = a.downPayment + a.payments.reduce((s, p) => s + p.amount, 0);
  const balance = Math.max(0, a.total - paid);
  const installmentAmount =
    a.installments > 0 ? Math.ceil((a.total - a.downPayment) / a.installments) : 0;
  return { paid, balance, installmentAmount };
}

export async function listAgreements(): Promise<HPAgreement[]> {
  return (await readAll()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function getAgreement(id: string): Promise<HPAgreement | null> {
  return (await readAll()).find((a) => a.id === id) ?? null;
}

export async function createAgreement(input: {
  customer: string;
  phone?: string;
  item: string;
  total: number;
  downPayment?: number;
  installments: number;
}): Promise<HPAgreement> {
  const agreement: HPAgreement = {
    id: "HP-" + randomUUID().slice(0, 8),
    customer: input.customer.trim(),
    phone: input.phone?.trim() ?? "",
    item: input.item.trim(),
    total: Number(input.total) || 0,
    downPayment: Math.max(0, Number(input.downPayment) || 0),
    installments: Math.max(1, Math.floor(Number(input.installments) || 1)),
    payments: [],
    status: "active",
    createdAt: new Date().toISOString(),
  };
  await writeAll([...(await readAll()), agreement]);
  return agreement;
}

export async function addPayment(
  id: string,
  amount: number,
): Promise<HPAgreement | null> {
  const items = await readAll();
  const current = items.find((a) => a.id === id);
  if (!current) return null;
  const payment: HPPayment = {
    id: "P-" + randomUUID().slice(0, 6),
    amount: Math.max(0, Number(amount) || 0),
    date: new Date().toISOString(),
  };
  const payments = [...current.payments, payment];
  const paid = current.downPayment + payments.reduce((s, p) => s + p.amount, 0);
  const next: HPAgreement = {
    ...current,
    payments,
    status: paid >= current.total ? "completed" : "active",
  };
  await writeAll(items.map((a) => (a.id === id ? next : a)));
  return next;
}
