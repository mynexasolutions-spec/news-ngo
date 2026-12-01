"use server";

import { SECTIONS, validateSection } from "@/lib/landing";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { contentChanged } from "@/lib/server/revalidate";

export type LandingSaveResult = { ok: true; data: Record<string, unknown> } | { ok: false; error: string };

/** Saves one section of the landing page texts. Only that section is replaced. */
export async function saveLandingSection(section: string, raw: unknown): Promise<LandingSaveResult> {
  await requireAdmin();
  const def = SECTIONS.find((s) => s.key === section);
  if (!def) return { ok: false, error: "Unknown section." };

  const checked = validateSection(def, raw);
  if (!checked.ok) return checked;

  const { data: row, error: readError } = await db().from("landing_content").select("data").eq("id", 1).maybeSingle();
  if (readError) return { ok: false, error: "Could not save. Please try again." };

  const next = { ...((row?.data as Record<string, unknown> | null) ?? {}), [def.key]: checked.data };
  const { error } = await db()
    .from("landing_content")
    .upsert({ id: 1, data: next, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: "Could not save. Please try again." };

  contentChanged("landing");
  return { ok: true, data: checked.data };
}
