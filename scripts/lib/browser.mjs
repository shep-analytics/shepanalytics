// A minimal Chrome driver over --remote-debugging-pipe: no npm dependency, no
// debugging port, and no process left behind when the script exits.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const patience = 45_000;

function findChrome() {
	if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
	const cache = join(homedir(), '.cache', 'ms-playwright');
	const cached = existsSync(cache)
		? readdirSync(cache).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse()
				.flatMap((name) => ['chrome-linux64/chrome', 'chrome-linux/chrome'].map((path) => join(cache, name, path)))
		: [];
	const found = [
		'/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
		'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...cached
	].find(existsSync);
	if (!found) throw new Error('No Chrome or Chromium found. Set CHROME_PATH to its executable.');
	return found;
}

// Runs in the page: a canvas context holding a whole screenshot. Drawn bottom up, so each
// tile's foot covers the sticky header repeated at the top of the tile below it.
export async function stitch({ width, height, tiles }) {
	const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
	for (const { y, png } of [...tiles].reverse()) {
		context.drawImage(await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), 0, y);
	}
	return context;
}

export async function launch() {
	const profile = mkdtempSync(join(tmpdir(), 'site-eval-'));
	const child = spawn(findChrome(), [
		'--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run',
		'--disable-extensions', '--disable-background-networking', '--disable-backgrounding-occluded-windows', '--disable-component-update', '--hide-scrollbars',
		'--force-color-profile=srgb', '--enable-unsafe-swiftshader', 'about:blank'
	// Chrome also keeps a socket directory in TMPDIR; inside the profile, it is removed with it.
	], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, TMPDIR: profile } });

	let sequence = 0, buffer = '', closed = null;
	const pending = new Map(), listeners = new Set();
	const fail = (reason) => {
		closed ??= new Error(reason);
		for (const { reject } of pending.values()) reject(closed);
		pending.clear();
	};
	const cleanup = () => {
		// The whole process group: a surviving renderer would keep writing to the profile being removed.
		try { process.kill(-child.pid, 'SIGKILL'); } catch { /* never started, or already gone */ }
		rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 50 });
	};
	process.once('exit', cleanup);
	child.once('error', (error) => fail(`Chrome did not start: ${error.message}`));
	child.once('exit', (code) => fail(`Chrome exited (${code})`));
	child.stdio[3].on('error', () => {});
	child.stdio[4].setEncoding('utf8').on('data', (chunk) => {
		const parts = (buffer + chunk).split('\0');
		buffer = parts.pop();
		for (const message of parts.map((part) => JSON.parse(part))) {
			if (!message.id) { for (const listener of listeners) listener(message); continue; }
			const call = pending.get(message.id);
			pending.delete(message.id);
			if (message.error) call?.reject(new Error(`${call.method}: ${message.error.message}`));
			else call?.resolve(message.result);
		}
	});

	function send(method, params = {}, sessionId) {
		if (closed) return Promise.reject(closed);
		return new Promise((resolve, reject) => {
			const id = ++sequence;
			const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out after ${patience / 1000}s`)); }, patience);
			const settle = (done) => (value) => { clearTimeout(timer); done(value); };
			pending.set(id, { method, resolve: settle(resolve), reject: settle(reject) });
			child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
		});
	}

	async function open({ width = 1440, height = 900, reducedMotion = true } = {}) {
		// Its own window: tabs sharing one are hidden behind the front tab, and Chrome stops
		// laying out and painting hidden tabs, which corrupts screenshots and stalls frames.
		const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
		const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
		const call = (method, params) => send(method, params, sessionId);
		const problems = [], urls = new Map();
		let loaded = () => {};
		const listener = ({ method, params, sessionId: from }) => {
			if (from !== sessionId) return;
			if (method === 'Page.loadEventFired') loaded();
			if (method === 'Runtime.exceptionThrown')
				problems.push(`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`);
			if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(params.type))
				problems.push(`console.${params.type}: ${params.args.map((arg) => arg.value ?? arg.description).join(' ')}`);
			if (method === 'Network.requestWillBeSent') urls.set(params.requestId, params.request.url);
			if (method === 'Network.responseReceived' && params.response.status >= 400)
				problems.push(`HTTP ${params.response.status}: ${params.response.url}`);
			if (method === 'Network.loadingFailed' && !params.canceled)
				problems.push(`request failed: ${urls.get(params.requestId)} (${params.errorText})`);
		};
		listeners.add(listener);

		const page = {
			problems,
			call,
			resize: (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 }),
			// Runs `fn` in the page with JSON-serialisable arguments. `stitch` is in scope there.
			async evaluate(fn, ...args) {
				const { result, exceptionDetails } = await call('Runtime.evaluate', {
					expression: `{ ${args.some((arg) => arg?.tiles) ? stitch : ''}\n(${fn})(...${JSON.stringify(args)}) }`, awaitPromise: true, returnByValue: true, userGesture: true
				});
				if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
				return result.value;
			},
			async until(what, fn, ...args) {
				for (const deadline = Date.now() + patience; Date.now() < deadline; ) {
					if (await page.evaluate(fn, ...args)) return;
					await new Promise((done) => setTimeout(done, 50));
				}
				throw new Error(`Timed out waiting for ${what}`);
			},
			// Returns once the page is loaded, hydrated, settled, and its lazy images are decoded.
			async goto(url) {
				const load = new Promise((resolve, reject) => {
					const timer = setTimeout(() => reject(new Error(`${url} did not load in ${patience / 1000}s`)), patience);
					loaded = () => { clearTimeout(timer); resolve(); };
				});
				load.catch(() => {});
				const { errorText } = await call('Page.navigate', { url });
				if (errorText) throw new Error(`${url}: ${errorText}`);
				await load;
				await page.until('hydration', () => document.documentElement.classList.contains('js'));
				await page.evaluate(async () => {
					const images = [...document.images];
					for (const image of images) image.loading = 'eager';
					await Promise.all(images.map((image) => image.decode().catch(() => {})));
				});
				await page.settle();
			},
			// fonts.ready alone is not enough: it resolves early when no layout has asked for a font
			// yet. So force one, wait, and only trust the answer if it still holds two frames later.
			settle: () => page.evaluate(async (still) => {
				const busy = () => document.fonts.status === 'loading' || (still && document.getAnimations().some((a) => a.playState === 'running'));
				for (let quiet = 0; quiet < 2; ) {
					document.body.getBoundingClientRect();
					await document.fonts.ready;
					await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
					quiet = busy() ? 0 : quiet + 1;
				}
			}, reducedMotion),
			// The full page as { width, height, tiles }, scrolled through one viewport at a time.
			// Not captureBeyondViewport: that resizes the viewport to 1x1 mid-capture, so any page
			// sized in vw or svh, like this one, is photographed halfway through a relayout.
			async screenshot() {
				const view = await page.evaluate(() => ({
					width: innerWidth, height: innerHeight, full: document.documentElement.scrollHeight,
					bar: document.querySelector('.bar')?.offsetHeight ?? 0
				}));
				const tiles = [];
				for (let y = 0; ; y = Math.min(y + view.height - view.bar, view.full - view.height)) {
					// Observers are notified together, oldest first, so once this new one has fired the
					// page's own scroll-driven state (the resume tabs) is up to date as well.
					await page.evaluate(async (top) => {
						scrollTo({ top, behavior: 'instant' });
						await new Promise((done) => new IntersectionObserver((_, self) => done(self.disconnect())).observe(document.body));
						await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
					}, y);
					tiles.push({ y, png: (await call('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data });
					if (y + view.height >= view.full) break;
				}
				await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
				return { width: view.width, height: view.full, tiles };
			},
			async close() {
				listeners.delete(listener);
				await send('Target.closeTarget', { targetId });
			}
		};
		await Promise.all(['Page', 'Runtime', 'Network', 'DOM', 'CSS', 'Accessibility'].map((domain) => call(`${domain}.enable`)));
		await call('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }]
		});
		await page.resize(width, height);
		return page;
	}

	return {
		version: (await send('Browser.getVersion')).product,
		open,
		close: () => { process.removeListener('exit', cleanup); cleanup(); }
	};
}
