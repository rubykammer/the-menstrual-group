"use client";

import { useSyncExternalStore } from "react";

/** Who's signed in, from /api/me. Never the email. */
export type Me = {
  signedIn: boolean;
  name?: string;
  avatarUrl?: string | null;
  isAdmin?: boolean;
  /** A paying member, so there's no need to show them plans. */
  isPro?: boolean;
};

/** Fired by the profile form after saving, so the header photo updates. */
export const PROFILE_UPDATED = "tmg:profile-updated";

// One copy shared by the header and the Pro band, so a page asks once.
let current: Me | null = null;
const listeners = new Set<() => void>();
let controller: AbortController | null = null;

/** Asks /api/me again; the header calls this after each page change. */
export function refreshMe() {
  controller?.abort();
  const own = new AbortController();
  controller = own;
  fetch("/api/me", { signal: own.signal })
    .then((response) => response.json())
    .then((data: Me) => {
      current = data;
      listeners.forEach((listener) => listener());
    })
    .catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** null until the first answer arrives. */
export function useMe() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
