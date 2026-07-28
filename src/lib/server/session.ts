import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "pos_session";
export const SESSION_HOURS = 12;

function secret(): string {
  const s = process.env.POS_SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") {
    throw new Error("FATAL: POS_SESSION_SECRET must be set in production!");
  }
  return s ?? "dev-only-secret";
}

export function sessionToken(user: string): string {
  const expiresAt = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = `${user}.${expiresAt}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { valid: boolean; user?: string } {
  if (!token) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 3) return { valid: false };

  const [user, expiresAtStr, sig] = parts;
  const expiresAt = Number(expiresAtStr);

  if (isNaN(expiresAt) || Date.now() > expiresAt) {
    return { valid: false };
  }

  const payload = `${user}.${expiresAt}`;
  const expectedSig = createHmac("sha256", secret()).update(payload).digest("hex");

  if (sig.length !== expectedSig.length) return { valid: false };

  const validSig = timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  if (!validSig) return { valid: false };

  return { valid: true, user };
}
