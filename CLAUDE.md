# CLAUDE.md

alexsheppert.com: the personal site of Alex Sheppert, DO, PhD, MBA. SvelteKit 2, Svelte 4, Vite 5, fully
prerendered. The live design is **Clinical Aperture**; read `DESIGN.md` before changing anything visual.

**Pushing `main` deploys the live site.** Work on a branch and open a PR. The repository is public.

## Commands

```bash
npm run dev       # dev server
npm run check     # docs, tokens, build, links, metadata, sitemap. Rebuilds only if something changed
npm run eval      # real Chrome: layout at 8 widths, fonts, accessibility, contrast, menu, WebGL
npm run visual    # pixel diff of every page, desktop and mobile, against origin/main
```

- `check` after every change; add `eval` for anything a visitor can see; `visual` to prove a refactor changed
  nothing, or that a design change touched only what it should. All exit non-zero on failure.
- While iterating, narrow it: `npm run eval -- --routes /resume`, `npm run visual -- --base HEAD --routes /`.
- They need Chrome or Chromium (`CHROME_PATH` overrides) and network access for Google Fonts. No npm packages.
  Each picks its own free port and closes its own Chrome, so sessions in different worktrees never collide; within
  one worktree, run them one at a time. Do not start `vite preview`, poll a port, or write a one-off screenshot script.
- `visual` compares the still, reduced-motion page. `eval` only proves the WebGL lens starts and draws something, so
  look at shader and scroll-animation changes yourself.
- `visual` failing on an intended change is expected. Look at `.eval/visual/*-diff.png` and say what moved.
- `WARN` lines list source and static files nothing references. They are not live; do not extend them.

## How the site fits together

- `src/routes/+layout.svelte`: nav, mobile drawer, footer, and the fixed `.ground` behind every page. The ground is
  an SVG etching until `src/lib/instrument.js` (Three.js, imported on mount) takes over, and stays an etching under
  reduced motion or without WebGL.
- `src/lib/optics.js`: one mutable object shared by the pages and the renderer. `src/routes/+page.svelte` writes to
  it (role, scroll depth, where the portrait and the copy are); the renderer reads it every frame. It is not a
  store, so nothing re-renders when it changes.
- `src/app.css`: tokens, type and shared layout primitives. Page-specific styles stay in the page.
- `src/lib/actions/reveal.js`: scroll reveals. Text is never hidden while it waits for one.
- `src/lib/seo/person.js`: the JSON-LD identity used by the home page and the resume.
- `src/app.html`: icons, the Google Fonts request and default social tags.

## Conventions

- Tokens, not literals: `--ink`, `--accent`, `--edge` and the rest are at the top of `src/app.css`. A color or font
  changed there changes in `DESIGN.md` too, and `check` enforces it.
- Animate with GSAP ScrollTrigger inside `gsap.context`, reverted on destroy. Dispose every Three.js geometry,
  material and renderer you create, and remove every listener.
- Everything must work with `prefers-reduced-motion` and with WebGL unavailable.
- A new page needs a title, description, canonical and `og:url`, and an entry in `static/sitemap.xml`.
- Do not wrap a link's content in `<article>`: Chrome then gives the link no accessible name.
- Copy is Alex's. Never invent or reword claims, credentials, dates or awards.
- In a worktree, symlink `node_modules` from the main checkout. Do not run an install through that link: it would
  change every other worktree.
