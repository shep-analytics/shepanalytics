// Fast, browserless checks: docs match the repo, the site builds, and the built
// pages are internally consistent. Usage: npm run check [-- --force]
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { Report, build, flags, lookup, origin, root, routes, walk } from './lib/site.mjs';

const started = Date.now();
const options = flags({ force: 'rebuild even if nothing changed' });
const report = new Report();
const read = (path) => readFileSync(join(root, path), 'utf8');
const dist = join(root, 'dist');

// --- Docs: every path and npm script they name has to exist.
const scripts = JSON.parse(read('package.json')).scripts;
report.section('docs name real paths and scripts', ['CLAUDE.md', 'DESIGN.md', 'README.md'].flatMap((doc) => {
	const text = read(doc);
	const paths = [...text.matchAll(/`((?:src|static|scripts|docs)\/[^`\s*<>]*)`/g)].map((match) => match[1]);
	const commands = [...text.matchAll(/npm run ([\w:-]+)/g)].map((match) => match[1]);
	return [
		...paths.filter((path) => !existsSync(join(root, path))).map((path) => `${doc}: ${path} does not exist`),
		...commands.filter((name) => !scripts[name]).map((name) => `${doc}: npm run ${name} is not in package.json`)
	];
}));

// --- Design: DESIGN.md, app.css and the font request agree.
const css = read('src/app.css'), shell = read('src/app.html');
const requested = [
	...[...shell.matchAll(/family=([^:&"]+)/g)].map((match) => match[1].replaceAll('+', ' ')),
	...[...(shell + css).matchAll(/@font-face\s*{[^}]*?font-family:\s*['"]?([^'";]+)/g)].map((match) => match[1])
].filter((font) => !font.endsWith(' fallback'));
const declared = [...css.matchAll(/--(?:display|body|mono):\s*'([^']+)'/g)].map((match) => match[1]);
const design = read('DESIGN.md'), bare = (text) => text.toLowerCase().replace(/\s/g, '');
const tokens = css.match(/:root\s*{([\s\S]*?)\n}/)[1];
const display = (name) => tokens.match(new RegExp(`--display-${name}:\\s*(\\d+)`))?.[1];
report.section('design tokens and fonts agree', [
	...(design.match(/#[0-9a-f]{6}\b|rgba\([^)]*\)/gi) ?? []).filter((color) => !bare(css).includes(bare(color))).map((color) => `DESIGN.md ${color} is not in src/app.css`),
	...(tokens.match(/#[0-9a-f]{6}\b/gi) ?? []).filter((hex) => !bare(design).includes(bare(hex))).map((hex) => `src/app.css ${hex} is not in DESIGN.md`),
	...declared.filter((font) => !design.includes(font)).map((font) => `src/app.css uses ${font}, DESIGN.md does not name it`),
	...['weight', 'width'].filter((name) => !design.includes(`${name} ${display(name)}`)).map((name) => `src/app.css display ${name} ${display(name)} is not in DESIGN.md`),
	...declared.filter((font) => !requested.includes(font)).map((font) => `src/app.css uses ${font}, nothing loads it`),
	...requested.filter((font) => !declared.includes(font)).map((font) => `${font} is loaded, src/app.css does not use it`)
]);

// --- Build.
let result;
try {
	result = await build(root, { force: options.force });
	report.section('build', [], { note: result.built ? `${(result.ms / 1000).toFixed(1)}s` : 'unchanged, reused dist' });
} catch (error) {
	report.section('build', [error.message]);
	report.finish(started);
	process.exit();
}
report.section('build warnings', result.log.split('\n').filter((line) => /warn|a11y/i.test(line)), { warn: true });

// --- Built pages.
const decode = (text) => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
const pages = new Map(routes(dist).map((route) => {
	const html = readFileSync(lookup(dist, route), 'utf8');
	const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '');
	return [route, { html, markup, ids: [...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]) }];
}));

const meta = [], links = [];
const titles = new Map();
for (const [route, { html, markup, ids }] of pages) {
	const expected = origin + route;
	const tag = (pattern) => decode(html.match(pattern)?.[1] ?? '');
	const title = tag(/<title>([^<]*)<\/title>/);
	const say = (problem) => meta.push(`${route}: ${problem}`);
	if (!title) say('no <title>');
	if (titles.has(title)) say(`same <title> as ${titles.get(title)}`);
	titles.set(title, route);
	if (!tag(/<meta name="description" content="([^"]*)"/)) say('no meta description');
	const canonical = tag(/<link rel="canonical" href="([^"]*)"/), ogUrl = tag(/<meta property="og:url" content="([^"]*)"/);
	if (canonical !== expected) say(`canonical is "${canonical}", expected ${expected}`);
	if (ogUrl !== expected) say(`og:url is "${ogUrl}", expected ${expected}`);
	const headings = markup.match(/<h1\b/g)?.length ?? 0;
	if (headings !== 1) say(`${headings} <h1> elements`);
	for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) say(`duplicate id "${id}"`);
	for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
		try { JSON.parse(json); } catch (error) { say(`invalid JSON-LD: ${error.message}`); }
	}

	const targets = [...markup.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)].map((match) => match[1]);
	targets.push(...[...markup.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((match) => match[1].split(',').map((part) => part.trim().split(/\s+/)[0])));
	targets.push(...[...html.matchAll(/<meta (?:property|name)="(?:og|twitter):image" content="([^"]*)"/g)].map((match) => match[1]));
	for (const target of new Set(targets.map(decode))) {
		const url = new URL(target, expected);
		if (url.origin !== origin) continue;
		const file = lookup(dist, url.pathname);
		if (!file) links.push(`${route}: ${target} is a 404`);
		else if (url.hash && !pages.get(url.pathname)?.ids.includes(decodeURIComponent(url.hash.slice(1))))
			links.push(`${route}: ${target} has no matching id`);
	}
}
report.section('page metadata', meta, { note: `${pages.size} pages` });
report.section('internal links, anchors and assets resolve', links);

const listed = [...read('static/sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
report.section('sitemap matches the pages', [
	...[...pages.keys()].filter((route) => !listed.includes(origin + route)).map((route) => `${route} is missing from static/sitemap.xml`),
	...listed.filter((url) => !pages.has(url.replace(origin, ''))).map((url) => `static/sitemap.xml lists ${url}, which is not built`)
]);

// --- Weight nobody is using. Reported, never fatal.
const sources = walk(join(root, 'src'));
const live = new Set(sources.filter((file) => /routes\/(.*\/)?\+|app\.(html|d\.ts)$/.test(file)));
for (const file of live) {
	for (const [, spec] of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
		if (!/^(\.|\$lib\/)/.test(spec)) continue;
		const path = spec.startsWith('.') ? resolve(dirname(file), spec) : join(root, 'src/lib', spec.slice(5));
		const target = [path, path + '.js', path + '.ts', join(path, 'index.js'), join(path, 'index.ts')].find((candidate) => extname(candidate) && existsSync(candidate));
		if (target) live.add(target);
	}
}
report.section('unreferenced source files', sources.filter((file) => !live.has(file)).map((file) => relative(root, file)), { warn: true });

// Requested by name, or, like the font licences, required to ship beside the files they cover.
const wellKnown = /^(robots\.txt|sitemap\.xml|favicon\.ico|\.well-known\/.*|fonts\/OFL-.*\.txt)$/;
const statics = walk(join(root, 'static')).map((file) => relative(join(root, 'static'), file));
const shipped = walk(dist).filter((file) => /\.(html|js|css)$/.test(file) && !statics.includes(relative(dist, file))).map((file) => readFileSync(file, 'utf8')).join('\n');
const idle = new Map();
for (const file of statics.filter((file) => !wellKnown.test(file) && !shipped.includes('/' + file))) {
	const group = dirname(file).split('/').slice(0, 3).join('/');
	const entry = idle.get(group) ?? { files: 0, bytes: 0 };
	idle.set(group, { files: entry.files + 1, bytes: entry.bytes + readFileSync(join(root, 'static', file)).length });
}
report.section('unreferenced static files (deployed anyway)', [...idle].map(([group, { files, bytes }]) => `static/${group}: ${files} file(s), ${(bytes / 1024).toFixed(0)} KB`), { warn: true });

report.finish(started);
