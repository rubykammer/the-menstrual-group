"use client";

import { usePathname } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { sendFeedback, type FeedbackState } from "@/app/actions/feedback";
import { feedbackLimits, feedbackRatings } from "@/lib/feedback";

const initial: FeedbackState = { status: "idle" };

/**
 * A small "Feedback" button in the bottom-left corner (AuntFlo has the
 * right) that opens a short form. Messages land in the admin page.
 */
export function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(sendFeedback, initial);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  // Bumped each time the panel opens, so a sent form starts empty next time.
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (open) messageRef.current?.focus();
  }, [open, round]);

  if (pathname.startsWith("/admin")) return null;

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  function toggle() {
    if (open) return close();
    if (state.status === "success") setRound((r) => r + 1);
    setOpen(true);
  }

  // Submitting by hand rather than with the form's action prop, which
  // empties the fields afterwards and would lose the message on an error.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  const sent = state.status === "success" && round === state.round;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="feedback-panel"
        className="fixed bottom-4 left-4 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-bold text-foreground shadow-soft transition-all duration-200 hover:border-divider motion-safe:hover:-translate-y-0.5 sm:bottom-6 sm:left-6"
      >
        <span aria-hidden="true">{open ? "×" : "💬"}</span>
        {open ? "Close" : "Feedback"}
      </button>

      {open && (
        <section
          id="feedback-panel"
          aria-labelledby="feedback-title"
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="fixed inset-x-3 bottom-18 z-40 rounded-card border border-line bg-surface p-5 shadow-soft motion-safe:animate-toast-in sm:inset-x-auto sm:bottom-22 sm:left-6 sm:w-[22rem]"
        >
          {sent ? (
            <div role="status">
              <h2 id="feedback-title" className="text-xl">
                Got it 💛
              </h2>
              <p className="mt-2 text-muted">{state.message}</p>
              <button
                type="button"
                onClick={close}
                className="mt-4 cursor-pointer rounded-full bg-primary-strong px-5 py-2 font-extrabold text-on-primary hover:bg-primary-hover"
              >
                Close
              </button>
            </div>
          ) : (
            <form key={round} onSubmit={onSubmit}>
              <h2 id="feedback-title" className="text-xl">
                How are we doing?
              </h2>
              <p className="mt-1 text-sm text-muted">
                Spotted a mistake, missing something, or just want to say hi?
              </p>

              <input type="hidden" name="page" value={pathname} />
              <input type="hidden" name="round" value={round} />
              {/* Hidden from people; bots fill it in. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <fieldset className="mt-4">
                <legend className="sr-only">How do you feel about the site?</legend>
                <div className="flex gap-2">
                  {feedbackRatings.map((rating) => (
                    <label
                      key={rating.value}
                      className="flex flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-2xl border-2 border-line py-2 text-xs font-bold text-muted has-checked:border-primary has-checked:bg-peach has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-primary"
                    >
                      <input
                        type="radio"
                        name="rating"
                        value={rating.value}
                        className="sr-only"
                      />
                      <span aria-hidden="true" className="text-2xl">
                        {rating.emoji}
                      </span>
                      {rating.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label htmlFor="feedback-message" className="mt-4 block font-bold">
                Your message
              </label>
              <textarea
                ref={messageRef}
                id="feedback-message"
                name="message"
                required
                rows={4}
                maxLength={feedbackLimits.maxMessageLength}
                className="mt-1 block w-full resize-y rounded-2xl border-2 border-line bg-background px-3 py-2"
              />

              <label htmlFor="feedback-email" className="mt-3 block font-bold">
                Email{" "}
                <span className="font-normal text-muted">
                  (optional, if you&apos;d like a reply)
                </span>
              </label>
              <input
                id="feedback-email"
                name="email"
                type="email"
                maxLength={254}
                autoComplete="email"
                className="mt-1 block w-full rounded-full border-2 border-line bg-background px-4 py-1.5"
              />

              {state.status === "error" && state.round === round && (
                <p role="alert" className="mt-3 text-accent-strong">
                  {state.message}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="mt-4 w-full cursor-pointer rounded-full bg-primary-strong px-5 py-2 font-extrabold text-on-primary hover:bg-primary-hover disabled:opacity-60"
              >
                {pending ? "Sending…" : "Send feedback"}
              </button>
            </form>
          )}
        </section>
      )}
    </>
  );
}
