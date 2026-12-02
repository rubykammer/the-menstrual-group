/** Shared by the feedback widget, its action and the admin page. */

export const feedbackLimits = {
  /** Characters in one message. Matches the check in supabase/feedback.sql. */
  maxMessageLength: 2000,
};

export const feedbackRatings = [
  { value: 1, emoji: "😕", label: "Not great" },
  { value: 2, emoji: "🙂", label: "Okay" },
  { value: 3, emoji: "😍", label: "Love it" },
] as const;

export type Feedback = {
  id: number;
  message: string;
  rating: 1 | 2 | 3 | null;
  page: string | null;
  email: string | null;
  status: "new" | "done";
  created_at: string;
};
