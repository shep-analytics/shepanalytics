# Holiday pass 3/5: 10x speedup hunt

Baseline `42b5a80`, branch `audit/holiday-10x-speedup`, measured 2026-12-24.

## Result

The page was not 10x faster end to end. One component was: the WebGL layer's code is 28x smaller. On the homepage, mobile LCP fell 2.8x and transferred bytes 3.9x. Repeat visits make 3 server requests instead of 25.

| Homepage, median of 5 | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| LCP | 4,556 ms | 1,656 ms | 852 ms | 492 ms |
| FCP | 1,236 ms | 788 ms | 588 ms | 388 ms |
| WebGL field visible | 5,216 ms | 2,575 ms | 1,472 ms | 743 ms |
| Total blocking time | 838 ms | 660 ms | 381 ms | 94 ms |
| Script execution | 780 ms | 381 ms | 249 ms | 101 ms |
| Bytes transferred | 864 kB | 221 kB | 864 kB | 221 kB |
| of which JavaScript | 185 kB | 82 kB | 185 kB | 82 kB |
| Origins contacted | 3 | 1 | 3 | 1 |
| Repeat visit: server requests | 25 | 3 | 25 | 3 |
| Repeat visit: LCP | 1,264 ms | 872 ms | 592 ms | 432 ms |

`/resume`, mobile, median of 3: LCP 2,128 to 1,324 ms, blocking time 1,144 to 273 ms, bytes 319 to 141 kB, JavaScript 138 to 35 kB.

LCP ranges on the homepage do not overlap. Mobile: 4,436-4,840 ms before, 1,544-1,800 ms after. Desktop: 784-1,388 ms before, 404-680 ms after.

## Method

- **Server:** local HTTP/2 with brotli, `cleanUrls`, and the cache headers production returned that day (`max-age=0, must-revalidate`). The "after" build also gets the rules in this branch's `vercel.json`.
- **Browser:** Chrome driven by Playwright, rendering on a real GPU (Quadro M2000). New context per run; the repeat visit is a second page in the same context.
- **Mobile:** 412x823 at 1.75x, 150 ms latency, 1.6 Mbps, 4x CPU slowdown. **Desktop:** 1440x900, 40 ms, 10 Mbps, no slowdown.
- **Order:** before and after alternate within each run, so drift hits both.

**Limits.** The other audit passes shared the machine and load average was about 90-150 on 12 cores, so absolute times are inflated and blocking time is noisy. Trust the ratios, and the byte and request counts, which do not depend on load. Chrome's emulated latency applies per request and does not charge for new connections, so the cost of the old third-party font origins is understated. These are lab numbers, not field data or a Vercel deployment.

## Findings

### 1. Three.js was loaded to draw one rectangle and two discs (high, confirmed, fixed)

`src/lib/instrument.js` imported all of `three`: 455 kB raw, 115 kB gzipped, 62% of the homepage's JavaScript, on every route. The scene was a full-screen quad and two circles, all with custom shaders. No lights, textures, loaders or scene graph were in use. The module was also fetched only after hydration, and its shaders compiled synchronously on first draw.

**Change:** the same scene in direct WebGL2, 4 kB gzipped. The shader maths, matrices, blending, draw order, spring and easing are unchanged. Because it is small it ships with the layout, which removes a round trip. Shaders compile off the main thread where the driver supports it, and the etched SVG stays up until the first finished frame. A shader failure now leaves the etching up; before, it would have revealed an empty canvas.

### 2. Fonts came through a render-blocking third-party chain (high, confirmed, fixed)

`src/app.html` loaded a Google Fonts stylesheet, so text styling waited on one external origin and font files on a second.

**Change:** three font files are served from `/fonts`, with the two hero faces preloaded. They are Google's own files, unmodified, with their licences alongside. Archivo is the cut Google serves trimmed to the requested weights: 25 kB instead of 90 kB.

### 3. Photographs were oversized and loaded eagerly (high, confirmed, fixed)

A phone downloaded the 933 px portrait (144 kB) for a slot about 500 device pixels wide. Both stage photographs (354 kB together) loaded at once although they sit well below the fold.

**Change:** WebP at three widths each, quality 86; the portrait is 23 kB on a phone at 1.75x. The stage pair is lazy-loaded. The JPEGs remain as fallback, press download and share files. `/patients` and `/media` use the same renditions.

### 4. Hashed files were revalidated on every visit (high, confirmed on production, fixed)

Production sends `max-age=0, must-revalidate` for `/_app/immutable/*`, so a returning visitor re-checked every file.

**Change:** `vercel.json` marks `/_app/immutable/*` and `/fonts/*` immutable for a year. Hashed names make that safe for the first. A changed font file must get a new name.

### 5. Page CSS cost a second blocking round trip (medium, confirmed, fixed)

**Change:** SvelteKit inlines it. The homepage document grows from 8 to 14 kB gzipped. In a 3-run mobile comparison against the same build without inlining, FCP went from 1,596 to 980 ms and LCP was level.

### 6. Build time is not a bottleneck (low, measured)

Builds used 14.1-14.5 s of CPU before and 12.1-12.4 s after (two runs each). Wall time was 33-110 s depending on machine load, so it is not a useful figure here. There is no 10x available.

## Verification

- `npm run build` passes with 0 errors and 0 warnings. The repo has no tests or linter.
- **WebGL:** old and new renderers were driven with the same fake clock and state, then compared by pixel. Nine states (four roles, depth, stage, both essay stages, inner pages) at three viewport sizes: at most 0.0005% of channel values differ, by at most 8 of 255.
- **Pages:** full-page before/after screenshots of all six routes at desktop and mobile widths, in reduced motion. Page dimensions match everywhere. Remaining differences are photo re-encoding and Archivo glyph edges, whose outlines round by under 1/1000 em in Google's trimmed cut.
- **Behaviour:** context loss and restore, switching reduced motion on and off, no-WebGL fallback, client-side navigation and the stage photo toggle all work with no console errors.

Not tested: Safari, Firefox, physical phones, or the header rules on Vercel itself. Check the preview deployment's response headers before merging.

## Left alone, recommended

- **GSAP and ScrollTrigger (46 kB gzipped)** are now over half of the homepage's JavaScript. Five scroll-linked tweens use them, and a small scroll handler could replace them. The 0.45 s scrub smoothing is part of the feel, so it needs a side-by-side review.
- **`static/assets/vendor` (11 MB, 64 files)**, plus `assets/css/style.css`, `assets/js/main.js` and `hero-bg-alex-2.jpg`, are not referenced from `src`. They never reach visitors' page loads, only the upload. Removal belongs in a cleanup change, in case old URLs are linked from elsewhere.
- **Unused Threlte components** in `src/lib/components` are now the only code importing `three`. Deleting them would let `three`, `@threlte/core` and `@threlte/extras` leave `package.json`.
- **Images** still revalidate because their names are not versioned. Importing them through Vite would fix that.
- **`CLAUDE.md`** describes the previous design (loading screen, stethoscope cursor, CDN libraries) and should be updated.
