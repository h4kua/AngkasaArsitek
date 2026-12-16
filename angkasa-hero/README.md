# Angkasa Architects — cinematic scroll hero

A full-screen hero that plays the studio's own renders as a short film while
the visitor scrolls: four projects, with crossfades and a slow camera push.
This is a standalone prototype. The content below the hero in
`app/page.tsx` is placeholder text.

Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript,
Tailwind CSS v4, GSAP ScrollTrigger (scroll progress), framer-motion (headline).
Scrolling is the browser's native scroll, with no smooth-scroll library.
No WebGL: the film is plain DOM with `transform` and `opacity`, so it runs
smoothly on phones too.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # needs internet: next/font/google fetches Syne + Inter
npm run lint
```

## How it works

| File | Role |
|---|---|
| `components/hero/HeroExperience.tsx` | A 340svh-tall section with a sticky full-screen frame inside. Scrolling through the section drives progress from 0 to 1 |
| `components/hero/useScrollTimeline.ts` | ScrollTrigger on native scroll. Writes progress to a ref and to the CSS variable `--scroll-progress`, without React re-renders |
| `components/hero/ScrollFilm.tsx` | The film. One `requestAnimationFrame` loop sets each shot's opacity and camera move from progress. It skips frames when progress has not changed |
| `components/ui/HeroOverlay.tsx` | Brand copy and buttons. The headline fades out over the first 30% of the scroll |
| `lib/useDeviceTier.ts` | Returns `null` on the server and a value once the client has loaded. The film starts only after that. With `prefers-reduced-motion` the hero is one still screen (100svh) with no scroll film |

### Shots

The `SHOTS` array in `ScrollFilm.tsx` lists the four shots: MP Mall,
The Parkville, Cassaville (aerial), Cassaville (gate). Each shot has an image,
a caption, a focus point for portrait screens, and a camera move
(`from` / `to`: scale and drift in %). Keep the scale at 1.08 or lower. A
larger zoom makes the images visibly soft.

### Images

`public/hero/*-1920.webp` and `*-2560.webp`. The studio's renders exist only
at 1024px wide, which looked blurry at full screen. They were upscaled 4x
with Real-ESRGAN (`realesrgan-x4plus` model, run locally), then saved as
WebP (quality 78) at two sizes. `srcset` lets the browser choose the size.

To add or replace a shot:

1. Upscale the render 4x (for example `realesrgan-ncnn-vulkan -n realesrgan-x4plus -s 4`).
2. Save it as WebP at 1920 and 2560 px wide, named `NN-name-1920.webp` and
   `NN-name-2560.webp`.
3. Add an entry to `SHOTS` with `src: "/hero/NN-name"`, without a size or extension.

### Using a video instead of images

If the studio exports a flythrough video, set `FILM_SRC` in `ScrollFilm.tsx`
to its path. Scroll then scrubs the video instead of the images. The video
must be encoded with every frame as a keyframe, or scrubbing stutters. The
ffmpeg command is in the comment next to `FILM_SRC`.

## Accessibility

- A "Skip intro animation" link, visible on keyboard focus, jumps to
  `#site-content`.
- The film is `aria-hidden`. All copy is real DOM text in `HeroOverlay`.
- `prefers-reduced-motion`: one still image, no scroll film, no
  entrance animation.
- The frame uses `svh` units, so the browser toolbar on phones does not
  cover the buttons, the caption or the progress line.

## History

Earlier versions built the house in real-time 3D (React Three Fiber). It
was dropped because it was heavy and did not look realistic. The code is
still in git history at commit `668bce8` if it is ever needed.
