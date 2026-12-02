"use client";

import { useFormStatus } from "react-dom";
import { feedbackRatings, type Feedback } from "@/lib/feedback";
import { deleteFeedback, setFeedbackStatus } from "./actions";
import { DeleteButton } from "./DeleteButton";

const smallButton =
  "rounded-full px-3 py-1 text-sm font-bold hover:bg-peach disabled:opacity-50";

function StatusButton({ done }: { done: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${smallButton} ${done ? "text-muted" : "text-correct"}`}
    >
      {done ? "Reopen" : "Mark done"}
    </button>
  );
}

export function FeedbackRow({
  feedback,
  sentLabel,
}: {
  feedback: Feedback;
  /** Formatted on the server so it matches during hydration. */
  sentLabel: string;
}) {
  const done = feedback.status === "done";
  const rating = feedbackRatings.find((r) => r.value === feedback.rating);

  return (
    <li className={`px-5 py-4 ${done ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        {!done && (
          <span className="rounded-full bg-peach px-2 py-0.5 font-bold text-primary-strong">
            New
          </span>
        )}
        {rating && (
          <span title={rating.label}>
            <span aria-hidden="true">{rating.emoji}</span>{" "}
            <span className="font-bold">{rating.label}</span>
          </span>
        )}
        <time dateTime={feedback.created_at}>{sentLabel}</time>
        {feedback.page && (
          <a
            href={feedback.page}
            target="_blank"
            className="break-all underline underline-offset-2 hover:text-primary-strong"
          >
            {feedback.page}
          </a>
        )}
      </div>

      <p className="mt-2 whitespace-pre-wrap break-words">{feedback.message}</p>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {feedback.email ? (
          <a
            href={`mailto:${feedback.email}`}
            className="break-all text-sm font-bold text-primary-strong hover:underline"
          >
            {feedback.email}
          </a>
        ) : (
          <span className="text-sm text-muted">No email left</span>
        )}
        <span className="flex items-center gap-1">
          <form action={setFeedbackStatus}>
            <input type="hidden" name="id" value={feedback.id} />
            <input type="hidden" name="status" value={done ? "new" : "done"} />
            <StatusButton done={done} />
          </form>
          <form action={deleteFeedback}>
            <input type="hidden" name="id" value={feedback.id} />
            <DeleteButton name={`feedback from ${sentLabel}`} />
          </form>
        </span>
      </div>
    </li>
  );
}
