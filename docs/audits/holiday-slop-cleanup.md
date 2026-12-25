# Slop audit: dead code, template leftovers, stale docs

Holiday improvement pass 1 of 5. Branch `audit/holiday-slop-cleanup`, base `42b5a80` (Clinical Aperture r4.1), 2026-12-24.

## Result

About 90% of what the site deployed was unreachable. The live source itself is in good shape: the dead weight
was the 2021 Bootstrap template and the pre-redesign loading scene, neither of which any page loads.

| | Before | After |
|---|---:|---:|
| Deployed files (`dist/`) | 125 | 57 |
| Deployed bytes | 12,328,032 | 1,611,824 (-87%) |
| Tracked files | 114 | 35 (36 with this report) |
| Tracked bytes | 11,616,678 | 849,788 (-93%), excluding this report |
| Lines in `src/` | 5,808 | 4,006 (-31%) |
| Packages in the lockfile | 110 | 101 |
| Shipped JS | 726,145 | 725,347 |
| Shipped CSS (client) | 46,632 | 45,665 |

**This is not a page-speed win.** Nothing removed was being downloaded by visitors, so JS and CSS barely move.
The gain is a smaller deploy and clone, less to read, and no old third-party code served from the domain.

## Method

1. Read every file in `src/` that a route reaches, plus config and docs.
2. Traced imports from `src/routes/**`, `src/app.html` and `src/app.css`; searched source and built output for
   each static file.
3. Loaded all six routes in Chromium and tested all 357 CSS selectors with interactive pseudo-classes stripped.
   20 matched nothing. Most are states a static load cannot show (menu open, WebGL live, 404 page); the genuinely
   dead ones are finding 4.
4. Built before and after, then compared them (see Verification).
5. Had a separate Claude Opus agent try to refute the "no behaviour change" claim from the diff.

There are no tests or linters in the repo, so there were no meaningless tests to find.

## Changed

| # | Finding | Evidence | Severity | Confidence |
|---|---|---|---|---|
| 1 | **iPortfolio template still deployed.** Bootstrap, Boxicons, Bootstrap Icons, AOS, Typed.js, Waypoints, the old `style.css` and `main.js`. | `static/assets/vendor` (64 files, 10,443,408 bytes), `assets/css/style.css` (48,256), `assets/js/main.js` (3,549). No reference in `src/` or in built HTML, JS or CSS. | High | High |
| 2 | **Orphaned component tree.** Nine files, 1,732 lines: loading scene, neural network, stethoscope cursor. | They import only each other. No route imports any of them. | High | High |
| 3 | **Dependencies used only by #2.** `@threlte/core`, `@threlte/extras`. | The lockfile loses nine packages. No other version changes; the rest of its diff is recalculated `dev` flags. | Medium | High |
| 4 | **Unused photo-reveal feature.** `revealPrint`, the `onEnter` callback map, every `.rv-print` rule, `[id].anchor`. | No callers and no markup. | Medium | High |
| 5 | **Unreachable branches.** The reduced-motion check inside `instrument.js`; missing-`IntersectionObserver` fallbacks in `reveal.js` and the resume page. | The layout never mounts the renderer under reduced motion and tears it down on change, before the next frame. The home page already uses `IntersectionObserver` unguarded. | Low | High |
| 6 | **No-op markup and CSS.** Empty unstyled `.recognition__rule` span; `use:reveal` on `.thesis`, which has no reveal style (GSAP animates it); `.responds` and `.hours`; ten `font-family: var(--body)` lines repeating the inherited font; a duplicate selector; an obsolete iOS scrolling property; a split `.bar__name` rule. | Computed styles unchanged. | Low | High |
| 7 | **Duplicate or unused head and image files.** `assets/img/favicon.svg` (identical to `/favicon.svg`), the `shortcut icon` link (same file as the line above it), IBM Plex Mono 500 (every mono rule is weight 400), `hero-bg-alex-2.jpg` (used only by the old `style.css`). | `cmp`, search, computed font weights. | Low | High |
| 8 | **`CLAUDE.md` described a site that no longer exists**: Bootstrap, Threlte, a loading screen, `inner-page/`, `portfolio-details/`, a PHP contact form. | Compared with the tree. Rewrote the project half only. | High for agents | High |
| 9 | **Smaller stale docs.** `DESIGN.md` mentioned corner marks, chapter numbers and a bare WebGL fallback; a resume comment said "ultramarine"; `Readme.txt` and `changelog.txt` belonged to the template. | Compared with the code. | Low | High |

### Before merging

- **`hero-bg-alex-2.jpg` is a real portrait**, not template art. To keep it:
  `git checkout 42b5a80 -- static/assets/img/hero-bg-alex-2.jpg`
- **Old URLs under `/assets/vendor`, `/assets/css` and `/assets/js` will return 404**, as will that photo.
  Nothing on this site links to them; links from other sites were not checked.
- Everything removed stays in git history. The old components are also on the `redesign-*` branches.

## Left alone, with recommendations

1. **The agent policy half of `CLAUDE.md`.** Its model table names older models and conflicts with the global
   instructions, which say not to copy that strategy into repos. It is a working-rules decision, so it is yours.
   Suggest deleting from "Orchestration" to the end.
2. **Repeated meta tags.** Each route writes its title and description three times (standard, `og:`, `twitter:`).
   One small component would remove the repetition, but it changes `<head>` output, which the SEO work may also touch.
3. **Class names with no CSS** (`about`, `honors`, `honor-list`, `recognition__lead`, `writing__side`, `essay__dek`,
   `bar__toggle-label`). Harmless labels; removing them is churn.
4. **`.philo-note` nearly duplicates `.chapter-note`.** They differ on mobile, so merging would change line wrapping.
5. **Old remote branches** (`redesign-v3-*` to `v6-*`, `visual-refresh*`, `site-updates-nov-2026`). Out of scope to delete.
6. **`three` is the largest script** (455 KB before compression). It is used, so it is a performance question.

## Verification

Before and after builds were served locally and compared in headless Chromium.

- **Build:** `npm run build` exits 0 with no errors or Svelte warnings. A clean `npm ci` and build from the new
  lockfile also passed in a separate folder (run before the review follow-ups, which touched no dependencies).
- **Looks:** six routes at 1440, 1000, 800 and 390 px. Final result: zero computed-style differences and zero
  differing pixels in all 24 screen views, and zero style differences in 12 print views (1440 and 390 px).
  Computed styles covered every element and its `::before`/`::after`, except the background contour paths.
- **Recaptures:** the first full pass flagged six views. Two were print captures taken before print mode applied,
  which also happened when comparing the old build with itself. The other four matched once the capture
  waited for hydration and fonts. All print views were then rerun with print mode confirmed active.
- **Behaviour, same on both builds:** WebGL starts, role buttons, pause, photo toggle, renderer stops and restarts with
  the reduced-motion setting, resume print button and jump bar, mobile menu open and Escape. No console errors or 404s.
- **Reveals:** all 43 fire when scrolled to (44 before; the difference is the removed empty span). The open mobile
  menu matches across every computed property.
- **Links:** every local `href` and `src` in the built HTML resolves.
- **Independent review:** no serious defects. Its valid minor findings were fixed (duplicate favicon, thesis reveal,
  unused font weight, inaccurate reveal description).

**Not covered:** the animated WebGL frame cannot be compared pixel for pixel, so it was checked by behaviour and by
reading the two-line shader-loop change. Pixel comparison ran in reduced motion. Hover styles were reviewed in the
diff, not captured. Safari and Firefox were not tested. The 404 page was not rendered; its source is unchanged.
