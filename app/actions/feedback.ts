"use server";

import { headers } from "next/headers";
import { getAdminSupabase } from "@/lib/admin";
import { isValidEmail } from "@/lib/email";
import { feedbackLimits } from "@/lib/feedback";
import { createRateLimiter } from "@/lib/gemini";

export type FeedbackState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Which opening of the widget this answers, so an old reply isn't shown again. */
  round?: number;
};

/** At most 5 messages per visitor an hour, so a script can't flood the list. */
const rateLimited = createRateLimiter("feedback", 60 * 60 * 1000, 5, false);

const thanks: FeedbackState = {
  status: "success",
  message: "Thank you! We read every message.",
};

export async function sendFeedback(
  _state: FeedbackState,
  formData: FormData,
): Promise<FeedbackState> {
  const round = Number(formData.get("round")) || 0;
  return { ...(await save(formData)), round };
}

async function save(formData: FormData): Promise<FeedbackState> {
  const message = String(formData.get("message") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const rating = Number(formData.get("rating"));
  const page = String(formData.get("page") ?? "").slice(0, 300);

  if (!message) {
    return { status: "error", message: "Please write a few words first." };
  }
  if (message.length > feedbackLimits.maxMessageLength) {
    return {
      status: "error",
      message: `Please keep it under ${feedbackLimits.maxMessageLength} characters.`,
    };
  }
  if (email && !isValidEmail(email)) {
    return {
      status: "error",
      message: "That email doesn't look right. Leave it empty if you prefer.",
    };
  }

  // Real visitors never see this field, so anything in it came from a bot.
  if (formData.get("website")) return thanks;

  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local";
  if (await rateLimited(ip)) {
    return {
      status: "error",
      message: "Thanks, we've had a lot from you already. Try again later.",
    };
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    console.warn("Feedback not saved: SUPABASE_SECRET_KEY is not set");
    return {
      status: "error",
      message: "Sorry, feedback isn't working right now.",
    };
  }

  const { error } = await supabase.from("feedback").insert({
    message,
    email: email || null,
    rating: [1, 2, 3].includes(rating) ? rating : null,
    page: page.startsWith("/") ? page : null,
  });
  if (error) {
    console.error("Saving feedback failed:", error.message);
    return {
      status: "error",
      message: "Sorry, that didn't work. Please try again in a little while.",
    };
  }

  return thanks;
}
