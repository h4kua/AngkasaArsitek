"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Hydration-safe reduced-motion flag. motion's useReducedMotion reads the
 * media query on the client's very first render, so a component whose markup
 * depends on it (section height, initial animation state) renders
 * differently from the server HTML and fails hydration. useSyncExternalStore
 * renders the server snapshot (false) during hydration, then switches to the
 * real value straight after.
 */
export default function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
