import "server-only";
import { db } from "./db";

export const CATEGORY_MAX = 30;

/** A category name from a form: trimmed, spaces collapsed, 1 to 30 characters. */
export function cleanCategoryName(raw: unknown): { name: string } | { error: string } {
  const name = String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!name) return { error: "Enter a category name." };
  if (name.length > CATEGORY_MAX) return { error: `Keep the category name under ${CATEGORY_MAX} characters.` };
  return { name };
}

/** The saved category with this name (any letter case), or null. Read straight from the database. */
export async function findCategory(name: string): Promise<string | null> {
  const { data, error } = await db().from("gallery_categories").select("name");
  if (error) throw new Error(`Could not read categories: ${error.message}`);
  const lower = name.toLowerCase();
  return (data ?? []).map((r) => r.name as string).find((n) => n.toLowerCase() === lower) ?? null;
}

/** Returns the existing category with this name, or creates it at the end of the list. */
export async function ensureCategory(raw: unknown): Promise<{ name: string; created: boolean } | { error: string }> {
  const cleaned = cleanCategoryName(raw);
  if ("error" in cleaned) return cleaned;

  const existing = await findCategory(cleaned.name);
  if (existing) return { name: existing, created: false };

  const { data: last } = await db()
    .from("gallery_categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await db()
    .from("gallery_categories")
    .insert({ name: cleaned.name, sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) {
    // Two requests at once can both try to add it; the loser just uses the winner's row.
    const again = await findCategory(cleaned.name);
    if (again) return { name: again, created: false };
    return { error: "Could not add the category. Please try again." };
  }
  return { name: cleaned.name, created: true };
}
