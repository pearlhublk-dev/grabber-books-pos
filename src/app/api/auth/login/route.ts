import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import {
  SESSION_COOKIE,
  SESSION_HOURS,
  sessionToken,
} from "@/lib/server/session";

/**
 * Demo credential check for local use.
 * Configure via env: POS_USER, POS_PASSWORD, POS_SESSION_SECRET.
 * Replace with a real identity provider (e.g. Auth.js) before deploying.
 */

export async function POST(req: NextRequest) {
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request" },
      { status: 400 },
    );
  }

  if (process.env.NODE_ENV === "production" && (!process.env.POS_USER || !process.env.POS_PASSWORD)) {
    return NextResponse.json(
      { success: false, error: "POS_USER and POS_PASSWORD environment variables must be configured in production" },
      { status: 500 },
    );
  }

  const expectedUser = process.env.POS_USER ?? "admin";
  const expectedPass = process.env.POS_PASSWORD ?? "admin123";
  const user = String(body.username ?? "");
  const pass = String(body.password ?? "");

  const userOk =
    user.length === expectedUser.length &&
    timingSafeEqual(Buffer.from(user), Buffer.from(expectedUser));
  const passOk =
    pass.length === expectedPass.length &&
    timingSafeEqual(Buffer.from(pass), Buffer.from(expectedPass));

  if (!userOk || !passOk) {
    return NextResponse.json(
      { success: false, error: "Invalid username or password" },
      { status: 401 },
    );
  }

  const res = NextResponse.json({ success: true, error: null });
  res.cookies.set(SESSION_COOKIE, sessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_HOURS * 3600,
    path: "/",
  });
  return res;

}

export async function DELETE() {
  const res = NextResponse.json({ success: true, error: null });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
