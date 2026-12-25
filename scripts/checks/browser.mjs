// Serves dist/ and drives it in headless Chrome: pages hydrate without errors, nothing spills
// past the viewport at any breakpoint, and the interactive parts work.
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { launch } from './chrome.mjs';
import { report, resolve, routes } from './lib.mjs';

// Smallest phone, common phone, either side of the 859px nav breakpoint, desktop.
const WIDTHS = [320, 390, 859, 860, 1440];
const MIME = {
	'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
	'.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
	'.ico': 'image/x-icon', '.woff2': 'font/woff2'
};

const problems = [];
const pages = routes();
const missing = pages.filter((route) => !resolve(route));
if (missing.length) {
	report('browser', 'dist/', [`${missing.join(', ')} not built (run \`npm run build\`)`]);
	process.exit();
}

const server = createServer((req, res) => {
	const file = resolve(new URL(req.url, 'http://localhost').pathname);
	res.writeHead(file ? 200 : 404, { 'content-type': MIME[extname(file ?? '')] ?? 'application/octet-stream' });
	if (file) createReadStream(file).pipe(res);
	else res.end();
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = `http://127.0.0.1:${server.address().port}`;
const chrome = await launch();

const timings = [];
let last = 0;
const lap = (label) => {
	timings.push(`${label} ${((performance.now() - last) / 1000).toFixed(1)}s`);
	last = performance.now();
};
lap('Chrome start');

/** Runs `steps` in a fresh tab; any page error or failed step becomes a problem under `name`. */
async function scenario(name, { width, height = 844, reducedMotion }, steps) {
	let where = name;
	const fail = (message) => problems.push(`${where}: ${message}`);
	let tab;
	try {
		tab = await chrome.tab((method, p) => {
			if (method === 'Runtime.exceptionThrown') {
				fail(`uncaught ${p.exceptionDetails.exception?.description ?? p.exceptionDetails.text}`);
			} else if (method === 'Runtime.consoleAPICalled' && p.type === 'error') {
				fail(`console.error ${p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 500)}`);
			} else if (method === 'Network.responseReceived' && p.response.status >= 400) {
				fail(`${p.response.status} ${p.response.url}`);
			}
		});
		await tab.call('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }]
		});
		await tab.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
		tab.open = async (route) => {
			await tab.call('Page.navigate', { url: origin + route });
			// The root layout adds `js` when it mounts, after every child has mounted.
			await tab.until(`${route} to hydrate`, (path) =>
				location.pathname === path && document.readyState === 'complete' && document.documentElement.classList.contains('js'), route);
		};
		// A real mouse click, so an element covered by another one fails.
		tab.click = async (selector) => {
			const at = await tab.evaluate((selector) => {
				const el = document.querySelector(selector);
				if (!el) return { error: 'does not exist' };
				el.scrollIntoView({ block: 'center', behavior: 'instant' });
				const r = el.getBoundingClientRect();
				const x = r.left + r.width / 2, y = r.top + r.height / 2;
				const top = document.elementFromPoint(x, y);
				return el.contains(top) ? { x, y } : { error: `is covered by <${top?.tagName.toLowerCase()} class="${top?.getAttribute('class')}">` };
			}, selector);
			if (at.error) throw new Error(`${selector} ${at.error}`);
			for (const type of ['mousePressed', 'mouseReleased']) {
				await tab.call('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 });
			}
		};
		await steps(tab, fail, (label) => (where = `${name} ${label}`));
	} catch (e) {
		fail(e.message);
	} finally {
		await tab?.close().catch(() => {});
	}
}

/** Text and images that reach past the viewport. Runs in the page. */
function overflow(width) {
	const found = [];
	const scroll = document.documentElement.scrollWidth;
	if (scroll > width) found.push(`page is ${scroll}px wide`);
	const range = document.createRange();
	for (const el of document.querySelectorAll('header *, main *, footer *')) {
		// Text is measured by its glyph boxes: an element's own box may bleed on purpose (.tags).
		const text = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
		if (!text.length && !el.matches('img, button')) continue;
		if (el.closest('[aria-hidden="true"], .sr-only') || !el.checkVisibility()) continue;
		let scroller = el.parentElement;
		while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowX)) scroller = scroller.parentElement;
		if (scroller) continue;
		const rects = text.length ? text.flatMap((n) => (range.selectNodeContents(n), [...range.getClientRects()])) : [el.getBoundingClientRect()];
		const left = Math.min(...rects.map((r) => r.left)), right = Math.max(...rects.map((r) => r.right));
		if (left < -1 || right > width + 1) {
			found.push(`<${el.tagName.toLowerCase()} class="${el.getAttribute('class') ?? ''}"> "${el.textContent.trim().slice(0, 40)}" spans ${Math.round(left)}..${Math.round(right)}px`);
		}
	}
	return found;
}

// One tab per width, never resized: every page is laid out from scratch at its width, as a visitor gets it.
const layout = WIDTHS.map((width) => scenario('layout', { width, reducedMotion: true }, async (tab, fail, at) => {
	for (const route of pages) {
		at(`${route} @${width}px`);
		await tab.open(route);
		for (const message of (await tab.evaluate(overflow, width)).slice(0, 5)) fail(message);
	}
}));

// The controls run under reduced motion, so no step waits on animation frames.
const controls = scenario('controls', { width: 1440, reducedMotion: true }, async (tab) => {
	await tab.open('/');
	await tab.click('.controls button:nth-child(3)');
	await tab.until('role 03 to be selected and shown', () => {
		const button = document.querySelector('.controls button:nth-child(3)');
		return button.getAttribute('aria-pressed') === 'true' && document.querySelector('.role').textContent.includes(button.title);
	});
	await tab.click('.pause');
	await tab.until('the play button to become pause', () => document.querySelector('.pause').getAttribute('aria-label') === 'Pause roles');
	await tab.click('.stage__switch button:nth-child(2)');
	await tab.until('the close-up photo', () => document.querySelector('.stage__print').classList.contains('is-close'));
});

const mobile = scenario('mobile menu', { width: 390, reducedMotion: true }, async (tab) => {
	const drawer = (open) => tab.until(`the drawer to ${open ? 'open' : 'close'}`, (open) =>
		document.querySelector('#drawer').checkVisibility() === open &&
		document.querySelector('.bar__toggle').getAttribute('aria-expanded') === String(open), open);
	await tab.open('/');
	await tab.evaluate(() => (window.homeTitle = document.querySelector('h1').textContent));
	await tab.click('.bar__toggle');
	await drawer(true);
	await tab.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
	await drawer(false);
	await tab.click('.bar__toggle');
	await drawer(true);
	await tab.click('#drawer a[href="/blog"]');
	await tab.until('navigation to /blog', () => window.homeTitle && location.pathname === '/blog' && document.querySelector('h1').textContent !== window.homeTitle);
	await drawer(false);
});

try {
	await Promise.all([...layout, controls, mobile]);
	lap('layout and controls');
	// Full motion runs alone in a small window: software WebGL takes every core it can get.
	await scenario('motion', { width: 900, height: 500, reducedMotion: false }, async (tab) => {
		await tab.open('/');
		await tab.until('the WebGL instrument to go live', () => document.querySelector('.ground').classList.contains('rendering'));
		await tab.until('the scroll choreography to load', () => document.querySelector('.stage__print').style.clipPath !== '');
		await tab.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
		await tab.evaluate(() => (window.homeTitle = document.querySelector('h1').textContent));
		await tab.click('.bar__links a[href="/resume"]');
		await tab.until('client-side navigation to /resume', () =>
			// A full page load would have lost homeTitle.
			window.homeTitle && location.pathname === '/resume' && document.querySelector('h1').textContent !== window.homeTitle &&
			document.querySelector('.bar__links [aria-current="page"]')?.getAttribute('href') === '/resume');
	});
	lap('motion');
} finally {
	await chrome.close();
	server.closeAllConnections();
	server.close();
}
report('browser', `${pages.length} pages at ${WIDTHS.length} widths, 3 interaction flows; ${timings.join(', ')}`, problems);
