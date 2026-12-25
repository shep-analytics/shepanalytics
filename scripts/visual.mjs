// Pixel diff of every page against another commit, both rendered here and now by
// the same Chrome, so no baseline images live in git and none can go stale.
// Usage: npm run visual [-- --base origin/main --routes /resume --allow 0.1]
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { launch } from './lib/browser.mjs';
import { Report, build, flags, out, pickRoutes, pool, root, routes, serve } from './lib/site.mjs';

const sizes = { desktop: [1440, 900], mobile: [390, 844] };

// Chrome does not antialias the clipped portrait identically on every load: the same build
// differs from itself by up to 416 px (0.006%), none by more than 27/255. So any pixel that
// moves by more than `strong` is a change, and fainter ones are once they pass `noise` percent.
const faint = 2, strong = 48, noise = 0.01;

// Runs in the page.
async function compare(before, after, faint, strong) {
	const width = Math.max(before.width, after.width), height = Math.max(before.height, after.height);
	const shots = [await stitch(before), await stitch(after)];
	const [p, q] = shots.map((shot) => shot.getImageData(0, 0, width, height).data);
	const encode = async (context) => {
		const bytes = new Uint8Array(await (await context.canvas.convertToBlob()).arrayBuffer());
		let text = '';
		for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
		return btoa(text);
	};
	const image = new ImageData(width, height);
	let changed = 0, hard = 0, top = -1, bottom = -1;
	for (let i = 0; i < p.length; i += 4) {
		const delta = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]), Math.abs(p[i + 3] - q[i + 3]));
		const moved = delta > faint;
		if (delta > strong) hard++;
		if (moved) {
			changed++;
			bottom = Math.floor(i / 4 / width);
			if (top < 0) top = bottom;
		}
		image.data[i] = moved ? 255 : q[i] / 3;
		image.data[i + 1] = moved ? 0 : q[i + 1] / 3;
		image.data[i + 2] = moved ? 90 : q[i + 2] / 3;
		image.data[i + 3] = 255;
	}
	const diff = new OffscreenCanvas(width, height).getContext('2d');
	diff.putImageData(image, 0, 0);
	return {
		percent: (100 * changed) / (width * height), changed, hard, top, bottom, heights: [before.height, after.height],
		images: { before: await encode(shots[0]), after: await encode(shots[1]), ...(changed && { diff: await encode(diff) }) }
	};
}

const started = Date.now();
const options = flags({
	base: 'commit to compare with (default origin/main)',
	routes: 'comma-separated subset, e.g. /resume,/blog',
	allow: 'percent of pixels allowed to change (default: rendering noise only)',
	force: 'rebuild even if nothing changed'
});
const ref = options.base ?? 'origin/main', allow = options.allow === undefined ? null : Number(options.allow);
if (Number.isNaN(allow) || options.allow === true) throw new Error('--allow takes a percentage');
const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 1 << 28 });
const sha = git('rev-parse', '--verify', `${ref}^{commit}`).toString().trim();

// A plain export, not a git worktree: it leaves the shared repository untouched.
const baseDir = join(out, 'base', sha.slice(0, 12));
if (!existsSync(join(baseDir, 'package.json'))) {
	rmSync(join(out, 'base'), { recursive: true, force: true });
	// Renamed into place once complete, so an interrupted export is never reused.
	const partial = baseDir + '.partial';
	mkdirSync(partial, { recursive: true });
	execFileSync('tar', ['-x', '-C', partial], { input: git('archive', '--format=tar', sha) });
	renameSync(partial, baseDir);
}
// Each side builds with the dependencies it was written for: shared while the lockfiles match, the
// base's own install once they do not.
const report = new Report();
const modules = join(baseDir, 'node_modules'), installed = lstatSync(modules, { throwIfNoEntry: false });
const lock = (dir) => readFileSync(join(dir, 'package-lock.json'), 'utf8');
if (lock(baseDir) === lock(root)) {
	if (!installed) symlinkSync(join(root, 'node_modules'), modules);
} else if (!existsSync(join(modules, '.package-lock.json')) || installed.isSymbolicLink()) {
	rmSync(modules, { recursive: true, force: true });
	execFileSync('npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund'], { cwd: baseDir, stdio: ['ignore', 'ignore', 'inherit'] });
}
await Promise.all([build(baseDir), build(root, options)]);

const dist = join(root, 'dist'), baseDist = join(baseDir, 'dist');
const before = new Set(routes(baseDist)), chosen = pickRoutes(options.routes, dist);
const shots = join(out, 'visual');
rmSync(shots, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });

const servers = await Promise.all([serve(baseDist), serve(dist)]);
// One Chrome per size: captures queue up in a browser's single compositor process.
const browsers = Object.fromEntries(await Promise.all(Object.keys(sizes).map(async (size) => [size, await launch()])));
const failed = [], faintOnly = [], broken = [];
let matched = 0;
const removed = options.routes ? [] : [...before].filter((route) => !chosen.includes(route));
try {
	const jobs = chosen.filter((route) => before.has(route)).flatMap((route) => Object.keys(sizes).map((size) => ({ route, size })));
	await pool(jobs, 4, async ({ route, size }) => {
		const [width, height] = sizes[size];
		const page = await browsers[size].open({ width, height });
		const images = [];
		for (const server of servers) {
			await page.goto(server.url + route);
			images.push(await page.screenshot());
		}
		broken.push(...page.problems.map((problem) => `${route} ${size}: ${problem}`));
		// Byte-identical captures, the usual case, need no pixel work and leave no files behind.
		if (JSON.stringify(images[0]) === JSON.stringify(images[1])) {
			matched++;
			return page.close();
		}
		const result = await page.evaluate(compare, ...images, faint, strong);
		await page.close();
		const file = join(shots, `${route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')}-${size}`);
		for (const [name, png] of Object.entries(result.images)) writeFileSync(`${file}-${name}.png`, png, 'base64');
		const summary = `${route} ${size}: ${result.changed} px (${result.percent.toFixed(3)}%)`;
		if (allow === null ? result.hard || result.percent > noise : result.percent > allow) failed.push(`${summary}, y ${result.top}-${result.bottom}, height ${result.heights.join(' to ')}`);
		else {
			matched++;
			faintOnly.push(summary);
		}
	});
} finally {
	Object.values(browsers).forEach((browser) => browser.close());
	servers.forEach((server) => server.close());
}
const added = chosen.filter((route) => !before.has(route));
report.section(`pixels match ${ref} (${sha.slice(0, 7)})`, failed.sort(), { note: `${matched + failed.length} screenshots, ${browsers.desktop.version}` });
report.section('faint differences, below the noise threshold', faintOnly.sort(), { warn: true });
report.section('pages load cleanly', [...new Set(broken)]);
report.section('no page was removed', removed.map((route) => `${route} is gone`));
report.section('no page is new', added.map((route) => `${route} has nothing to compare with`), { warn: true });
if (!matched && !failed.length) report.section('something was compared', ['none of the chosen pages exist in the base commit']);
if (failed.length) {
	console.log(`\nSee ${relative(process.cwd(), shots)}/*-{before,after,diff}.png. An intended change shows up here too:`);
	console.log('confirm that only what you meant to change is pink.');
}
report.finish(started);
