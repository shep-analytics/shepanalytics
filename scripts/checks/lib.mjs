import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const DIST = 'dist';

/** Site paths of every page: static routes in src/routes, plus whatever else was prerendered. */
export function routes() {
	const declared = readdirSync('src/routes', { recursive: true })
		.filter((f) => /(^|[\\/])\+page(@[^\\/]*)?\.svelte$/.test(f))
		.map((f) => '/' + f.split(/[\\/]/).slice(0, -1).filter((part) => !/^\(.*\)$/.test(part)).join('/'))
		.filter((route) => !route.includes('['));
	const built = (existsSync(DIST) ? readdirSync(DIST, { recursive: true }) : [])
		.map((f) => '/' + f.replaceAll('\\', '/'))
		.filter((f) => f.endsWith('.html') && !f.startsWith('/assets/'))
		.map((f) => f.replace(/\.html$/, '').replace(/^\/index$/, '/'));
	return [...new Set([...declared, ...built])].sort();
}

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

/** The dist file Vercel serves for a pathname under `cleanUrls`, or null for a 404. */
export function resolve(pathname) {
	const path = join(DIST, decodeURIComponent(pathname));
	return [path, `${path}.html`, join(path, 'index.html')].find(isFile) ?? null;
}

export function report(name, scope, problems) {
	const time = `${(performance.now() / 1000).toFixed(1)}s`;
	if (problems.length) {
		console.error(`✗ ${name}: ${problems.length} problem(s) in ${scope} (${time})`);
		for (const p of problems) console.error(`  ${p}`);
		process.exitCode = 1;
	} else {
		console.log(`✓ ${name}: ${scope} (${time})`);
	}
}
