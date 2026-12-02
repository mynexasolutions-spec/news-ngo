import "server-only";
import { APPLICATION_STATUSES, type ApplicationStatus, type CareerApplication } from "@/lib/careers";
import { db } from "./db";

export const APPLICATION_PAGE_SIZE = 30;

export type ApplicationFilters = { status?: ApplicationStatus; page: number };

export function parseApplicationFilters(sp: Record<string, string | string[] | undefined>): ApplicationFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const status = one("status");
  return {
    status: (APPLICATION_STATUSES as readonly string[]).includes(status) ? (status as ApplicationStatus) : undefined,
    page: Math.max(1, Number(one("page")) || 1),
  };
}

const COLUMNS =
  "id, career_id, career_title, kind, name, phone, email, message, resume_file_path, resume_name, status, notes, created_at";

export async function listApplications(f: ApplicationFilters) {
  let q = db().from("career_applications").select(COLUMNS, { count: "exact" });
  if (f.status) q = q.eq("status", f.status);
  const { data, count, error } = await q
    .order("created_at", { ascending: false })
    .range((f.page - 1) * APPLICATION_PAGE_SIZE, f.page * APPLICATION_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load applications: ${error.message}`);
  return { rows: (data ?? []) as CareerApplication[], count: count ?? 0 };
}

export async function getApplication(id: number) {
  const { data, error } = await db()
    .from("career_applications")
    .select("id, resume_file_id, resume_file_path")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load application: ${error.message}`);
  return data as { id: number; resume_file_id: string | null; resume_file_path: string | null } | null;
}

/** How many applications are in each status. */
export async function applicationCounts(): Promise<Record<ApplicationStatus, number>> {
  const counts = await Promise.all(
    APPLICATION_STATUSES.map(async (s) => {
      const { count, error } = await db()
        .from("career_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", s);
      if (error) throw new Error(`Could not count applications: ${error.message}`);
      return [s, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<ApplicationStatus, number>;
}
