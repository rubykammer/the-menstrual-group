"use server";

import { cookies, headers } from "next/headers";
import { createRateLimiter } from "@/lib/gemini";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSupabase } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import {
  SESSION_COOKIE,
  passwordMatches,
  passwordSessionToken,
  sessionCookieOptions,
} from "@/lib/session";
import { isValidEmail } from "@/lib/email";
import { isEnvAdmin } from "@/lib/roles";

export type SignInState = { error?: string };

/**
 * At most 10 password attempts per visitor every 15 minutes, counted in
 * Supabase so it holds across every server copy (the 1-second delay below
 * alone doesn't stop many guesses sent at once).
 */
const tooManyAttempts = createRateLimiter(
  "admin-login",
  15 * 60 * 1000,
  10,
  false,
);

export async function signIn(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local";
  if (await tooManyAttempts(ip)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const attempt = String(formData.get("password") ?? "");
  const token = passwordSessionToken();

  if (!token || !passwordMatches(attempt)) {
    // Slows down anyone trying passwords one after another.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "That password isn't right." };
  }

  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);

  redirect("/admin");
}

export type SignupFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Changes on every success, so a form can reset itself. */
  savedAt?: number;
};

function cleanEmail(formData: FormData) {
  return String(formData.get("email") ?? "").trim();
}

// 23505 is Postgres's unique-violation code: the address is already listed
// (the index ignores capitalisation).
function saveError(error: { code?: string; message: string }, action: string) {
  if (error.code === "23505") {
    return {
      status: "error" as const,
      message: "That address is already on the list.",
    };
  }
  console.error(`${action} signup failed:`, error.message);
  return {
    status: "error" as const,
    message: "Couldn't save. Please try again.",
  };
}

export async function createSignup(
  _state: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  await requireAdmin();

  const email = cleanEmail(formData);
  if (!isValidEmail(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const supabase = getAdminSupabase();
  if (!supabase) return { status: "error", message: "Supabase isn't set up." };

  const { error } = await supabase.from("newsletter_signups").insert({ email });
  if (error) return saveError(error, "Adding");

  refresh();
  return { status: "success", message: `Added ${email}.`, savedAt: Date.now() };
}

export async function updateSignup(
  _state: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const email = cleanEmail(formData);
  if (!Number.isInteger(id))
    return { status: "error", message: "Unknown signup." };
  if (!isValidEmail(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const supabase = getAdminSupabase();
  if (!supabase) return { status: "error", message: "Supabase isn't set up." };

  const { data, error } = await supabase
    .from("newsletter_signups")
    .update({ email })
    .eq("id", id)
    .select("id");
  if (error) return saveError(error, "Updating");
  if (!data?.length) {
    return { status: "error", message: "That signup no longer exists." };
  }

  refresh();
  return { status: "success", savedAt: Date.now() };
}

export async function deleteSignup(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const supabase = getAdminSupabase();
  if (!supabase || !Number.isInteger(id)) return;

  const { error } = await supabase
    .from("newsletter_signups")
    .delete()
    .eq("id", id);
  if (error) console.error("Deleting signup failed:", error.message);

  refresh();
}

/**
 * Makes someone an admin or a member. Addresses in ADMIN_EMAILS can't be
 * changed here, and nobody can change their own role, so the page can't
 * leave the site without an admin.
 */
export async function setUserRole(formData: FormData) {
  const session = await requireAdmin();

  const email = String(formData.get("email") ?? "").toLowerCase();
  const role = formData.get("role");
  if (role !== "admin" && role !== "member") return;
  if (!email || isEnvAdmin(email) || email === session.email) return;

  const supabase = getAdminSupabase();
  if (!supabase) return;

  const { error } = await supabase
    .from("users")
    .update({ role })
    .eq("email", email);
  if (error) console.error("Changing a role failed:", error.message);

  refresh();
}

/** Marks a feedback message as dealt with, or back to new. */
export async function setFeedbackStatus(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const status = formData.get("status");
  if (!Number.isInteger(id) || (status !== "new" && status !== "done")) return;

  const supabase = getAdminSupabase();
  if (!supabase) return;

  const { error } = await supabase
    .from("feedback")
    .update({ status })
    .eq("id", id);
  if (error) console.error("Updating feedback failed:", error.message);

  refresh();
}

export async function deleteFeedback(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const supabase = getAdminSupabase();
  if (!supabase || !Number.isInteger(id)) return;

  const { error } = await supabase.from("feedback").delete().eq("id", id);
  if (error) console.error("Deleting feedback failed:", error.message);

  refresh();
}
