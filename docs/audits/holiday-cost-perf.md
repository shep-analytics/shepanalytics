# Holiday audit 2/5: cost and performance

Branch `audit/holiday-cost-perf`, from `main` at 42b5a80. Measured 2026-12-24.

## Summary

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Home, first load, desktop 1x | 852 KB | 418 KB | -51% |
| Home, first load, desktop 2x | 852 KB | 441 KB | -48% |
| Home, first load, mobile 3x | 852 KB | 440 KB | -48% |
| Home, scrolled to the end, desktop 1x | 866 KB | 546 KB | -37% |
| Home, scrolled to the end, desktop 2x | 866 KB | 701 KB | -19% |
| Home, scrolled to the end, mobile 3x | 866 KB | 627 KB | -28% |
| Repeat visit, requests reaching the server | 24-25 | 1 | |
| Deployed `dist/` | 12.33 MB, 125 files | 2.70 MB, 74 files | -78% |
| JS + CSS on the home page (Brotli) | 195 KB | 196 KB | unchanged |

KB = 1,000 bytes. "First load" is everything transferred within 2.5 s of the load event, without
scrolling. The after figure includes a 14 KB `favicon.ico` request that fell outside that window in two
of the three baseline runs, so the first-load saving there is slightly understated.

## Method

- Read the config, routes, shared code, `DESIGN.md` and everything under `static/`.
- Built `main` and this branch and compared the build listings.
- Served each `dist/` from a local server with Brotli, clean URLs and the headers in `vercel.json`, and
  recorded transferred bytes in Chromium over the DevTools protocol. Google Fonts came from the network.
  Viewports: 1440x900 at 1x and 2x, 390x844 at 3x. The repeat visit reuses the browser cache.
- The baseline ran on software rendering and the final after run on the machine's GPU. This does not
  change file sizes. It does change when lazy images load: under software rendering the lazy stage photos
  were not requested during a fast scroll in the 2x and 3x runs. On the GPU they were.
- Read the live site's response headers with `curl`.
- Compared full-page screenshots of all six routes at two widths, with reduced motion so the WebGL
  background is off. Compared the live WebGL hero and stage section by eye.

Local transfer sizes approximate Vercel's. No field data or Lighthouse scores were collected.

## Findings and changes made

### 1. Nothing on the live site was cached (high severity, high confidence)

`vercel.json` set no headers, so every file, including content-hashed `/_app/immutable/*`, was served with
`cache-control: public, max-age=0, must-revalidate`. A repeat visit revalidated 24-25 files.

Change (`vercel.json`):

- `/_app/immutable/*`: one year, `immutable`. A content change always produces a new filename.
- `/assets/*` and the icons: one day, then `stale-while-revalidate` for seven.

Trade-off: `/assets` filenames are not hashed. **A photo replaced under the same name can stay stale in
returning browsers for a day, and on the first view in the week after that while it refreshes.** Use a new
filename when it must change at once. HTML is untouched, so copy changes still appear immediately.

### 2. Photos were 59% of the home page (high severity, high confidence)

Three JPEGs, 499 KB, went to every device at full size:

| Photo | Sent | Displayed at 1440 px | Displayed at 390 px |
|---|---|---:|---:|
| `headshot-clinical.jpg` | 933 px, 144 KB | 620 px | 289 px |
| `klas-hlth-2026-wide.jpg` | 1600 px, 191 KB | 672 px | 342 px |
| `klas-hlth-2026-close.jpg` | 1600 px, 163 KB | 672 px | 342 px |

The close-up is invisible until "Award Close-Up" is pressed, and both stage photos start about 2,250 px down.
`/media` also sent the 702 px `headshot.jpg` (52 KB) for a 132 px thumbnail.

Change (`+page.svelte`, `media/+page.svelte`, `patients/+page.svelte`, `app.css`):

- WebP variants at quality 90, up to the original width, chosen through `<picture>` and `sizes`.
  Quality 90 measured 42-46 dB PSNR against the resized source.
- JPEGs stay as the fallback, the press downloads and the structured-data image.
- The two stage photos on the home page load lazily. In Chrome both were requested by the time the page had
  scrolled 300 px, with the stage still over 1,000 px below the viewport.

Two layout problems turned up in the screenshot comparison and were fixed at their cause:

- Browsers do not hide `<source>`. With `picture { display: contents }` it became an extra grid item and
  made `/media` and `/patients` taller. `picture > source { display: none }` removes it.
- Resized images round to whole pixels, which moved text on `/patients` by a fraction of a pixel. The
  original ratio is now set in CSS on that photo and the `/media` thumbnail.

### 3. 10.4 MB of unused vendor files were deployed (medium severity, high confidence)

`static/assets/vendor` (64 files: Bootstrap, Boxicons, Bootstrap Icons, AOS, Typed.js, Waypoints) came from
the old template. No page, script, stylesheet or config referenced it. It never slowed a page; it cost upload
size and repository weight, and left outdated libraries publicly reachable.

Change: folder removed, and the matching stale lines in `CLAUDE.md` corrected. It is recoverable from git.
Anything outside this repository that links to those files would break; none is known.

## Checked, no change needed

- **Console output:** no `console.*` or `debugger` in `src/` or `static/assets/js`. No page logged errors.
- **Lazy loading of heavy JS:** Three.js (106 KB Brotli) and GSAP with ScrollTrigger (45 KB) are dynamic
  imports, and neither loads under reduced motion.
- **Vendor CDN scripts:** none are loaded, although `CLAUDE.md` said otherwise.
- **Render loop:** the renderer caps pixel ratio at 1.6 and disposes its resources.
- **Build:** one step, 0 errors, 0 warnings, no source maps shipped.

## Recommendations, not implemented

1. **Replace Three.js in `src/lib/instrument.js` with plain WebGL2** (largest remaining saving, up to about
   100 KB Brotli per first visit). The scene is one full-screen shader and two discs, but it is the signature
   visual and needs its own change with side-by-side review.
2. **Self-host the fonts.** The Google Fonts stylesheet blocks rendering and adds two origins; the three
   font files total 151 KB. Left alone because Google serves different Archivo and Plex Mono files to Chrome
   than to Safari and Firefox, so one self-hosted set could subtly change type in some browsers.
3. **Remove unused source and dependencies.** The nine files in `src/lib/components` (1,732 lines) are
   imported by no route. They are the only users of `@threlte/core`; `@threlte/extras` has no users. They do
   not reach the bundle, so the gain is install time and clarity. This needs a lockfile change, which was out
   of bounds here.
4. **Delete the remaining template files** if they have no other use: `static/assets/css/style.css`,
   `static/assets/js/main.js`, `static/assets/img/hero-bg-alex-2.jpg` (216 KB) and
   `static/assets/img/favicon.svg` (a duplicate). Kept because the first two carry site-specific edits and
   the third is a personal photo.
5. **Shrink `favicon.ico`** (14 KB, four sizes) and drop its duplicate `<link>` in `src/app.html`.

## Verification

- `npm run build`: exit 0, no warnings.
- Reduced-motion screenshots, six routes at 1440 px and 390 px: see the table below.
- Live WebGL hero and stage, desktop and mobile: no visible difference.
- Client-side navigation from `/contact` to `/patients`, `/media` and `/` requested only WebP files, never
  the JPEG as well. "Award Close-Up" showed the loaded close-up.
- Not verified: Safari and Firefox, and the headers on Vercel itself. After a preview deploy, check with
  `curl -I <preview>/_app/immutable/<file>`.
- An independent read-only review of the diff (Claude Opus agent) found no blocking problems.

Share of pixels differing from the baseline, reduced motion, same page height everywhere:

| Route | Desktop, slight (>8/255) | Desktop, clear (>24/255) | Mobile, slight | Mobile, clear |
|---|---:|---:|---:|---:|
| `/` | 0.133% | 0.016% | 0.153% | 0.019% |
| `/media` | 0.269% | 0.016% | 0.269% | under 0.1% |
| `/patients` | 0.065% | 0.012% | 0.123% | 0.019% |
| `/resume`, `/blog`, `/contact` | 0 | 0 | 0 | 0 |

The remaining differences are photo re-encoding and resizing. Two capture artefacts, on an overloaded
software renderer:

- One set of `/blog` captures differed between two runs of the same build.
- The `/media` press photo was blank in a few mobile captures of the new build (1 of 10 in the controlled
  repeat, 0 of 9 for the baseline). The browser reported the image as loaded, and a second capture 300 ms later
  always showed it. The image already had `decoding="async"`, which allows a late paint. A normal scroll to
  the photo showed it 7 times out of 7 in both builds.
