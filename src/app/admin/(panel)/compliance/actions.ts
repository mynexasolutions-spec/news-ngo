"use server";

import type { ComplianceKind, Photo, Registration, SiteSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

export type ComplianceState = { error?: string; ok?: boolean };
type Result = { error?: string };

/** The registration cards (12A, 80G, PAN…), stored with the other organisation details. */
export async function saveRegistrations(_prev: ComplianceState, form: FormData): Promise<ComplianceState> {
  await requireAdmin();
  const all = (k: string) => form.getAll(k).map((v) => String(v).trim());
  const titles = all("reg_title");
  const subs = all("reg_sub");
  const values = all("reg_value");
  const registrations: Registration[] = titles
    .map((title, i) => ({ title, sub: subs[i] ?? "", value: values[i] ?? "" }))
    .filter((r) => r.title || r.sub || r.value);
  if (registrations.some((r) => !r.title || !r.value)) return { error: "Each registration needs a name and a number." };
  if (registrations.length > 24 || registrations.some((r) => r.title.length > 80 || r.sub.length > 120 || r.value.length > 80))
    return { error: "Up to 24 registrations. Keep names, details and numbers short." };
  if (new Set(registrations.map((r) => r.title)).size !== registrations.length)
    return { error: "Two registrations have the same name." };

  const { data: row, error: readError } = await db().from("settings").select("data").eq("id", 1).maybeSingle();
  if (readError || !row) return { error: "Could not load the current details. Please try again." };
  const data: SiteSettings = { ...(row.data as SiteSettings), registrations };
  const { error } = await db().from("settings").upsert({ id: 1, data, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save. Please try again." };
  contentChanged("settings");
  return { ok: true };
}

function readDoc(form: FormData, kind: ComplianceKind): { title: string; details: string } | { error: string } {
  const title = String(form.get("title") ?? "").trim();
  const details = String(form.get("details") ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (!title || title.length > 150) return { error: "Enter a title (max 150 characters)." };
  if (kind === "policy" && !details) return { error: "Write the policy text." };
  const max = kind === "policy" ? 10000 : 300;
  if (details.length > max) return { error: `The text can be up to ${max} characters.` };
  return { title, details };
}

export async function addDoc(kind: ComplianceKind, _prev: ComplianceState, form: FormData): Promise<ComplianceState> {
  await requireAdmin();
  if (kind !== "certificate" && kind !== "policy") return { error: "Unknown type." };
  const fields = readDoc(form, kind);
  if ("error" in fields) return fields;

  let photo: Photo | null = null;
  if (kind === "certificate") {
    const picked = readPhoto(form.get("photo"));
    if (!picked) return { error: "Choose the certificate image." };
    if ("error" in picked) return picked;
    try {
      photo = await uploadPhoto(picked.file, "compliance");
    } catch (err) {
      console.error("Certificate upload failed", err);
      return { error: "Upload failed. Please try again." };
    }
  }

  const { data: last } = await db()
    .from("compliance_docs")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await db()
    .from("compliance_docs")
    .insert({ kind, ...fields, photo, sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) {
    console.error("Compliance insert failed", error);
    await releasePhoto(photo);
    return { error: "Could not save. Please try again." };
  }
  contentChanged("compliance");
  return { ok: true };
}

export async function updateDoc(id: number, _prev: ComplianceState, form: FormData): Promise<ComplianceState> {
  await requireAdmin();
  const { data: row } = await db().from("compliance_docs").select("kind, photo").eq("id", id).maybeSingle();
  if (!row) return { error: "This item no longer exists." };
  const fields = readDoc(form, row.kind as ComplianceKind);
  if ("error" in fields) return fields;

  let photo: Photo | undefined;
  if (row.kind === "certificate") {
    const picked = readPhoto(form.get("photo"));
    if (picked && "error" in picked) return picked;
    if (picked) {
      try {
        photo = await uploadPhoto(picked.file, "compliance");
      } catch (err) {
        console.error("Certificate upload failed", err);
        return { error: "Upload failed. Please try again." };
      }
    }
  }

  const { error } = await db()
    .from("compliance_docs")
    .update({ ...fields, ...(photo ? { photo } : {}) })
    .eq("id", id);
  if (error) {
    if (photo) await releasePhoto(photo);
    return { error: "Could not save. Please try again." };
  }
  if (photo) await releasePhoto(row.photo as Photo);
  contentChanged("compliance");
  return { ok: true };
}

/** Moves an item one place earlier (-1) or later (1) among items of its own kind. */
export async function moveDoc(id: number, step: -1 | 1): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("compliance_docs").select("id, kind, sort_order").order("sort_order").order("id");
  if (error || !data) return { error: "Could not reorder. Please try again." };
  const kind = data.find((d) => d.id === id)?.kind;
  const order = data.filter((d) => d.kind === kind).map((d) => d.id);
  const i = order.indexOf(id);
  const j = i + step;
  if (i < 0 || j < 0 || j >= order.length) return;
  [order[i], order[j]] = [order[j], order[i]];
  for (const [pos, docId] of order.entries()) {
    const res = await db().from("compliance_docs").update({ sort_order: pos }).eq("id", docId);
    if (res.error) return { error: "Could not reorder. Please try again." };
  }
  contentChanged("compliance");
}

export async function deleteDoc(id: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("compliance_docs").delete().eq("id", id).select("photo").maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  await releasePhoto(data?.photo as Photo | undefined);
  contentChanged("compliance");
}
