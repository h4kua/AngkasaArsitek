"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroOverlay() {
  const reduce = useReducedMotion();

  // Single source of truth for the scroll fade: the `--scroll-progress`
  // custom property that useScrollTimeline writes every frame. Reading it
  // into a MotionValue avoids the earlier bug where framer-motion's inline
  // `opacity: 1` (from the entrance animation) silently overrode the CSS
  // `.hero-overlay-fade` class, so the headline never faded at all.
  const progress = useMotionValue(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      // Read the inline style directly: getComputedStyle() here forced a full
      // style recalculation on every animation frame.
      const v = parseFloat(
        document.documentElement.style.getPropertyValue("--scroll-progress")
      );
      if (!Number.isNaN(v) && v !== progress.get()) progress.set(v);
      raf = requestAnimationFrame(read);
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  // Headline fades out before the material-reveal beat (0.35) so it never
  // fights the busy architecture scenes.
  const heroOpacity = useTransform(progress, [0, 0.3], [1, 0]);
  const heroY = useTransform(progress, [0, 0.3], [0, -40]);
  // Scroll cue disappears as soon as the user starts scrolling.
  const cueOpacity = useTransform(progress, [0, 0.05], [1, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 md:p-10">
      {/* Legibility scrim. At scroll 0 the dawn sky behind the copy is near
          white, so light text vanished into it. A soft dark wash from the
          bottom-left corner (where the copy sits) fades out with the headline,
          leaving the architecture scenes untouched. */}
      <motion.div
        aria-hidden
        style={reduce ? undefined : { opacity: heroOpacity }}
        className="absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_100%,rgba(14,12,10,0.72)_0%,rgba(14,12,10,0.38)_45%,transparent_75%)]" />
        {/* Portrait screens: the copy spans the full width and the sun glare
            sits right behind it, so the corner wash alone is not enough. */}
        <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[rgba(14,12,10,0.8)] via-[rgba(14,12,10,0.45)] to-transparent md:hidden" />
      </motion.div>
      {/* Nav scrim stays for the whole film: the later shots put bright sky
          right behind the nav. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[rgba(14,12,10,0.5)] to-transparent" />
      <motion.nav
        initial={reduce ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="pointer-events-auto flex items-center justify-between text-stone"
      >
        <span className="font-display text-sm font-semibold tracking-[0.28em] uppercase">
          Angkasa<span className="text-gold"> Architects</span>
        </span>
        <div className="hidden gap-8 text-xs tracking-[0.2em] uppercase md:flex">
          <a href="#site-content" className="transition-opacity hover:opacity-70">
            Work
          </a>
          <a href="#site-content" className="transition-opacity hover:opacity-70">
            Studio
          </a>
          <a href="#site-content" className="transition-opacity hover:opacity-70">
            Contact
          </a>
        </div>
      </motion.nav>

      <motion.div
        initial={reduce ? false : { y: 24 }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
        style={reduce ? undefined : { opacity: heroOpacity, y: heroY }}
        className="max-w-xl text-stone"
      >
        <p className="mb-4 flex items-center gap-3 text-xs tracking-[0.34em] uppercase text-gold">
          <span className="inline-block h-px w-10 bg-gold" />
          Sky is the Limit
        </p>
        <h1 className="font-display text-4xl font-semibold leading-[1.04] [text-shadow:0_2px_24px_rgba(14,12,10,0.35)] md:text-6xl">
          We create space
          <br />
          for a <em className="not-italic text-gold">better place</em>.
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-stone/75 md:text-base">
          Angkasa Architects — a Pekanbaru studio since 2015, designing homes,
          villas and public spaces around tropical climate, natural light and
          the way people actually live.
        </p>

        <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#site-content"
            className="inline-flex items-center gap-2 bg-gold px-6 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-ink transition-transform duration-300 hover:-translate-y-0.5"
          >
            View Our Work
          </a>
          <a
            href="#site-content"
            className="inline-flex items-center gap-2 border border-stone/40 px-6 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-stone transition-colors duration-300 hover:border-gold hover:text-gold"
          >
            Start a Project
          </a>
        </div>
      </motion.div>

      <motion.div
        aria-hidden
        style={reduce ? undefined : { opacity: cueOpacity }}
        className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-stone/60 md:flex"
      >
        <span className="font-display text-[10px] tracking-[0.3em] uppercase">
          Scroll
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-stone/25">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-gold"
            animate={reduce ? undefined : { y: ["-100%", "220%"] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </div>
  );
}
