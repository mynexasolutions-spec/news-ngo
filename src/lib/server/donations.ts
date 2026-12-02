import "server-only";
import { getAllPrograms } from "@/lib/content";
import {
  DONATION_MODES,
  financialYear,
  monthRange,
  todayIST,
  type Donation,
  type ProgramOption,
} from "@/lib/donations";
import { db } from "./db";

export const PAGE_SIZE = 50;

/** "General" plus the programmes on the website, for the donation form and filters. */
export async function getProgramOptions(): Promise<ProgramOption[]> {
  // Hidden programmes are included so donations to them can still be recorded and read.
  const programs = await getAllPrograms();
  return [
    { value: "general", label: "General (any programme)" },
    ...programs.map((p) => ({ value: p.slug, label: p.published ? p.title : `${p.title} (hidden)` })),
  ];
}

/** Turns a stored programme value into its label. */
export function programLabeler(options: ProgramOption[]) {
  return (value: string) => options.find((p) => p.value === value)?.label ?? value;
}

export type DonationFilters = {
  q?: string;
  from?: string;
  to?: string;
  mode?: string;
  program?: string;
  page?: number;
};

const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Reads filters from URL search params, dropping anything invalid. */
export function parseFilters(sp: Record<string, string | string[] | undefined>): DonationFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k])?.trim() || undefined;
  const mode = one("mode");
  const program = one("program");
  return {
    // Characters that would break the PostgREST `or` filter are stripped.
    q: one("q")?.replace(/[,()*%\\:"']/g, " ").slice(0, 60).trim() || undefined,
    from: isDate(one("from")) ? one("from") : undefined,
    to: isDate(one("to")) ? one("to") : undefined,
    mode: mode && (DONATION_MODES as readonly string[]).includes(mode) ? mode : undefined,
    program: program && /^[a-z0-9-]{1,60}$/.test(program) ? program : undefined,
    page: Math.max(1, Number(one("page")) || 1),
  };
}

/**
 * Adds the WHERE clauses for `f` to any Supabase select on donations.
 * Typed loosely on purpose: Supabase's builder types are too deep for TypeScript to infer through a helper.
 */
function applyFilters<Q>(query: Q, f: DonationFilters): Q {
  type Builder = {
    gte(column: string, value: string): Builder;
    lte(column: string, value: string): Builder;
    eq(column: string, value: string): Builder;
    or(filters: string): Builder;
  };
  let q = query as unknown as Builder;
  if (f.from) q = q.gte("donated_on", f.from);
  if (f.to) q = q.lte("donated_on", f.to);
  if (f.mode) q = q.eq("mode", f.mode);
  if (f.program) q = q.eq("program", f.program);
  if (f.q) {
    const like = `%${f.q}%`;
    q = q.or(
      `donor_name.ilike.${like},phone.ilike.${like},email.ilike.${like},receipt_no.ilike.${like},reference_no.ilike.${like},pan.ilike.${like}`,
    );
  }
  return q as unknown as Q;
}

/** One page of donations plus the total count and amount for the whole filtered set. */
export async function listDonations(f: DonationFilters) {
  const page = f.page ?? 1;
  const base = db().from("donations").select("*", { count: "exact" });
  const rows = applyFilters(base, f)
    .order("donated_on", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const amounts = applyFilters(db().from("donations").select("amount"), f);

  const [r, a] = await Promise.all([rows, amounts]);
  if (r.error) throw new Error(r.error.message);
  if (a.error) throw new Error(a.error.message);
  return {
    rows: (r.data ?? []).map(normalize),
    count: r.count ?? 0,
    total: (a.data ?? []).reduce((s, d) => s + Number(d.amount), 0),
  };
}

/** Every donation matching the filters, for the CSV export. */
export async function allDonations(f: DonationFilters): Promise<Donation[]> {
  const out: Donation[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await applyFilters(db().from("donations").select("*"), f)
      .order("donated_on", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []).map(normalize));
    if (!data || data.length < 1000) return out;
  }
}

export async function getDonation(id: number): Promise<Donation | null> {
  const { data, error } = await db().from("donations").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? normalize(data) : null;
}

/** Totals for this month and this financial year, programme-wise, plus the latest entries. */
export async function donationOverview() {
  const today = todayIST();
  const fy = financialYear(today);
  const month = monthRange(today);

  const [fyRows, recent] = await Promise.all([
    db().from("donations").select("amount, program, donated_on").gte("donated_on", fy.from).lte("donated_on", fy.to),
    db().from("donations").select("*").order("created_at", { ascending: false }).limit(6),
  ]);
  if (fyRows.error) throw new Error(fyRows.error.message);
  if (recent.error) throw new Error(recent.error.message);

  let fyTotal = 0;
  let monthTotal = 0;
  let monthCount = 0;
  const options = await getProgramOptions();
  const programLabel = programLabeler(options);
  const byProgram = new Map<string, number>(options.map((p) => [p.value, 0]));
  for (const d of fyRows.data ?? []) {
    const amt = Number(d.amount);
    fyTotal += amt;
    byProgram.set(d.program, (byProgram.get(d.program) ?? 0) + amt);
    if (d.donated_on >= month.from && d.donated_on <= month.to) {
      monthTotal += amt;
      monthCount++;
    }
  }

  return {
    fy,
    month,
    fyTotal,
    fyCount: fyRows.data?.length ?? 0,
    monthTotal,
    monthCount,
    programOptions: options,
    byProgram: [...byProgram].map(([value, total]) => ({ value, label: programLabel(value), total })),
    recent: (recent.data ?? []).map(normalize),
  };
}

// numeric columns come back as strings from PostgREST
function normalize(row: Record<string, unknown>): Donation {
  return { ...(row as Donation), amount: Number(row.amount) };
}
