"use client";

import { useEffect, useState } from "react";
import type { MovementSession } from "@/lib/pro-content";

type Colors = { color: string; strong: string; tint: string; onColor: string };

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * Plays a Pro movement session: the video if it has one, otherwise a timed
 * follow-along that moves through each step on its own.
 */
export function MovementPlayer({
  session,
  colors,
}: {
  session: MovementSession;
  colors: Colors;
}) {
  const { moves } = session;
  const [{ index, left }, setStep] = useState({ index: 0, left: moves[0].seconds });
  const [playing, setPlaying] = useState(false);
  const finished = index >= moves.length;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      // Count down, then move on to the next step (or past the last one)
      setStep(({ index, left }) => {
        if (left > 1) return { index, left: left - 1 };
        const next = index + 1;
        return { index: next, left: next < moves.length ? moves[next].seconds : 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, moves]);

  // Stop the clock once the last move ends
  if (playing && finished) setPlaying(false);

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(next, moves.length - 1));
    setStep({ index: clamped, left: moves[clamped].seconds });
  }

  function restart() {
    goTo(0);
    setPlaying(true);
  }

  if (session.video) {
    return (
      <video
        src={session.video}
        controls
        preload="metadata"
        className="aspect-video w-full rounded-card bg-panel"
      />
    );
  }

  const move = moves[Math.min(index, moves.length - 1)];
  const progress = finished ? 1 : 1 - left / move.seconds;
  const upNext = moves[index + 1];
  const control =
    "rounded-full px-4 py-2 font-bold transition-colors duration-200 hover:bg-peach hover:text-primary-strong disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm font-extrabold" style={{ color: colors.strong }}>
          {finished ? "Done" : `Move ${index + 1} of ${moves.length}`}
        </p>
        <p
          className="font-display text-4xl tabular-nums sm:text-5xl"
          aria-label={finished ? undefined : `${left} seconds left`}
        >
          {finished ? "✓" : clock(left)}
        </p>
      </div>

      <div aria-live="polite" className="mt-2 min-h-28">
        <h4 className="text-2xl">{finished ? "Nicely done" : move.name}</h4>
        <p className="mt-2 text-lg">
          {finished
            ? "That's the whole session. Have some water, and notice how you feel."
            : move.cue}
        </p>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full"
        style={{ backgroundColor: colors.tint }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-linear"
          style={{ width: `${progress * 100}%`, backgroundColor: colors.color }}
        />
      </div>
      <p className="mt-2 min-h-6 text-sm text-muted">
        {!finished && upNext && <>Up next: {upNext.name}</>}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {finished ? (
          <button
            type="button"
            onClick={restart}
            className="rounded-full px-6 py-3 font-extrabold"
            style={{ backgroundColor: colors.color, color: colors.onColor }}
          >
            Start again
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="min-w-28 rounded-full px-6 py-3 font-extrabold"
            style={{ backgroundColor: colors.color, color: colors.onColor }}
          >
            {playing ? "Pause" : index === 0 && left === move.seconds ? "Start" : "Resume"}
          </button>
        )}
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className={control}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={finished || index >= moves.length - 1}
          className={control}
        >
          Skip
        </button>
      </div>

      <details className="mt-5 border-t border-line pt-4">
        <summary className="cursor-pointer font-bold">All moves</summary>
        <ol className="mt-3 space-y-2">
          {moves.map((step, number) => (
            <li key={number} className="flex justify-between gap-4">
              <button
                type="button"
                onClick={() => goTo(number)}
                className="text-left font-bold hover:text-primary-strong aria-[current=step]:underline"
                aria-current={number === index ? "step" : undefined}
              >
                {number + 1}. {step.name}
              </button>
              <span className="text-muted tabular-nums">{clock(step.seconds)}</span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
