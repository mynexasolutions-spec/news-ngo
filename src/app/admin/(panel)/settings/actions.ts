"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { getAdminRow, requireAdmin, startSession } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { clearLoginFailures, loginBlockedFor, recordLoginFailure } from "@/lib/server/rate-limit";

export type PasswordState = { error?: string; ok?: boolean };

export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const wait = await loginBlockedFor(ip);
  if (wait) return { error: `Too many wrong attempts. Try again in ${wait} minute${wait > 1 ? "s" : ""}.` };

  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  if (next.length > 72) return { error: "New password must be at most 72 characters." };
  if (next !== confirm) return { error: "The new passwords do not match." };

  const admin = await getAdminRow();
  if (!admin || !(await bcrypt.compare(current, admin.password_hash))) {
    await recordLoginFailure(ip);
    return { error: "Current password is incorrect." };
  }
  if (current === next) return { error: "Choose a password different from the current one." };

  const { data, error } = await db()
    .from("admin")
    .update({ password_hash: await bcrypt.hash(next, 12), password_changed_at: new Date().toISOString() })
    .eq("id", 1)
    .select("password_changed_at")
    .single();
  if (error) return { error: "Could not update the password. Please try again." };

  await clearLoginFailures(ip);
  // Older sessions on other devices stop working; this one gets a fresh cookie.
  await startSession(data.password_changed_at);
  return { ok: true };
}
