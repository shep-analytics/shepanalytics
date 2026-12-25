# Test and CI audit (holiday pass 4/5)

Branch `audit/holiday-test-ci`, from `42b5a80`. December 24, 2026.

The repo had no tests, no checks and no CI. It now has one command, `npm test`, that takes about 11 seconds locally, and a workflow that runs the same steps on every pull request in 21 to 29 seconds. No dependencies were added, and nothing under `src/`, `static/` or the build config changed, so the site itself is untouched.

## Baseline

| | Before | After |
|---|---|---|
| Tests | none (no test files, no test script) | 3 check scripts, 506 lines with helpers |
| CI | no `.github/` directory | 1 workflow, 1 job |
| What gated a deploy | whether `vite build` exits 0 | the same, plus a CI result on PRs (not yet required, see R1) |
| `npm run build`, idle machine | 5.0 to 5.4s, 0 errors, 0 warnings | unchanged |
| `npm test`, idle machine | n/a | 10.7s including the build |
| CI job | n/a | 21 to 29s |

There were no junk or flaky tests to purge.

My first timings are not usable as a baseline: the sibling audit passes had pushed the 12-core machine to a load average of 85 to 145, and the same build took 31 to 43s. The numbers above were taken later, at a load of about 2 to 6.

## What the checks do

**`check:source`** compiles all 16 components, including the 8 that no route imports, and fails on any Svelte compiler warning: accessibility, unused CSS, undeclared names. `vite build` prints those warnings but still exits 0.

**`check:dist`** reads the prerendered HTML. It covers 6 pages and 264 internal URLs in about 0.1s:

- every internal link, asset, preload, dynamic import and `#fragment` resolves, using Vercel's `cleanUrls` rules and exact letter case
- one `<h1>`, one `<main>`, no skipped heading levels, no duplicate ids, ARIA references that exist, `alt` and dimensions on every image
- unique title and description, correct canonical and `og:url`, absolute share images that exist, JSON-LD that parses
- the sitemap lists exactly the pages that exist

**`check:browser`** serves `dist/` on a free local port and drives headless Chrome (about 3s idle):

- all 6 pages at 320, 390, 859, 860 and 1440px: they hydrate, log no errors, and no text or image crosses the viewport edge (859/860 is the nav breakpoint)
- mobile menu: opens, closes on Escape, navigates and closes
- home controls: role dial, pause, photo switch, using real mouse clicks, so a covered button fails
- full motion: the WebGL instrument goes live, the scroll choreography loads, and client-side navigation tears both down cleanly

## Do they catch anything?

I injected 26 defects into scratch copies, one at a time, and required each check to fail with the right message. All 26 were caught.

| Check | Injected defects |
|---|---|
| source (2) | missing alt, undeclared variable |
| dist (17) | broken link, wrong-case asset, lost fragment, second h1, duplicate id, wrong canonical, invalid JSON-LD, missing page, page missing from sitemap, link to `.html`, missing JS chunk, empty, missing and relative share image, link to the wrong host, unbuilt layout-reset route, unlisted prerendered page |
| browser (7) | page too wide on mobile, unwrapped text, overlay covering controls, GLSL error, missing lazy chunk, uncaught exception, dead menu button |

Most were run before the last review fixes. The four added for that review, plus the dead menu button, were run on the final code.

## Stability

- Final code: 10 of 10 local browser runs passed, plus both CI attempts. Across all versions pushed, 9 of 9 CI attempts passed.
- Early drafts of the browser check were flaky. Each cause was removed, with no retries added:
  - Resizing one tab across widths sometimes measured the previous width's gutter. Each width now has its own tab and loads each page fresh.
  - Software WebGL drew 1.6 frames per second at desktop size under load, so waiting on an animation timed out. Control checks now run under reduced motion; the WebGL flow runs alone in a small window.
  - Killing Chrome left child processes writing to its profile, which crashed cleanup. It now closes through its own protocol.
- Speed: compositing on the CPU and using plain windows instead of isolated profiles took the CI job from 24-42s (5 runs) to 21-29s (4 runs).

## Findings

| # | Finding | Severity | Confidence |
|---|---|---|---|
| F1 | No automated gate. `main` is unprotected and a push to it deploys the live site. | High | Confirmed through the GitHub API (404, "Branch not protected") |
| F2 | The branded 404 page never appears for a mistyped or dead URL. `src/routes/+error.svelte` exists, but the build emits no `404.html`, so visitors get Vercel's plain "The page could not be found". | Medium | Confirmed on the live site |
| F3 | `npm audit` lists 15 vulnerable packages: 1 critical (vite), 6 high, 7 moderate, 1 low. | Low for visitors, since the site ships as static files; medium for the machine that builds it | The count is confirmed; I did not assess each advisory |
| F4 | `static/assets/vendor` (11 MB), `static/assets/js/main.js` and `static/assets/css/style.css` are deployed, but no page loads them. The whole `dist/` is 13 MB. | Low | Confirmed: no references in `src/` |
| F5 | 8 components in `src/lib/components` are imported by no route, and Threlte is used only by them. | Low | Confirmed by searching imports |
| F6 | `CLAUDE.md` describes the old site: a loading screen, stethoscope cursor, `inner-page`, `contact.php`. None of it is on the live site. | Low | Confirmed |

The checks found no broken links, accessibility warnings, overflow or runtime errors in the current site.

## Recommendations, not implemented

- **R1. Require the `check` job on `main`** (GitHub branch protection). Until then CI reports but cannot stop a deploy, and a direct push to `main` goes live whatever CI says. This is a repo setting and a workflow change, so it is your call.
- **R2. Serve the branded 404** by setting `fallback: '404.html'` in the static adapter. It changes live behavior, so it needs its own check on a preview deploy.
- **R3. Update build dependencies** in a separate PR. `npm audit fix` covers part of the list; clearing the Svelte advisories needs Svelte 5, a breaking upgrade.
- **R4. Remove the dead files** in F4 and F5. Left alone here because another pass may own them.
- **R5. Self-host the fonts.** The browser check blocks outside requests, so CI measures overflow in fallback fonts. I ran it once locally with the real Google Fonts and it passed at every width, but CI cannot catch overflow that appears only in Archivo or IBM Plex.

## Left out on purpose

- **`svelte-check`**: installed outside the repo, it found 0 errors and 0 warnings in 4.4s. The site is plain JavaScript, so it adds little over the 1.5s compile, and it would add two dependencies.
- **Playwright and axe**: Chrome is already on GitHub's runner, and a 120-line driver covers what these checks need. Contrast is therefore not tested.
- **External links**: outside sites fail for reasons unrelated to a PR.
- **Screenshot comparison**: fonts and WebGL render differently between machines, so it would be noisy.

## Workflow

`.github/workflows/ci.yml` runs on pull requests and on pushes to `main`; the latter seeds the npm cache for new PRs. It has read-only permissions, actions pinned to commit SHAs, a 5-minute limit, and cancels superseded runs. It is one job because install and build take under 10 seconds, so splitting would mostly add setup time.

It uses Node 22, while this machine has Node 20. I could not see which version the Vercel project uses; they should match.

## How this was verified

- A clean clone on Node 22 passed `npm ci` and `npm test`, before the final review fixes; CI has since passed the final code on Node 22.
- Desktop (1440px) and mobile (390px) screenshots of all 6 pages were checked by eye.
- One independent review (Claude Opus) found nothing serious and 8 smaller points. Seven were fixed; the eighth is R5.
