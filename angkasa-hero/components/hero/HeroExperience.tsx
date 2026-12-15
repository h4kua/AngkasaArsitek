"use client";

import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { useDeviceTier } from "@/lib/useDeviceTier";
import { useScrollTimeline } from "./useScrollTimeline";
import HeroOverlay from "../ui/HeroOverlay";
import ReducedMotionFallback from "../ui/ReducedMotionFallback";

type HeroSceneComponent = ComponentType<{ progressRef: RefObject<number>; active: boolean }>;

/**
 * Loads the WebGL scene as its own chunk. The headline, nav and gradient
 * fallback paint immediately; the 3D appears once three.js (~440 KB gzipped)
 * arrives, instead of the whole page waiting on it.
 *
 * A plain import() into state, deliberately NOT next/dynamic or React.lazy:
 * both suspend-and-remount the <Canvas> in development, and R3F force-loses
 * the WebGL context of a Canvas it unmounts, so the hero came up as a dead,
 * blank canvas. Mounting once, after the chunk has arrived, avoids that.
 */
function useHeroScene(enabled: boolean) {
  const [Scene, setScene] = useState<HeroSceneComponent | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    import("./HeroScene").then((m) => {
      if (!cancelled) setScene(() => m.default);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return Scene;
}

// Total scroll distance driving the 0→1 timeline. Was 700vh (seven full
// screens), which felt like a slog before reaching the site. 420vh keeps every
// beat readable on a trackpad flick without the drag.
const SCROLL_HEIGHT_VH = 420;

/** True while the hero section intersects the viewport. */
function useInView(ref: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

export default function HeroExperience() {
  const tier = useDeviceTier();
  const containerRef = useRef<HTMLDivElement>(null);
  const isFull = tier === "full";
  const progressRef = useScrollTimeline(containerRef, isFull);
  const inView = useInView(containerRef);
  const HeroScene = useHeroScene(isFull);

  return (
    <section
      ref={containerRef}
      className="relative bg-ink"
      style={{ height: tier === null ? "100vh" : `${SCROLL_HEIGHT_VH}vh` }}
    >
      <a
        href="#site-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-stone focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip intro animation
      </a>

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <ReducedMotionFallback animated={isFull} />

        {isFull && HeroScene && (
          // The component identity is a module-level export resolved once by
          // import(), so it is stable across renders; the rule cannot see that.
          // eslint-disable-next-line react-hooks/static-components
          <HeroScene progressRef={progressRef} active={inView} />
        )}

        <HeroOverlay />
      </div>
    </section>
  );
}
