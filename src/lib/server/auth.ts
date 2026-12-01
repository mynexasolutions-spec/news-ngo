import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, readSession, signSession, toUnixSeconds } from "@/lib/auth-token";
import { db } from "./db";

export type AdminRow = { email: string; password_hash: string; password_changed_at: string };

export async function getAdminRow(): Promise<AdminRow | null> {
  const { data, error } = await db()
    .from("admin")
    .select("email, password_hash, password_changed_at")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`Could not read admin: ${error.message}`);
  return data;
}

/** The signed-in admin, or null. Checks the cookie signature and that the password hasn't changed since. */
export const getAdmin = cache(async (): Promise<{ email: string } | null> => {
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const admin = await getAdminRow();
  if (!admin || toUnixSeconds(admin.password_changed_at) !== session.pv) return null;
  return { email: admin.email };
});

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<{ email: string }> {
  // Verifying the login cookie reads the current time, which must not happen while prerendering.
  await connection();
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function startSession(passwordChangedAt: string) {
  const token = await signSession(toUnixSeconds(passwordChangedAt));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
