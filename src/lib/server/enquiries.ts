import "server-only";
import { ENQUIRY_STATUSES, ENQUIRY_TOPICS, type Enquiry, type EnquiryStatus, type EnquiryTopic } from "@/lib/enquiries";
import { db } from "./db";

export const ENQUIRY_PAGE_SIZE = 30;

export type EnquiryFilters = { status?: EnquiryStatus; topic?: EnquiryTopic; page: number };

export function parseEnquiryFilters(sp: Record<string, string | string[] | undefined>): EnquiryFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const status = one("status");
  const topic = one("topic");
  return {
    status: (ENQUIRY_STATUSES as readonly string[]).includes(status) ? (status as EnquiryStatus) : undefined,
    topic: (ENQUIRY_TOPICS as readonly string[]).includes(topic) ? (topic as EnquiryTopic) : undefined,
    page: Math.max(1, Number(one("page")) || 1),
  };
}

export async function listEnquiries(f: EnquiryFilters) {
  let q = db()
    .from("enquiries")
    .select("id, name, phone, email, topic, message, status, notes, created_at", { count: "exact" });
  if (f.status) q = q.eq("status", f.status);
  if (f.topic) q = q.eq("topic", f.topic);
  const { data, count, error } = await q
    .order("created_at", { ascending: false })
    .range((f.page - 1) * ENQUIRY_PAGE_SIZE, f.page * ENQUIRY_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load enquiries: ${error.message}`);
  return { rows: (data ?? []) as Enquiry[], count: count ?? 0 };
}

/** How many enquiries are in each status. */
export async function enquiryCounts(): Promise<Record<EnquiryStatus, number>> {
  const counts = await Promise.all(
    ENQUIRY_STATUSES.map(async (s) => {
      const { count, error } = await db().from("enquiries").select("id", { count: "exact", head: true }).eq("status", s);
      if (error) throw new Error(`Could not count enquiries: ${error.message}`);
      return [s, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<EnquiryStatus, number>;
}
