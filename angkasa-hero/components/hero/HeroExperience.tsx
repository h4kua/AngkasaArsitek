"use client";

import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useDeviceTier } from "@/lib/useDeviceTier";
import { useScrollTimeline } from "./useScrollTimeline";
import ScrollFilm from "./ScrollFilm";
import HeroOverlay from "../ui/HeroOverlay";

// Total scroll distance driving the 0→1 timeline: four shots, a little under
// one screen each. 420 made the hero feel long to scroll through.
const SCROLL_HEIGHT_VH = 340;

export default function HeroExperience() {
  // `tier` is null until the client has read the device (keeps SSR markup
  // stable). The scroll film is plain DOM and cheap, so — unlike the old
  // WebGL scene — it runs on low-end phones too; only a reduced-motion
  // preference gets the still, single-screen version.
  const tier = useDeviceTier();
  const reduceMotion = useReducedMotion();
  const animated = tier !== null && !reduceMotion;
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useScrollTimeline(containerRef, animated);

  return (
    <section
      ref={containerRef}
      className="relative bg-ink"
      style={{ height: animated ? `${SCROLL_HEIGHT_VH}svh` : "100svh" }}
    >
      <a
        href="#site-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-stone focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip intro animation
      </a>

      {/* svh, not vh: on phones 100vh includes the area under the browser
          toolbar, which cut off the CTA, caption and progress line. */}
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <ScrollFilm progressRef={progressRef} animated={animated} />
        <HeroOverlay />
      </div>
    </section>
  );
}
