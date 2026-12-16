"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import usePrefersReducedMotion from "@/hooks/usePrefersReducedMotion";
import { company } from "@/lib/data";
import Button from "./Button";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Scroll-driven film of the studio's own renders: while the visitor scrolls
 * through a tall section, a sticky full-screen frame crossfades between four
 * projects with a slow camera push. Plain DOM transform/opacity only, no
 * WebGL and no smooth-scroll library, so it stays light on laptops with
 * integrated graphics and on phones.
 */

// Scroll distance that drives the film, in small-viewport heights: four
// shots, a little under one screen each.
const SCROLL_HEIGHT_SVH = 340;
// Share of the timeline each crossfade takes.
const FADE = 0.06;

interface Shot {
  /** Served as `${src}-1920.webp` and `${src}-2560.webp`. The studio renders
   * exist only at 1024px wide and went soft at full screen, so these are 4x
   * Real-ESRGAN upscales, downsized and re-encoded. */
  src: string;
  name: string;
  meta: string;
  /** object-position: keeps the subject in frame on portrait screens */
  focus: string;
  /** Camera move across the shot: scale and drift in % of the frame. Keep
   * the scale at 1.08 or lower; more zoom on top of filling the screen shows
   * up as blur. */
  from: { s: number; x: number; y: number };
  to: { s: number; x: number; y: number };
}

const SHOTS: Shot[] = [
  {
    src: "/hero/01-mp-mall",
    name: "MP Mall",
    meta: "Commercial · Pekanbaru · 2019",
    focus: "45% 50%",
    from: { s: 1.0, x: 0, y: 0 },
    to: { s: 1.08, x: 1, y: 0.6 },
  },
  {
    src: "/hero/02-parkville",
    name: "The Parkville",
    meta: "Housing · Rumbai · 2020",
    focus: "50% 50%",
    from: { s: 1.0, x: 0, y: 0 },
    to: { s: 1.08, x: 0, y: 1 },
  },
  {
    src: "/hero/03-cassaville-aerial",
    name: "Cassaville",
    meta: "Housing · Pekanbaru · 2022",
    focus: "50% 50%",
    from: { s: 1.0, x: 0, y: 0 },
    to: { s: 1.08, x: -0.6, y: 0.6 },
  },
  {
    src: "/hero/04-cassaville-gate",
    name: "Cassaville",
    meta: "Gate & clubhouse · Pekanbaru",
    focus: "52% 60%",
    from: { s: 1.08, x: 0, y: 0.6 },
    to: { s: 1.0, x: 0, y: 0 },
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLAnchorElement>(null);
  // Which shots were visible last update, so hidden ones are left alone.
  const shownRef = useRef<boolean[]>(SHOTS.map((_, i) => i === 0));
  const reduce = usePrefersReducedMotion();
  const animated = !reduce;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Writes styles straight to the DOM: a scroll-rate React re-render of four
  // full-screen layers is exactly what this avoids.
  const apply = (raw: number) => {
    const p = clamp01(raw);
    if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;

    // The copy fades out over the first 30% so it never sits on top of the
    // busier later shots; the scroll cue goes as soon as scrolling starts.
    // Set here rather than with motion's useTransform: motion hands
    // scroll-linked opacity to the browser's ScrollTimeline, which mapped
    // this sticky section's range wrongly and showed the copy again near
    // the end of the film.
    const copyO = 1 - clamp01(p / 0.3);
    if (copyRef.current) {
      copyRef.current.style.opacity = String(copyO);
      copyRef.current.style.transform = `translate3d(0, ${-40 * (1 - copyO)}px, 0)`;
      copyRef.current.style.visibility = copyO > 0.001 ? "visible" : "hidden";
    }
    if (scrimRef.current) scrimRef.current.style.opacity = String(copyO);
    if (cueRef.current) {
      const cueO = 1 - clamp01(p / 0.05);
      cueRef.current.style.opacity = String(cueO);
      cueRef.current.style.visibility = cueO > 0.001 ? "visible" : "hidden";
    }

    const n = SHOTS.length;
    const span = 1 / n;
    SHOTS.forEach((shot, i) => {
      const start = i * span;
      const end = start + span;
      // Fade in over the FADE window before the shot starts (the first shot
      // is visible from 0), fade out after it ends (the last one holds).
      const fadeIn = i === 0 ? 1 : clamp01((p - (start - FADE)) / FADE);
      const fadeOut = i === n - 1 ? 1 : 1 - clamp01((p - end) / FADE);
      const opacity = Math.min(fadeIn, fadeOut);

      const shown = opacity > 0.001;
      const wasShown = shownRef.current[i];
      if (!shown && !wasShown) return;
      shownRef.current[i] = shown;

      const el = shotRefs.current[i];
      if (el) {
        el.style.opacity = String(opacity);
        if (shown !== wasShown) {
          el.style.visibility = shown ? "visible" : "hidden";
          // Only on-screen shots get their own GPU layer.
          el.style.willChange = shown ? "transform, opacity" : "auto";
        }
        if (shown) {
          const t = ease(clamp01((p - (start - FADE)) / (span + 2 * FADE)));
          const s = lerp(shot.from.s, shot.to.s, t);
          const x = lerp(shot.from.x, shot.to.x, t);
          const y = lerp(shot.from.y, shot.to.y, t);
          el.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${s})`;
        }
      }
      const cap = captionRefs.current[i];
      if (cap) cap.style.opacity = String(opacity);
    });
  };

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (animated) apply(p);
  });

  // Sync once on mount: after a reload mid-page the browser restores the
  // scroll position without a change event.
  useLayoutEffect(() => {
    if (animated) apply(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animated]);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative -mt-[60px] bg-[#0e0c0a]"
      style={{ height: animated ? `${SCROLL_HEIGHT_SVH}svh` : "100svh" }}
    >
      {/* svh, not vh: on phones 100vh includes the area under the browser
          toolbar, which would hide the buttons and the progress line. */}
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Film */}
        <div aria-hidden className="absolute inset-0">
          {SHOTS.map((shot, i) => (
            <div
              key={shot.src}
              ref={(el) => {
                shotRefs.current[i] = el;
              }}
              className="absolute inset-0"
              style={{
                opacity: i === 0 ? 1 : 0,
                visibility: i === 0 ? "visible" : "hidden",
                willChange: i === 0 ? "transform, opacity" : "auto",
                transform: `scale(${shot.from.s})`,
              }}
            >
              {/* Plain <img>: the transform loop needs a stable element, and
                  these files are already sized and encoded for full screen. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${shot.src}-1920.webp`}
                srcSet={`${shot.src}-1920.webp 1920w, ${shot.src}-2560.webp 2560w`}
                // object-cover fills the wider of viewport width or 16:9 height
                sizes="max(100vw, 177.78vh)"
                alt=""
                decoding="async"
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                className="h-full w-full object-cover"
                style={{ objectPosition: shot.focus }}
                // Decode as soon as the file arrives, not the moment the shot
                // first fades in: a 2560px decode mid-scroll stutters.
                onLoad={(e) => {
                  e.currentTarget.decode().catch(() => {});
                }}
              />
            </div>
          ))}

          {/* Grade: soft vignette, plus a dark wash from the bottom-left
              corner where the copy sits, and a top wash behind the nav. */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(14,12,10,0.55)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(14,12,10,0.45)] to-transparent" />
        </div>

        {/* Legibility scrim for the copy; fades out with it. */}
        <div
          ref={scrimRef}
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_95%,rgba(14,12,10,0.82)_0%,rgba(14,12,10,0.45)_40%,transparent_72%)] max-md:bg-[linear-gradient(to_top,rgba(14,12,10,0.88)_0%,rgba(14,12,10,0.5)_55%,transparent_85%)]"
        />

        {/* Copy */}
        <div ref={copyRef} className="relative flex h-full flex-col justify-end">
          <div className="mx-auto w-full max-w-[1600px] px-6 pb-24 sm:px-10 md:pb-16 lg:px-14">
            <div className="max-w-[720px]">
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
                className="font-mono text-[11px] uppercase tracking-[0.26em] text-on-accent/75 sm:text-xs"
              >
                Angkasa Architects · Since {company.founded}
              </motion.p>

              <motion.h1
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.28, ease: EASE }}
                className="mt-5 text-balance font-display text-[1.9rem] font-semibold leading-[1.12] text-on-accent [text-shadow:0_2px_24px_rgba(14,12,10,0.35)] min-[420px]:text-4xl sm:text-5xl sm:leading-[1.08] lg:text-6xl"
              >
                Tropical modern{" "}
                <em className="not-italic text-[#d9b98a]">spaces</em>, made
                precise.
              </motion.h1>

              <motion.p
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
                className="mt-5 max-w-[34ch] text-base leading-relaxed text-on-accent/85 sm:max-w-[52ch] sm:text-lg"
              >
                Private homes, villas, commercial spaces and public buildings
                shaped around climate, light and everyday use.
              </motion.p>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.64, ease: EASE }}
                className="mt-7 flex flex-col items-start gap-3 min-[520px]:flex-row min-[520px]:items-center min-[520px]:gap-4"
              >
                <Button href="/karya">View Our Work</Button>
                <Link
                  href="/kontak"
                  className="group inline-flex items-center gap-2 whitespace-nowrap border border-on-accent/40 px-6 py-3.5 text-sm font-medium tracking-wide text-on-accent transition-all duration-300 hover:border-on-accent hover:bg-on-accent/10 active:scale-[0.97]"
                >
                  Start a Project
                  <ArrowUpRight
                    size={16}
                    weight="bold"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Caption for the shot on screen. Top right on phones, where the
            copy takes the bottom; bottom right from md up. */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-6 top-24 text-right md:bottom-10 md:right-10 md:top-auto"
        >
          {SHOTS.map((shot, i) => (
            <div
              key={shot.src}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className="absolute right-0 top-0 whitespace-nowrap md:bottom-0 md:top-auto"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-on-accent">
                {shot.name}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-on-accent/70">
                {shot.meta}
              </p>
            </div>
          ))}
        </div>

        {/* Scroll cue (md and up), gone as soon as scrolling starts. */}
        <a
          ref={cueRef}
          href="#site-content"
          aria-label="Scroll to content"
          className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-on-accent/70 transition-colors duration-300 hover:text-on-accent md:flex"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.24em]">
            Scroll
          </span>
          <span className="relative h-10 w-px overflow-hidden bg-on-accent/30">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-on-accent"
              animate={reduce ? undefined : { y: ["-100%", "220%"] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </a>

        {/* Scroll progress hairline */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-on-accent/15">
          <div
            ref={barRef}
            className="h-full origin-left bg-[#d9b98a]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
