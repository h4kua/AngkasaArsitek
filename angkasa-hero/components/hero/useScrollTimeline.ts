"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Drives a 0-1 progress ref off the scroll position of `containerRef`.
 *
 * Deliberately does NOT use GSAP's `pin: true`. Pinning is handled by plain
 * CSS `position: sticky` on the inner viewport (see HeroExperience) — that
 * avoids the layout thrash that JS-driven pinning can introduce, at the cost of one extra wrapper div. ScrollTrigger
 * here is used purely as a scroll-progress oracle.
 *
 * Scrolling is the browser's own: no smooth-scroll library. Lenis was used
 * before, and even tuned it kept the page trailing the wheel by a few hundred
 * milliseconds, which visitors felt as a heavy, sluggish hero. Browsers
 * already smooth wheel scrolling on their compositor thread.
 *
 * Progress is written to a ref, not React state, so a 60fps scroll doesn't
 * trigger 60fps of React re-renders. ScrollFilm reads `progressRef.current`
 * in its animation frame loop.
 */
export function useScrollTimeline(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean
): RefObject<number> {
  const progressRef = useRef(0);

  useGSAP(
    () => {
      if (!enabled || !containerRef.current) return;

      const trigger = ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          progressRef.current = self.progress;
          // Cheap CSS hook for DOM-side (non-Canvas) scroll reactions —
          // see HeroOverlay, which reads this instead of re-rendering.
          document.documentElement.style.setProperty(
            "--scroll-progress",
            self.progress.toFixed(4)
          );
        },
      });

      return () => {
        trigger.kill();
      };
    },
    { dependencies: [enabled], scope: containerRef as RefObject<HTMLElement> }
  );

  return progressRef;
}
