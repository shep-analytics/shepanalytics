// Shared by every script here: where things live, a build that only runs when
// something changed, and a static server that resolves URLs the way Vercel does.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));
export const out = join(root, '.eval');
export const origin = 'https://www.alexsheppert.com';

// Turn signals into a normal exit, so the 'exit' handlers that stop Chrome and vite run.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => process.exit(130));

export function walk(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		return entry.isDirectory() ? walk(path) : [path];
	});
}

// Identifies everything a build depends on. Any edit, even one that keeps the old
// timestamp, changes a file's ctime.
function fingerprint(dir) {
	const inputs = ['src', 'static', 'svelte.config.js', 'vite.config.js', 'package.json', 'package-lock.json', 'node_modules/.package-lock.json'];
	const files = inputs.map((name) => join(dir, name)).filter(existsSync).flatMap((path) => (statSync(path).isDirectory() ? walk(path) : [path]));
	const hash = createHash('sha1');
	for (const file of files.sort()) {
		const { size, mtimeMs, ctimeMs } = statSync(file);
		hash.update(`${file}|${size}|${mtimeMs}|${ctimeMs}\n`);
	}
	return hash.digest('hex');
}

// Builds `dir` and returns { built, ms, log }. The stamp holds the inputs as they were
// before the build and exists only if it succeeded, so neither a failed build nor an
// edit made while one was running is ever mistaken for fresh.
export async function build(dir = root, { force = false } = {}) {
	const stamp = join(dir, '.svelte-kit', 'eval-build.json');
	const started = Date.now(), inputs = fingerprint(dir);
	if (!force && existsSync(stamp) && existsSync(join(dir, 'dist', 'index.html'))) {
		const last = JSON.parse(readFileSync(stamp, 'utf8'));
		if (last.inputs === inputs) return { built: false, ms: Date.now() - started, log: last.log };
	}
	rmSync(stamp, { force: true });

	const vite = join(dir, 'node_modules', 'vite', 'bin', 'vite.js');
	if (!existsSync(vite)) throw new Error('node_modules is missing: run npm install, or symlink it from the main checkout');
	const { error, log } = await new Promise((done) => {
		const child = execFile(process.execPath, [vite, 'build'], { cwd: dir, maxBuffer: 1 << 26 }, (error, stdout, stderr) => done({ error, log: stdout + stderr }));
		process.once('exit', () => child.kill());
	});
	if (error) throw new Error(`vite build failed in ${dir}\n${log.trim().split('\n').slice(-40).join('\n')}`);
	mkdirSync(join(dir, '.svelte-kit'), { recursive: true });
	writeFileSync(stamp, JSON.stringify({ inputs, log }));
	return { built: true, ms: Date.now() - started, log };
}

// '/', '/resume', ... for every page the build prerendered. HTML copied verbatim
// from static/ (a vendor's demo page, say) is an asset, and 404.html has no URL of its own.
export function routes(dist = join(root, 'dist')) {
	return walk(dist)
		.filter((file) => file.endsWith('.html') && !existsSync(join(dist, '..', 'static', file.slice(dist.length + 1))))
		.map((file) => '/' + file.slice(dist.length + 1, -5).split(sep).join('/'))
		.map((route) => (route === '/index' ? '/' : route))
		.filter((route) => route !== '/404')
		.sort();
}

// The file a URL path serves under `cleanUrls: true`, or null for a 404.
export function lookup(dist, pathname) {
	const path = resolve(dist, '.' + decodeURIComponent(pathname));
	if (path !== resolve(dist) && !path.startsWith(resolve(dist) + sep)) return null;
	for (const file of [path, path + '.html', join(path, 'index.html')]) {
		if (existsSync(file) && statSync(file).isFile()) return file;
	}
	return null;
}

const types = {
	'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
	'.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
	'.xml': 'application/xml', '.txt': 'text/plain', '.woff2': 'font/woff2'
};

// Port 0: the OS picks a free one, so parallel sessions never collide.
export async function serve(dist) {
	const server = createServer((request, response) => {
		const file = lookup(dist, new URL(request.url, 'http://localhost').pathname);
		if (!file) return response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
		response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
		createReadStream(file).pipe(response);
	});
	await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done));
	return {
		url: `http://127.0.0.1:${server.address().port}`,
		close: () => { server.closeAllConnections(); server.close(); }
	};
}

export async function pool(items, size, work) {
	const queue = [...items.entries()], results = [];
	await Promise.all(Array.from({ length: size }, async () => {
		for (let next; (next = queue.shift()); ) results[next[0]] = await work(next[1]);
	}));
	return results;
}

// --name value, --name=value or a bare --name (true). Unknown flags are an error, not a silent no-op.
export function flags(known) {
	const values = {}, args = process.argv.slice(2);
	while (args.length) {
		const [name, inline] = args.shift().split(/=(.*)/s);
		const key = name.replace(/^--/, '');
		if (!name.startsWith('--') || !(key in known)) {
			console.error(`Unknown argument ${name}. Options:\n${Object.entries(known).map(([k, v]) => `  --${k}  ${v}`).join('\n')}`);
			process.exit(2);
		}
		values[key] = inline ?? (args.length && !args[0].startsWith('--') ? args.shift() : true);
	}
	return values;
}

export function pickRoutes(flag, dist) {
	const all = routes(dist);
	if (!flag) return all;
	const wanted = String(flag).split(',').map((route) => '/' + route.replace(/^\//, ''));
	const missing = wanted.filter((route) => !all.includes(route));
	if (missing.length) throw new Error(`No such route: ${missing.join(', ')}. Built routes: ${all.join(', ')}`);
	return wanted;
}

export class Report {
	failures = 0;
	warnings = 0;
	section(name, problems, { warn = false, note = '' } = {}) {
		const mark = problems.length ? (warn ? 'WARN' : 'FAIL') : 'ok';
		console.log(`${mark.padEnd(5)}${name}${note && ` (${note})`}`);
		for (const problem of problems.slice(0, 25)) console.log(`       ${problem}`);
		if (problems.length > 25) console.log(`       ... and ${problems.length - 25} more`);
		if (warn) this.warnings += problems.length;
		else this.failures += problems.length;
	}
	finish(started) {
		const seconds = ((Date.now() - started) / 1000).toFixed(1);
		console.log(`\n${this.failures ? 'FAILED' : 'PASSED'}: ${this.failures} failure(s), ${this.warnings} warning(s) in ${seconds}s`);
		process.exitCode = this.failures ? 1 : 0;
	}
}
