import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminPasscode,
  isAdminAuthenticated,
  signSessionToken,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const passcode = String(body.passcode ?? "");
    if (!passcode || passcode !== getAdminPasscode()) {
      return NextResponse.json(
        { error: "Invalid operations passcode." },
        { status: 401 }
      );
    }

    const token = signSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
