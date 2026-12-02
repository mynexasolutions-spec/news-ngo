"use server";

import { refresh } from "next/cache";
import { APPLICATION_STATUSES } from "@/lib/careers";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { deleteFile } from "@/lib/server/imagekit";

type Result = { error?: string; ok?: boolean };

export async function updateApplication(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const status = String(form.get("status") ?? "");
  const notes = String(form.get("notes") ?? "").trim();
  if (!(APPLICATION_STATUSES as readonly string[]).includes(status)) return { error: "Choose a status." };
  if (notes.length > 2000) return { error: "Keep notes under 2000 characters." };
  const { error } = await db()
    .from("career_applications")
    .update({ status, notes: notes || null })
    .eq("id", id);
  if (error) return { error: "Could not save. Please try again." };
  refresh();
  return { ok: true };
}

/** Deletes the application and its resume file. */
export async function deleteApplication(id: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db()
    .from("career_applications")
    .delete()
    .eq("id", id)
    .select("resume_file_id")
    .maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  await deleteFile(data?.resume_file_id);
  refresh();
}
