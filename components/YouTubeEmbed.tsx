"use client";

import { useState } from "react";

/**
 * A YouTube video that loads nothing from YouTube until someone presses play.
 * Then it swaps in the privacy-enhanced (youtube-nocookie.com) player.
 */
export function YouTubeEmbed({
  id,
  title,
  creator,
  accent = "var(--color-primary)",
  onAccent = "white",
}: {
  id: string;
  title: string;
  creator: string;
  accent?: string;
  onAccent?: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="aspect-video w-full rounded-card bg-panel"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-card bg-surface p-6 text-center shadow-soft"
    >
      <span
        className="flex size-16 items-center justify-center rounded-full transition-transform duration-200 motion-safe:group-hover:scale-110"
        style={{ backgroundColor: accent, color: onAccent }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="ml-1 size-7" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span>
        <span className="sr-only">Play video: </span>
        <span className="block text-lg font-extrabold">{title}</span>
        <span className="mt-1 block text-sm text-muted">
          {creator} · plays from YouTube
        </span>
      </span>
    </button>
  );
}
