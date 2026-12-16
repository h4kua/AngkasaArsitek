# Angkasa Architects — website

Rebuild of the website for Angkasa Architects, an architecture studio in
Pekanbaru. This repository holds two separate Next.js apps:

| Folder | What it is | Dev URL |
|---|---|---|
| `/` (root, `src/`) | The full site: home, about, services, project gallery, contact | http://localhost:3000 |
| `angkasa-hero/` | Standalone prototype of the scroll-film hero. The Home page now uses a port of it (`src/components/ui/Hero.tsx`). See [angkasa-hero/README.md](angkasa-hero/README.md) | http://localhost:3000 |

The two apps share no code. Each has its own `package.json` and
`node_modules`. To run both at the same time, start one of them on another
port (for example `npx next dev -p 3001`).

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4,
`motion` for animation, Phosphor icons. Fonts come from `next/font/google`
(Fraunces, Plus Jakarta Sans, JetBrains Mono), so `npm run build` needs
internet access.

> This is Next.js 16. Some APIs differ from older versions. Read the guide in
> `node_modules/next/dist/docs/` before changing framework code (see
> `AGENTS.md`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build: 33 static pages
npm run start    # serve the production build
npm run lint
```

## Pages

| Route | File | Content |
|---|---|---|
| `/` | `src/app/page.tsx` | Home: scroll-film hero of four project renders (`src/components/ui/Hero.tsx`, images in `public/hero/`), then stats, services, selected work, about teaser |
| `/tentang` | `src/app/tentang/page.tsx` | About |
| `/layanan` | `src/app/layanan/page.tsx` | Services |
| `/karya` | `src/app/karya/page.tsx` | Project gallery |
| `/karya/[slug]` | `src/app/karya/[slug]/page.tsx` | Project detail, one page per project (generated at build time) |
| `/kontak` | `src/app/kontak/page.tsx` | Contact. The form opens WhatsApp with a pre-filled message; there is no backend |

Also generated: `sitemap.xml`, `robots.txt`, and the Open Graph image.

## Content

- **Text and projects:** `src/lib/data.ts`. Add or edit a project there and
  its detail page is created automatically.
- **Photos:** `public/cms/`, copied from the studio's CMS
  (cms.angkasaarchitects.com). They are stored in the repo because the CMS
  is sometimes slower than the 7-second image fetch limit in Next 16. After
  changing image URLs in `data.ts`, run:

  ```bash
  node scripts/sync-cms-images.mjs           # downloads only missing files
  node scripts/sync-cms-images.mjs --force   # downloads everything again
  ```

## Environment variables

| Name | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://angkasaarchitects.com` | Base URL for canonical links, the sitemap and structured data. Set it to the preview domain when deploying anywhere else |

## Deploy (Vercel)

1. Import the GitHub repository in Vercel.
2. For the main site, leave **Root Directory** as the repository root.
   For the hero prototype, create a second Vercel project with
   **Root Directory** set to `angkasa-hero`.
3. Framework preset: Next.js. The default build settings work.
4. Set `NEXT_PUBLIC_SITE_URL` to the domain the site is served from.
