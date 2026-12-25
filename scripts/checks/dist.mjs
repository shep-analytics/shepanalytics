// Static checks on the prerendered site: every route exists, every internal link, asset and
// fragment resolves, and each page has sound document structure and metadata.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DIST, report, resolve, routes } from './lib.mjs';

const problems = [];
const expected = routes();
const origin = new URL(readFileSync('static/robots.txt', 'utf8').match(/^Sitemap:\s*(\S+)/m)[1]).origin;

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => entities[name]);

/** Start tags with attributes. Enough for our own generated markup, where values are quoted. */
function tags(html) {
	const markup = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/g, '$1');
	return [...markup.matchAll(/<([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(([, name, raw]) => ({
		name: name.toLowerCase(),
		attrs: Object.fromEntries(
			[...raw.matchAll(/([^\s=\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)].map((m) => [
				m[1].toLowerCase(),
				decode(m[2] ?? m[3] ?? m[4] ?? '')
			])
		)
	}));
}

const pages = new Map();
for (const route of expected) {
	const file = resolve(route);
	if (!file) {
		problems.push(`${route}: not in ${DIST}/ (run \`npm run build\`)`);
		continue;
	}
	const html = readFileSync(file, 'utf8');
	const all = tags(html);
	pages.set(route, { html, all, ids: all.flatMap((t) => (t.attrs.id ? [t.attrs.id] : [])) });
}

let links = 0;
function checkUrl(from, value, base) {
	let url;
	try {
		url = new URL(value, base);
	} catch {
		problems.push(`${from}: malformed URL "${value}"`);
		return;
	}
	if (url.origin !== origin) {
		const bare = (host) => host.replace(/^www\./, '');
		if (bare(url.hostname) === bare(new URL(origin).hostname)) problems.push(`${from}: "${value}" should use ${origin}`);
		return;
	}
	links++;
	const file = resolve(url.pathname);
	if (!file) {
		problems.push(`${from}: "${value}" does not exist in ${DIST}/`);
		return;
	}
	const target = pages.get(url.pathname);
	if (url.hash && target && !target.ids.includes(decodeURIComponent(url.hash.slice(1)))) {
		problems.push(`${from}: "${value}" points at a missing id`);
	}
	// cleanUrls answers these with a 308, so the link should name the final URL.
	if (file.endsWith('.html') && !target) problems.push(`${from}: "${value}" redirects; link to the clean URL`);
}

const seen = { title: new Map(), description: new Map() };
for (const [route, { html, all, ids }] of pages) {
	const fail = (message) => problems.push(`${route}: ${message}`);
	const base = origin + route;
	const only = (label, found) => {
		if (found.length !== 1) fail(`expected exactly one ${label}, found ${found.length}`);
		return found[0];
	};
	const named = (name) => all.filter((t) => t.name === name);
	const meta = (key) => only(key, all.filter((t) => t.attrs.name === key || t.attrs.property === key))?.attrs.content;

	// Document structure
	if (!named('html')[0]?.attrs.lang) fail('<html> has no lang');
	only('<h1>', named('h1'));
	only('<main>', named('main'));
	for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) fail(`duplicate id "${id}"`);
	let level = 0;
	for (const { name } of all.filter((t) => /^h[1-6]$/.test(t.name))) {
		if (+name[1] > level + 1) fail(`heading jumps from h${level} to ${name}`);
		level = +name[1];
	}
	for (const { name, attrs } of all) {
		for (const key of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for']) {
			for (const id of (attrs[key] ?? '').split(/\s+/).filter(Boolean)) {
				if (!ids.includes(id)) fail(`<${name} ${key}="${id}"> points at a missing id`);
			}
		}
	}
	for (const { attrs } of named('img')) {
		if (!('alt' in attrs)) fail(`image ${attrs.src} has no alt`);
		if (!attrs.width || !attrs.height) fail(`image ${attrs.src} has no width/height, so it shifts layout`);
	}
	for (const { attrs } of named('a')) {
		if (!attrs.href) fail('<a> without an href');
	}

	// Metadata
	const title = only('<title>', [...html.split('</head>')[0].matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1].trim()));
	const description = meta('description');
	for (const [key, value] of Object.entries({ title, description })) {
		if (!value) fail(`empty ${key}`);
		else if (seen[key].has(value)) fail(`same ${key} as ${seen[key].get(value)}`);
		else seen[key].set(value, route);
	}
	const canonical = only('canonical link', all.filter((t) => t.attrs.rel === 'canonical'))?.attrs.href;
	if (canonical !== base) fail(`canonical is ${canonical}, expected ${base}`);
	if (meta('og:url') !== base) fail('og:url does not match the canonical URL');
	for (const key of ['og:title', 'og:description', 'og:image', 'twitter:title', 'twitter:description', 'twitter:image']) {
		if (!meta(key)) fail(`empty ${key}`);
	}
	for (const { attrs } of all.filter((t) => /^(og|twitter):image$/.test(t.attrs.property ?? t.attrs.name))) {
		if (!/^https:/.test(attrs.content)) fail(`share image "${attrs.content}" must be an absolute URL`);
		checkUrl(route, attrs.content, base);
	}
	for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
		try {
			JSON.parse(json);
		} catch (e) {
			fail(`invalid JSON-LD: ${e.message}`);
		}
	}

	// Links and assets
	for (const { name, attrs } of all) {
		for (const key of ['href', 'src', 'poster']) if (key in attrs) checkUrl(route, attrs[key], base);
		if (attrs.srcset && name !== 'link') {
			for (const part of attrs.srcset.split(/,\s+/)) checkUrl(route, part.trim().split(/\s+/)[0], base);
		}
	}
	for (const [, , url] of html.matchAll(/\bimport\(\s*(["'])(.*?)\1\s*\)/g)) checkUrl(route, url, base);
}

// CSS: inlined in the pages, or in a file when it passes `inlineStyleThreshold`
function checkCss(from, css, base) {
	for (const [, , url] of css.matchAll(/url\(\s*(["']?)([^)"']+)\1\s*\)/g)) {
		if (!url.startsWith('#')) checkUrl(from, url, base);
	}
}
for (const [route, { html }] of pages) {
	for (const [, css] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) checkCss(route, css, origin + route);
}
const sheets = join(DIST, '_app/immutable/assets');
for (const file of existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.css')) : []) {
	const path = join(sheets, file);
	checkCss(file, readFileSync(path, 'utf8'), `${origin}/${relative(DIST, path)}`);
}

// The sitemap lists exactly the routes that exist.
const sitemap = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const route of expected) if (!sitemap.includes(origin + route)) problems.push(`sitemap.xml: missing ${route}`);
for (const url of sitemap) if (!expected.some((route) => origin + route === url)) problems.push(`sitemap.xml: ${url} is not a route`);

report('dist', `${pages.size} pages, ${links} internal URLs`, problems);
