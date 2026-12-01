import { SignJWT, jwtVerify } from "jose";

// Kept free of next/headers so both proxy.ts and server code can use it.

export const SESSION_COOKIE = "news_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function key() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  return new TextEncoder().encode(secret);
}

/** `pv` is the admin's password_changed_at (unix seconds); a password change invalidates older tokens. */
export async function signSession(pv: number): Promise<string> {
  return new SignJWT({ pv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key());
}

export async function readSession(token: string | undefined): Promise<{ pv: number } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.sub !== "admin" || typeof payload.pv !== "number") return null;
    return { pv: payload.pv };
  } catch {
    return null;
  }
}

export const toUnixSeconds = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);
