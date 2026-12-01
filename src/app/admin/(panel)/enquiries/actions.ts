"use server";

import { refresh } from "next/cache";
import { ENQUIRY_STATUSES } from "@/lib/enquiries";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

type Result = { error?: string; ok?: boolean };

export async function updateEnquiry(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const status = String(form.get("status") ?? "");
  const notes = String(form.get("notes") ?? "").trim();
  if (!(ENQUIRY_STATUSES as readonly string[]).includes(status)) return { error: "Choose a status." };
  if (notes.length > 2000) return { error: "Keep notes under 2000 characters." };
  const { error } = await db()
    .from("enquiries")
    .update({ status, notes: notes || null })
    .eq("id", id);
  if (error) return { error: "Could not save. Please try again." };
  refresh();
  return { ok: true };
}

export async function deleteEnquiry(id: number): Promise<Result | void> {
  await requireAdmin();
  const { error } = await db().from("enquiries").delete().eq("id", id);
  if (error) return { error: "Could not delete. Please try again." };
  refresh();
}
