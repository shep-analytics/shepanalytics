# shepanalytics

## Dev

1. `npm install`
2. `npm run dev`
3. `npm run check`, `npm run eval` and `npm run visual` before a PR

`CLAUDE.md` covers the structure and conventions, `DESIGN.md` the design.

## Checks

`npm test` runs everything CI runs on a pull request. After a build, each part also runs alone:

- `npm run check:source`: every component compiles without Svelte warnings (accessibility, unused CSS, undeclared names)
- `npm run check:dist`: every internal link, asset and `#fragment` in `dist/` resolves; headings, alt text, metadata and sitemap are sound
- `npm run check:browser`: pages load in headless Chrome without errors, nothing overflows from 320 to 1440px, and the menu, role controls, WebGL and page navigation work. Needs Chrome, or `CHROME_PATH`

This is a SvelteKit site. Edit routes under `src/routes/` and static files under `static/`.
