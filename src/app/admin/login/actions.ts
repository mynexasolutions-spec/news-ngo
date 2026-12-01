"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminRow, startSession } from "@/lib/server/auth";
import { clearLoginFailures, loginBlockedFor, recordLoginFailure } from "@/lib/server/rate-limit";

export type LoginState = { error?: string; email?: string };

// Compared against when no admin exists, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = "$2b$12$HleuolaKo/RP7JYf8WMYKumwjBJAvJU5PJ.0AQFvo9AxMEhYcduse";

/** Only same-site /admin paths are allowed as the post-login destination. */
function safeNext(next: string) {
  return /^\/admin(\/|\?|$)/.test(next) && !next.startsWith("//") ? next : "/admin";
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? ""));

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";

  const wait = await loginBlockedFor(ip);
  if (wait) return { email, error: `Too many wrong attempts. Try again in ${wait} minute${wait > 1 ? "s" : ""}.` };

  if (!email || !password) return { email, error: "Enter your email and password." };

  const admin = await getAdminRow();
  const match = await bcrypt.compare(password, admin?.password_hash ?? DUMMY_HASH);
  if (!admin || !match || admin.email.toLowerCase() !== email) {
    await recordLoginFailure(ip);
    return { email, error: "Email or password is incorrect." };
  }

  await clearLoginFailures(ip);
  await startSession(admin.password_changed_at);
  redirect(next);
}
