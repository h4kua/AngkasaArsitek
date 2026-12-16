"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Scroll-driven film for the hero.
 *
 * Two modes, picked by FILM_SRC:
 *  - VIDEO: a pre-rendered flythrough (studio render, Lumion/Enscape/Twinmotion
 *    export, or similar) scrubbed by scroll. For smooth scrubbing the file
 *    must be encoded with a keyframe on every frame, e.g.
 *      ffmpeg -i in.mp4 -an -vf scale=1920:-2 -c:v libx264 -g 1 -crf 23 \
 *             -pix_fmt yuv420p -movflags +faststart public/hero/film.mp4
 *  - STILLS (current): the studio's own photoreal renders, cut together as a
 *    "city → district → site → front door" sequence with a slow camera push
 *    and crossfades, all driven by scroll.
 *
 * Either way it is plain DOM: no WebGL, no 3D libraries, and every frame only
 * writes transform/opacity (compositor-only properties), so it stays smooth on
 * phones that could not run the old real-time 3D scene.
 */
const FILM_SRC: string | null = null; // e.g. "/hero/film.mp4"

interface Shot {
  /** Base path; served as `${src}-1920.webp` and `${src}-2560.webp`. The
   * studio renders were only 1024px wide and went soft when filling a
   * screen, so these are 4x Real-ESRGAN upscales, downsized and re-encoded. */
  src: string;
  /** Project caption, from src/lib/data.ts */
  name: string;
  meta: string;
  /** object-position — keeps the subject in frame on portrait screens */
  focus: string;
  /** Camera move across the shot: scale and drift in % of the frame. Kept
   * small (max 1.08x): the source renders are only 1024px wide, and every
   * extra bit of zoom on top of filling the screen shows up as blur. */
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

/** Portion of each shot boundary spent crossfading into the next shot. */
const FADE = 0.06;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// Gentle ease so each camera move starts and settles without a jolt.
const ease = (t: number) => t * t * (3 - 2 * t);

export default function ScrollFilm({
  progressRef,
  animated,
}: {
  progressRef: RefObject<number>;
  animated: boolean;
}) {
  const shotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  // Which shots were visible last frame, so hidden ones are left alone.
  const shownRef = useRef<boolean[]>(SHOTS.map((_, i) => i === 0));

  useEffect(() => {
    if (!animated) return;
    let raf = 0;
    let last = -1;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = clamp01(progressRef.current ?? 0);
      if (Math.abs(p - last) < 0.0002) return; // nothing moved: skip the frame
      last = p;

      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;

      const video = videoRef.current;
      if (video) {
        if (video.duration) {
          const target = p * (video.duration - 0.05);
          if (Math.abs(video.currentTime - target) > 1 / 60) video.currentTime = target;
        }
        return;
      }

      const n = SHOTS.length;
      const span = 1 / n;
      SHOTS.forEach((shot, i) => {
        const start = i * span;
        const end = start + span;
        // Opacity: fade in over the FADE window before the shot starts (the
        // first shot is fully visible from 0), fade out after it ends (the
        // last shot holds to the end).
        const fadeIn = i === 0 ? 1 : clamp01((p - (start - FADE)) / FADE);
        const fadeOut = i === n - 1 ? 1 : 1 - clamp01((p - end) / FADE);
        const opacity = Math.min(fadeIn, fadeOut);

        const el = shotRefs.current[i];
        const shown = opacity > 0.001;
        const wasShown = shownRef.current[i];
        // A shot that stays hidden needs no style writes at all: touching
        // its styles every frame invalidated style for nothing.
        if (!shown && !wasShown) return;
        shownRef.current[i] = shown;
        if (el) {
          el.style.opacity = String(opacity);
          if (shown !== wasShown) {
            el.style.visibility = shown ? "visible" : "hidden";
            // Only on-screen shots get their own GPU layer. Four permanent
            // full-screen layers of 2560px renders cost a lot of GPU memory.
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

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animated, progressRef]);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-ink">
      {FILM_SRC ? (
        <video
          ref={videoRef}
          src={FILM_SRC}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        SHOTS.map((shot, i) => (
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
            {/* Plain <img>: these are fixed, pre-sized studio renders and the
                transform loop needs a stable element, not next/image's
                responsive wrapper. The first frame loads eagerly (it is the
                LCP image); the rest lazily. */}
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
              // Decode as soon as the file arrives. Hidden shots were otherwise
              // decoded the moment they first faded in, and decoding a 2560px
              // image mid-scroll is what made each crossfade stutter.
              onLoad={(e) => {
                e.currentTarget.decode().catch(() => {});
              }}
            />
          </div>
        ))
      )}

      {/* Cinematic grade: a soft vignette and a low warm wash so the four
          renders, made at different times, read as one sequence. The wash is
          a plain translucent fill: a mix-blend layer over moving images
          forced extra blending work on every frame. */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(14,12,10,0.55)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[rgba(201,164,104,0.04)]" />

      {/* Project caption for the shot on screen */}
      {!FILM_SRC && (
        <div className="pointer-events-none absolute top-20 right-6 text-right md:top-auto md:right-10 md:bottom-10">
          {SHOTS.map((shot, i) => (
            <div
              key={shot.src}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className="absolute top-0 right-0 whitespace-nowrap md:top-auto md:bottom-0"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <p className="font-display text-sm font-semibold tracking-[0.2em] text-stone uppercase">
                {shot.name}
              </p>
              <p className="mt-1 text-[11px] tracking-[0.18em] text-stone/70 uppercase">
                {shot.meta}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Scroll progress hairline */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-stone/15">
        <div ref={barRef} className="h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
      </div>
    </div>
  );
}
