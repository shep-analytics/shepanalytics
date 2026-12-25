# CLAUDE.md

alexsheppert.com: the personal site of Alex Sheppert, DO, PhD, MBA. SvelteKit 2, Svelte 4, Vite 5, plain JavaScript,
fully prerendered to `dist/`. The live design is **Clinical Aperture**; read `DESIGN.md` before changing anything visual.

**Pushing `main` deploys the live site** through Vercel. Work on a branch and open a PR. The repository is public.

## Commands

```bash
npm run dev       # dev server
npm run build     # production build into dist/
npm test          # what CI runs: Svelte warnings, build, dist/ links and metadata, pages and controls in Chrome
npm run check     # docs, design tokens, fonts, build, links, metadata, sitemap. Rebuilds only if something changed
npm run eval      # real Chrome: layout at 8 widths, fonts, accessibility, contrast, menu, WebGL
npm run visual    # pixel diff of every page, desktop and mobile, against origin/main
```

- `check` after every change; `npm test` before a PR; add `eval` for anything a visitor can see; `visual` to prove a
  refactor changed nothing, or that a design change touched only what it should. All exit non-zero on failure.
- While iterating, narrow it: `npm run eval -- --routes /resume`, `npm run visual -- --base HEAD --routes /`.
- The browser scripts need Chrome or Chromium (`CHROME_PATH` overrides) and no npm packages. Each picks its own free
  port and closes its own Chrome, so sessions in different worktrees never collide; within one worktree, run them one
  at a time. Do not start `vite preview`, poll a port, or write a one-off screenshot script.
- `visual` compares the still, reduced-motion page. `eval` only proves the WebGL lens starts and draws something, so
  look at shader and scroll-animation changes yourself.
- `visual` failing on an intended change is expected. Look at `.eval/visual/*-diff.png` and say what moved.
- `WARN` lines list source and static files nothing references. Delete them or wire them up.
- CI (`.github/workflows/ci.yml`) runs the `npm test` steps on every PR and on pushes to `main`. It reports; it does
  not block a deploy.

## How the site fits together

- `src/routes/+layout.svelte`: nav, mobile drawer, footer, and the fixed `.ground` behind every page. The ground is
  an SVG etching until `src/lib/instrument.js` has drawn its first frame, and stays an etching under reduced motion
  or without WebGL2.
- `src/lib/instrument.js`: the optical field in raw WebGL2, no 3D library. One full-screen triangle for the contours,
  two discs for the lenses. It rebuilds itself after a lost context.
- `src/lib/optics.js`: one mutable object shared by the pages and the renderer. `src/routes/+page.svelte` writes to
  it (role, scroll depth, where the portrait and the copy are); the renderer reads it every frame. It is not a
  store, so nothing re-renders when it changes. New home page copy goes in the `optics.copy` selector list, which
  keeps the field dim behind it.
- `src/app.css`: tokens, type and shared layout primitives. Page-specific styles stay in the page.
- `src/lib/actions/reveal.js`: scroll reveals. Text is never hidden while it waits for one.
- `src/lib/seo/person.js`: the JSON-LD identity used by the home page and the resume.
- `src/app.html`: icons, `@font-face` rules, font preloads and default social tags.

## Loading and caching

- Fonts are self-hosted latin cuts in `static/fonts/`, with no third-party requests. `vercel.json` caches them and
  `/_app/immutable/*` for a year as immutable, so a changed font file needs a new name.
- CSS is inlined into each page (`inlineStyleThreshold` in `svelte.config.js`).
- Photos are `<picture>` elements: responsive `name-<width>.webp` files plus the original JPEG, which is also the
  fallback and the press download. `/assets/*` and the icons are cached for a day, so use a new filename when a
  replacement must show at once. Do not leave unreferenced variants in `static/assets/img/`.

## Conventions

- Tokens, not literals: `--ink`, `--accent`, `--edge` and the rest are at the top of `src/app.css`. A color or font
  changed there changes in `DESIGN.md` too, and `check` enforces it.
- Animate with GSAP ScrollTrigger inside `gsap.context`, reverted on destroy. Delete every WebGL program and buffer
  you create, and remove every listener.
- Everything must work with `prefers-reduced-motion` and with WebGL unavailable.
- A new page needs a title, description, canonical and `og:url`, and an entry in `static/sitemap.xml`.
- Do not wrap a link's content in `<article>`: Chrome then gives the link no accessible name.
- Copy is Alex's. Never invent or reword claims, credentials, dates or awards. "I'm working to fix that." in About
  stays on its own line, in mint.
- In a worktree, symlink `node_modules` from the main checkout. Do not run an install through that link: it would
  change every other worktree.
