"use server";

import type { Photo } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

type Result = { error?: string; ok?: boolean };

const readName = (form: FormData) => String(form.get("name") ?? "").trim();

export async function addPartner(_prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const name = readName(form);
  if (!name || name.length > 120) return { error: "Enter the organisation's name (max 120 characters)." };
  const picked = readPhoto(form.get("photo"));
  if (!picked) return { error: "Choose the logo." };
  if ("error" in picked) return picked;

  let logo: Photo;
  try {
    logo = await uploadPhoto(picked.file, "partners");
  } catch (err) {
    console.error("Partner logo upload failed", err);
    return { error: "Upload failed. Please try again." };
  }
  const { data: last } = await db()
    .from("partners")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await db()
    .from("partners")
    .insert({ name, logo, sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) {
    await releasePhoto(logo);
    return { error: "Could not save. Please try again." };
  }
  contentChanged("partners");
  return {};
}

export async function updatePartner(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const name = readName(form);
  if (!name || name.length > 120) return { error: "Enter the organisation's name (max 120 characters)." };

  const { data: row } = await db().from("partners").select("logo").eq("id", id).maybeSingle();
  if (!row) return { error: "This partner no longer exists." };

  const picked = readPhoto(form.get("photo"));
  if (picked && "error" in picked) return picked;
  let logo: Photo | undefined;
  if (picked) {
    try {
      logo = await uploadPhoto(picked.file, "partners");
    } catch (err) {
      console.error("Partner logo upload failed", err);
      return { error: "Upload failed. Please try again." };
    }
  }
  const { error } = await db()
    .from("partners")
    .update({ name, ...(logo ? { logo } : {}) })
    .eq("id", id);
  if (error) {
    if (logo) await releasePhoto(logo);
    return { error: "Could not save. Please try again." };
  }
  if (logo) await releasePhoto(row.logo as Photo);
  contentChanged("partners");
  return { ok: true };
}

export async function movePartner(id: number, step: -1 | 1): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("partners").select("id, sort_order").order("sort_order").order("id");
  if (error || !data) return { error: "Could not reorder. Please try again." };
  const order = data.map((r) => r.id);
  const i = order.indexOf(id);
  const j = i + step;
  if (i < 0 || j < 0 || j >= order.length) return;
  [order[i], order[j]] = [order[j], order[i]];
  for (const [pos, pid] of order.entries()) {
    if (data.find((d) => d.id === pid)?.sort_order === pos) continue;
    const res = await db().from("partners").update({ sort_order: pos }).eq("id", pid);
    if (res.error) return { error: "Could not reorder. Please try again." };
  }
  contentChanged("partners");
}

export async function deletePartner(id: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("partners").delete().eq("id", id).select("logo").maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  await releasePhoto(data?.logo as Photo | undefined);
  contentChanged("partners");
}
