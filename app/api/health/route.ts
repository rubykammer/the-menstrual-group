import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin";

/**
 * For uptime monitors: 200 when the site is up and can reach Supabase, 503
 * when it can't. Says only "ok" or which part failed, never why, so it gives
 * nothing away to anyone else who calls it. Not cached, so every check is real.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const database = await checkDatabase();
  const ok = database !== "down";
  return NextResponse.json(
    { status: ok ? "ok" : "degraded", database },
    { status: ok ? 200 : 503, headers },
  );
}

async function checkDatabase(): Promise<"ok" | "down" | "not configured"> {
  const supabase = getAdminSupabase();
  if (!supabase) return "not configured";
  try {
    const { error } = await supabase
      .from("newsletter_signups")
      .select("id", { head: true, count: "exact" })
      .limit(1)
      .abortSignal(AbortSignal.timeout(5000));
    return error ? "down" : "ok";
  } catch {
    return "down";
  }
}
