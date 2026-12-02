"use server";

import { CAREER_KINDS } from "@/lib/careers";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { contentChanged } from "@/lib/server/revalidate";

type Result = { error?: string; ok?: boolean };

function readCareer(form: FormData) {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const row = {
    kind: get("kind"),
    title: get("title"),
    location: get("location"),
    commitment: get("commitment"),
    description: get("description"),
    published: form.get("published") === "on",
  };
  if (!(CAREER_KINDS as readonly string[]).includes(row.kind)) return { error: "Choose Job or Volunteer." };
  if (!row.title || row.title.length > 120) return { error: "Enter a title (max 120 characters)." };
  if (row.location.length > 120) return { error: "Keep the location under 120 characters." };
  if (row.commitment.length > 60) return { error: "Keep the type under 60 characters." };
  if (row.description.length > 3000) return { error: "Keep the description under 3000 characters." };
  return { row };
}

export async function addCareer(_prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const read = readCareer(form);
  if (!read.row) return { error: read.error };
  const { error } = await db().from("careers").insert(read.row);
  if (error) return { error: "Could not save. Please try again." };
  contentChanged("careers");
  return { ok: true };
}

export async function updateCareer(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const read = readCareer(form);
  if (!read.row) return { error: read.error };
  const { data, error } = await db().from("careers").update(read.row).eq("id", id).select("id").maybeSingle();
  if (error) return { error: "Could not save. Please try again." };
  if (!data) return { error: "This opening no longer exists." };
  contentChanged("careers");
  return { ok: true };
}

/** Applications for this opening are kept; they still show the opening's title. */
export async function deleteCareer(id: number): Promise<Result | void> {
  await requireAdmin();
  const { error } = await db().from("careers").delete().eq("id", id);
  if (error) return { error: "Could not delete. Please try again." };
  contentChanged("careers");
}
