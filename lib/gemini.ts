/**
 * Shared plumbing for the site's Gemini features (AuntFlo and the "Help me
 * say it" helper): which models to try, the API key, rate limiting and readable
 * error reasons.
 */

import { createHmac } from "node:crypto";
import { getAdminSupabase } from "@/lib/admin";

/**
 * The Gemini models that answer, on Google's free tier, tried in order until
 * one isn't busy or out of quota. Flash-lite comes first: on the free tier
 * it answers in seconds while the bigger models are often overloaded. Set
 * GEMINI_MODEL to put another first; Google retires old models, so check
 * this list now and then.
 */
export const geminiModels = [
  ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []),
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
];

/** Errors where another model (or a moment's wait) might succeed. */
export const retryableStatus = new Set([429, 500, 503, 504]);

/**
 * The key from the environment. Trimmed, and stripped of surrounding quote
 * marks, since pasted keys often pick up a stray space, newline or quotes.
 */
export function geminiKey() {
  return process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "").trim();
}

/** The visitor's IP address, for rate limiting. Vercel sets these headers itself. */
export function visitorIp(request: Request) {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local"
  );
}

/**
 * Requests per day across all the AI helpers together, whoever sends them,
 * so many visitors (or one script on many addresses) can't use up the free
 * Gemini quota. Set AI_DAILY_LIMIT to change it.
 */
const dailyLimit = Number(process.env.AI_DAILY_LIMIT) || 1000;

/** A keyed hash of the IP, so the database never holds the address itself. */
function hashedIp(ip: string) {
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "")
    .update(ip)
    .digest("base64url")
    .slice(0, 22);
}

/** Counts one hit in Supabase (supabase/rate_limits.sql) and returns the total, or null if it can't. */
async function sharedHits(key: string, windowSeconds: number) {
  const supabase = getAdminSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("hit_rate_limit", {
    p_key: key,
    p_window_seconds: windowSeconds,
  });
  if (error || typeof data !== "number") {
    console.error("Rate limit check failed", error);
    return null;
  }
  return data;
}

/**
 * A per-visitor limit for one AI helper, plus the site-wide daily cap.
 * Counts are kept in Supabase so every copy of the server shares them. If
 * Supabase isn't set up or doesn't answer, it falls back to counting in this
 * server's memory, which on Vercel only stops a runaway script.
 * Returns a function that records a request and says whether it's over.
 */
export function createRateLimiter(
  name: string,
  windowMs: number,
  maxRequests: number,
  /** False for limiters that aren't AI helpers, such as the feedback form. */
  countsTowardsAiCap = true,
) {
  const inMemory = createMemoryRateLimiter(windowMs, maxRequests);
  return async function rateLimited(ip: string) {
    const windowSeconds = Math.round(windowMs / 1000);
    const [visitor, everyone] = await Promise.all([
      sharedHits(`${name}:${hashedIp(ip)}`, windowSeconds),
      countsTowardsAiCap ? sharedHits("ai:all", 24 * 60 * 60) : null,
    ]);
    if (everyone !== null && everyone > dailyLimit) return true;
    if (visitor === null) return inMemory(ip);
    return visitor > maxRequests;
  };
}

/** The in-memory fallback: each server instance counts separately. */
function createMemoryRateLimiter(windowMs: number, maxRequests: number) {
  const recentRequests = new Map<string, number[]>();
  return function rateLimited(ip: string) {
    const now = Date.now();
    const recent = (recentRequests.get(ip) ?? []).filter(
      (time) => now - time < windowMs,
    );
    recent.push(now);
    recentRequests.set(ip, recent);
    if (recentRequests.size > 5000) recentRequests.clear();
    return recent.length > maxRequests;
  };
}

/**
 * Google's short reason for an error, such as "400 API_KEY_INVALID: API key
 * not valid", with the key removed in case Google ever echoes it back.
 */
export function errorReason(error: unknown, apiKey: string) {
  const status = (error as { status?: number }).status ?? "?";
  const text = String((error as Error).message ?? error);
  // Streaming errors wrap Google's JSON in another, escaped layer, so allow
  // backslashes before the quotes and skip a "message" that's just "{".
  const reason = text.match(/\\*"reason\\*":\s*\\*"([A-Z_]+)/)?.[1] ?? "";
  const message =
    [...text.matchAll(/\\*"message\\*":\s*\\*"([^"\\]{1,120})/g)]
      .map((match) => match[1])
      .find((value) => value !== "{") ?? "";
  return `${status} ${reason}: ${message}`
    .split(apiKey)
    .join("[key]")
    .replace(/[^\x20-\x7e]/g, "");
}

/**
 * The HTTP status and visitor-facing words for a request no model could
 * answer. 400, 401 and 403 mean the key or settings are wrong, not that
 * Google is busy, so say so: the site owner can then tell the two apart.
 */
export function failureResponse(name: string, status: number | undefined) {
  const setupProblem = status === 400 || status === 401 || status === 403;
  return {
    status: setupProblem ? 503 : status === 429 ? 429 : 502,
    message: setupProblem
      ? `${name} isn't set up properly yet. Please try again later.`
      : status === 429
        ? `${name} is very popular right now and has hit today's limit. Please try again later.`
        : "Sorry, I couldn't answer just now. Please try again in a moment.",
  };
}
