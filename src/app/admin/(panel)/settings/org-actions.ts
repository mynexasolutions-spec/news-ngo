"use server";

import type { Office, Registration, SiteSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { contentChanged } from "@/lib/server/revalidate";

export type OrgState = { error?: string; ok?: boolean };

export async function saveOrgSettings(_prev: OrgState, form: FormData): Promise<OrgState> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const all = (k: string) => form.getAll(k).map((v) => String(v).trim());

  const name = get("name");
  const short = get("short");
  const founded = Number(get("founded"));
  const email = get("email").toLowerCase();
  const phones = get("phones")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const whatsappNumber = get("whatsapp").replace(/\D/g, "");
  const chief = { name: get("chief_name"), designation: get("chief_designation") };

  if (!name || name.length > 150) return { error: "Organisation name is required." };
  if (!short || short.length > 40) return { error: "Short name is required (max 40 characters)." };
  if (!Number.isInteger(founded) || founded < 1900 || founded > new Date().getFullYear())
    return { error: "Enter the year the organisation was founded." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email." };
  if (phones.length === 0 || phones.some((p) => !/^\+?[\d\s()-]{7,20}$/.test(p)))
    return { error: "Enter at least one phone number, one per line." };
  if (!/^\d{10,15}$/.test(whatsappNumber))
    return { error: "WhatsApp number needs the country code, e.g. 919136516574." };
  if (!chief.name || !chief.designation) return { error: "Enter the head of the organisation and their role." };

  const yearsLabel = get("years_label");
  const officesNote = get("offices_note");
  if (!yearsLabel || yearsLabel.length > 12) return { error: "Enter the years label, e.g. 10+ (max 12 characters)." };
  if (!officesNote || officesNote.length > 120) return { error: "Enter the short offices text (max 120 characters)." };

  const labels = all("office_label");
  const cities = all("office_city");
  const addresses = all("office_address");
  const offices: Office[] = labels
    .map((label, i) => ({ label, city: cities[i] ?? "", address: addresses[i] ?? "" }))
    .filter((o) => o.label || o.city || o.address);
  if (offices.length === 0) return { error: "Add at least one office. The first one is shown as the registered office." };
  if (offices.some((o) => !o.label || !o.city || !o.address)) return { error: "Each office needs a label, city and address." };

  const titles = all("reg_title");
  const subs = all("reg_sub");
  const values = all("reg_value");
  const registrations: Registration[] = titles
    .map((title, i) => ({ title, sub: subs[i] ?? "", value: values[i] ?? "" }))
    .filter((r) => r.title || r.sub || r.value);
  if (registrations.some((r) => !r.title || !r.value)) return { error: "Each registration needs a name and a number." };

  const data: SiteSettings = {
    org: { name, short, founded, email, phones, chief },
    whatsappNumber,
    impact: { yearsLabel, officesNote },
    offices,
    registrations,
  };
  const { error } = await db()
    .from("settings")
    .upsert({ id: 1, data, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save. Please try again." };
  contentChanged("settings");
  return { ok: true };
}
