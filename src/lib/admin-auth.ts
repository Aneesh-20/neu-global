import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "ngl_admin_session";

function getSecret(): string {
  return process.env.TRACKING_SESSION_SECRET || "dev-only-tracking-secret-change-me";
}

export function getAdminPasscode(): string {
  return process.env.TRACKING_ADMIN_PASSCODE || "nue-admin-2026";
}

export function signSessionToken(): string {
  const issuedAt = Date.now().toString();
  const sig = createHmac("sha256", getSecret()).update(issuedAt).digest("hex");
  return `${issuedAt}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [issuedAt, sig] = token.split(".");
  if (!issuedAt || !sig) return false;

  const expected = createHmac("sha256", getSecret()).update(issuedAt).digest("hex");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!timingSafeEqual(sigBuf, expBuf)) return false;

  const ageMs = Date.now() - Number(issuedAt);
  // Valid for 7 days
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < 7 * 24 * 60 * 60 * 1000;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
