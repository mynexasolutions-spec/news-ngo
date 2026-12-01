import "server-only";
import { db } from "./db";

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

/** Minutes until this IP may try again, or 0 if it isn't blocked. */
export async function loginBlockedFor(ip: string): Promise<number> {
  const { data } = await db().from("login_attempts").select("failed_count, first_failed_at").eq("ip", ip).maybeSingle();
  if (!data || data.failed_count < MAX_FAILURES) return 0;
  const left = new Date(data.first_failed_at).getTime() + WINDOW_MS - Date.now();
  return left > 0 ? Math.ceil(left / 60000) : 0;
}

export async function recordLoginFailure(ip: string) {
  const { data } = await db().from("login_attempts").select("failed_count, first_failed_at").eq("ip", ip).maybeSingle();
  const expired = !data || Date.now() - new Date(data.first_failed_at).getTime() > WINDOW_MS;
  await db()
    .from("login_attempts")
    .upsert(
      expired
        ? { ip, failed_count: 1, first_failed_at: new Date().toISOString() }
        : { ip, failed_count: data.failed_count + 1, first_failed_at: data.first_failed_at },
    );
}

export async function clearLoginFailures(ip: string) {
  await db().from("login_attempts").delete().eq("ip", ip);
}
