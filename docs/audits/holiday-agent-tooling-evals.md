# Holiday audit 5/5: agent tooling and evals

Branch `audit/holiday-agent-tooling-evals`, from `main` at 42b5a80. December 24, 2026.

## Summary

- The repo had no checks at all, and a `CLAUDE.md` describing a site that no longer exists. Every session had to
  rediscover the structure and improvise its own browser testing.
- It now has three commands that need no new dependencies: `check` (seconds), `eval` (real Chrome) and `visual`
  (pixel diff against any commit). Each was proven by planting faults, not only by passing.
- `eval` found one real bug, now fixed: four essay links had no accessible name in Chrome.
- Nothing a visitor sees changed: all 12 page screenshots match `main`.

## Method

1. Read the live source, config, `CLAUDE.md`, `DESIGN.md` and the build output, and requested four live URLs.
2. Mined this machine's Claude Code session history, read-only. This repo had none from before today, so the figures
   are general patterns: 949 transcripts, 16,533 shell calls, sibling audit sessions excluded. Only totals are given
   here because this repository is public.
3. Built the tooling, ran it against the site, and chased every inconsistent result to its cause.
4. Planted faults in scratch copies to confirm each check fails when it should.
5. Had a second model review the scripts independently, and ran them on two of the other audit branches.

All timings come from a shared 12-core machine at load 75 to 170. Expect better on an idle one.

## Findings

| # | Finding | Severity | Confidence | Status |
|---|---|---|---|---|
| 1 | `CLAUDE.md` described the previous site | High | High | Fixed |
| 2 | No check, test or eval of any kind | High | High | Fixed |
| 3 | Essay links have no accessible name | Medium | High | Fixed |
| 4 | Unknown URLs show a bare text 404, never the designed page | Medium | High | Recommended |
| 5 | About 10.4 MB of unused vendor files is deployed, including a demo page | Medium | High | Recommended |
| 6 | Nine components and two packages are unused | Low | High | Recommended |
| 7 | `.gitignore` missed a symlinked `node_modules` | Low | High | Fixed |
| 8 | README and template leftovers | Low | High | Partly fixed |

### 1. `CLAUDE.md` described the previous site

Last edited July 10, 2026, before the redesign. It presented as current:

- a neural-network loading screen and a stethoscope cursor, which no route imports;
- Bootstrap, AOS, Swiper, Typed.js and others loaded from a CDN in `src/app.html`, which loads none of them;
- `src/routes/inner-page/`, `src/routes/portfolio-details/` and `static/forms/contact.php`, which do not exist;
- `static/assets/css/style.css` as the primary stylesheet, which no page links to.

It never mentioned `DESIGN.md`, `src/app.css`, `src/lib/instrument.js` or `src/lib/optics.js`, which are the site. More
than half of it was a model roster and delegation strategy. That duplicated, and by precedence overrode, the global
rules, which say not to copy the strategy into a repo file. Its model names were also out of date.

**Change:** rewritten from 1,330 words to about 510, covering commands, structure and conventions. `check` now fails if
the docs name a path or npm script that does not exist, so this kind of drift is caught.

### 2. No checks

`package.json` had `dev`, `build` and `preview`. What the history shows about working without a repo-level check:

| Pattern | Count | Wall time |
|---|---|---|
| Shell calls containing a fixed `sleep` | 1,163, median 63 s | 40.3 h |
| Shell calls that hit the tool time limit | 112 | 8.7 h |
| Improvised browser screenshot commands | 196 | not isolated |
| Port already in use | 1 | negligible |

Wall time includes legitimate waiting and overlaps between parallel sessions, so read it as where time goes, not as
hours recoverable. The lesson applied here: a check should start its own server, wait for real signals and exit.

**Change:** see "What was added".

### 3. Essay links have no accessible name

Three links on the home page and one on `/blog` wrapped their content in `<article>`. Chrome's accessibility tree
gives such a link an empty name, so assistive technology that relies on it has no title to announce. A minimal page
reproduced it: the same link with a `<div>` is named correctly.

**Change:** `<article>` became `<div>` in those four places. No CSS targeted the element, and `visual` confirms the
pages look the same.

### 4. The designed 404 page never appears (recommended)

`https://www.alexsheppert.com/nope-404-test` returns Vercel's 79-byte plain-text error. `src/routes/+error.svelte` is only
reachable by client-side navigation, because the static build writes no `404.html`. Setting `fallback: '404.html'` in
`svelte.config.js` should fix it. It changes live behavior, so it needs a look on a preview deployment first.

### 5 and 6. Unused files (recommended)

`check` lists these on every run as warnings:

- `static/assets/vendor`: 10.4 MB in 64 files, referenced by nothing, out of a 13 MB build. It includes the icon library's
  demo page, publicly served at `/assets/vendor/bootstrap-icons/index`.
- `static/assets/css/style.css`, `static/assets/js/main.js` and two images: about 260 KB.
- All nine files in `src/lib/components/`. They are the only users of `@threlte/core`; nothing uses `@threlte/extras`.

Visitors never download these, so the cost is upload size and confusion. Deletion is left to the cleanup and
performance passes to avoid conflicting branches.

### 7 and 8. Small things

- `.gitignore` had `node_modules/`, which matches a directory but not a symlink. In a worktree, `git add -A` would have
  committed a link to a path on one machine. It is now `node_modules`.
- `README.md` now points to the checks and docs. `Readme.txt` and `changelog.txt` belong to the old purchased template;
  they are left for the cleanup pass.

## What was added

| Command | Covers |
|---|---|
| `npm run check` | Docs name real paths and scripts; design tokens and fonts agree across `DESIGN.md`, `app.css` and `app.html`; build and its warnings; titles, descriptions, canonicals, `og:url`, one `h1`, JSON-LD, duplicate ids; internal links, anchors and assets; sitemap; unused files |
| `npm run eval` | All 6 pages in Chrome. At 8 widths from 320 to 1920 px: text off screen, sideways scroll, overlapping controls, cut-off labels, missing images. Fonts actually drawn, not just requested. Accessible names, heading order, ARIA references. Contrast measured on the pixels behind each text run. Mobile menu, WebGL lens, role dial, client navigation. Any console error or failed request |
| `npm run visual` | Every page at 1440 and 390 px against `origin/main` or any commit |

Design choices:

- **No new dependency.** Playwright is not installed here and the shared `node_modules` is off limits, so
  `scripts/lib/browser.mjs` drives an installed Chrome directly over a pipe.
- **No baseline images in git.** `visual` builds the comparison commit and renders both sides with the same browser, so
  baselines cannot go stale or differ between machines. That build is cached by commit.
- **Builds only when needed.** An unchanged tree reuses `dist`.

### Making the screenshots trustworthy

Early versions reported differences between identical code. Raising a tolerance would have hidden real changes, so
each cause was removed:

| Symptom | Cause | Fix |
|---|---|---|
| Hung frames | Parallel tabs share a window and Chrome pauses hidden ones | A window per page |
| Pages laid out at minimum sizes | Chrome's full-page capture briefly sets the viewport to 1x1, collapsing `vw` and `svh` | Stitch normal viewport captures |
| A paragraph reflowed mid-capture | `document.fonts.ready` resolves early if no layout has asked for a font yet | Force layout and recheck until stable |
| Resume tab highlight varied | The page's scroll observer reported after the capture | Wait on a later observer of our own |

One effect is Chrome's own: the same build can differ from itself by up to 416 faint pixels around the portrait. The
threshold sits just above that measured noise, and any strongly changed pixel still fails.

## Before and after

| | Before | After |
|---|---|---|
| Automated checks | 0 | 12 that can fail a run, plus the pixel diff |
| Confirming an unchanged tree still passes | A full build, 38 s | 0.4 s |
| `eval`, all pages | Not possible | 35 to 71 s under load |
| `visual`, all pages | Not possible | 27 to 86 s under load |
| `CLAUDE.md` | 1,330 words, 3 nonexistent paths | about 510 words, 0 |
| Links without an accessible name | 4 | 0 |
| New dependencies | | 0 |

## Verification

- **Build:** 0 errors, 0 warnings.
- **`check`:** passes, with 18 warnings, all of them the unused files in findings 5 and 6.
- **`eval`:** passes on all 6 pages. The lowest contrast found is 6.22 to 1, against a requirement of 4.5.
- **`visual`:** no changed pages in any of the 12 screenshots. Once the capture fixes were in, five runs in a row on the
  same code were clean. Later runs listed at most 17 faint pixels
  on the home page, inside Chrome's own variation.
- **Planted faults, all caught:** a missing path, script, token, font, font weight, sitemap entry and social image; a
  duplicate id; text off screen, overlapping, invisible or low contrast; colliding navigation; a broken image; a
  skipped heading; an unnamed link; a dead Escape key; a broken shader; a blank lens; and one color token shifted by
  three steps out of 255. The build itself already rejects dead internal links.
- **Interruption:** stopping `eval` mid-run left no Chrome process and no temporary files.
- **Independent review:** a second model (Claude Opus) read the scripts and raised 15 points: 2 serious,
  none critical. All were addressed, 14 in code. The other, two runs in one worktree sharing a build folder, is a documented limit.
- **Sibling branches:** `check` passes on copies of the slop-cleanup (#3) and 10x-speedup (#4) branches. `eval` reports the
  unnamed links there, because both still have the bug. It also exposed a timing flaw in one of these checks, since
  fixed and passed 12 times out of 12.

## Left alone, and limits

- **This overlaps the testing pass (#1),** which adds its own source, build and browser checks plus a CI workflow. The two
  do not collide by name, but the site should not keep two Chrome drivers. Suggestion: keep that workflow and have it
  run `check` and `eval` from here, or port the checks it lacks. That choice is best made once, at merge.
- **WebGL is checked for starting without errors, not for appearance.** `visual` runs with reduced motion, because an
  animated background never renders the same way twice. Shader changes still need a person to look.
- **Only Chrome is covered.** Safari and Firefox are not.
- **Google Fonts is a live dependency** of `eval` and `visual`. Offline, they fail and name the request.
- **Merge conflicts to expect:** `CLAUDE.md` with #2 and #3, `package.json` with #1 and #3, and possibly the two edited pages.
  If #4 merges, drop the Google Fonts remark from `CLAUDE.md`; `check` already accepts self-hosted fonts.
