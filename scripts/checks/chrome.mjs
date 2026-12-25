// A minimal Chrome driver over --remote-debugging-pipe, so the checks need no npm packages.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Only a hang takes this long, even on a starved machine.
const TIMEOUT = 45_000;

function find() {
	const names = [process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
		'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
	const found = names.find((name) => name && spawnSync(name, ['--version']).status === 0);
	if (!found) throw new Error('Chrome not found. Install it or set CHROME_PATH.');
	return found;
}

export async function launch() {
	const binary = find();
	const profile = mkdtempSync(join(tmpdir(), 'site-check-'));
	const child = spawn(binary, [
		'--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run',
		'--disable-extensions', '--disable-background-networking', '--hide-scrollbars',
		// Software WebGL renders the same everywhere, with or without a GPU.
		'--disable-gpu', '--enable-unsafe-swiftshader',
		// Nothing outside the build can slow or fail a run. Google Fonts are blocked too, so layout is
		// checked in the fallback fonts.
		'--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
		'about:blank'
	], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

	let lastId = 0;
	const pending = new Map();
	const listeners = new Set();
	const exited = new Promise((done) => child.once('exit', done));
	const abandon = (error) => {
		for (const { reject } of pending.values()) reject(error);
		pending.clear();
	};
	child.once('error', abandon);
	exited.then((code) => abandon(new Error(`Chrome exited (${code})`)));
	child.stdio[3].on('error', abandon);

	let buffer = '';
	child.stdio[4].setEncoding('utf8').on('data', (chunk) => {
		const messages = (buffer + chunk).split('\0');
		buffer = messages.pop();
		for (const message of messages.map((m) => JSON.parse(m))) {
			if (!message.id) {
				for (const listener of listeners) listener(message);
				continue;
			}
			const call = pending.get(message.id);
			pending.delete(message.id);
			if (message.error) call?.reject(new Error(message.error.message));
			else call?.resolve(message.result);
		}
	});

	function send(method, params = {}, sessionId) {
		const id = ++lastId;
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				pending.delete(id);
				reject(new Error(`${method} timed out`));
			}, TIMEOUT);
			const settle = (fn) => (value) => (clearTimeout(timer), fn(value));
			pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
			child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
		});
	}

	return {
		/** A tab in its own window, so it counts as visible. `onEvent` receives every protocol event of the tab. */
		async tab(onEvent) {
			const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
			const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
			const call = (method, params) => send(method, params, sessionId);
			const listener = (m) => m.sessionId === sessionId && onEvent(m.method, m.params);
			listeners.add(listener);
			await Promise.all(['Page', 'Runtime', 'Log', 'Network'].map((domain) => call(`${domain}.enable`)));

			/** Runs `fn` in the page and returns its JSON value. */
			async function evaluate(fn, ...args) {
				const { result, exceptionDetails } = await call('Runtime.evaluate', {
					expression: `(${fn})(...${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true
				});
				if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
				return result.value;
			}

			/** Polls until `fn` is truthy in the page. */
			async function until(label, fn, ...args) {
				const deadline = Date.now() + TIMEOUT;
				while (!(await evaluate(fn, ...args))) {
					if (Date.now() > deadline) throw new Error(`timed out waiting for: ${label}`);
					await new Promise((r) => setTimeout(r, 25));
				}
			}

			// An open tab keeps drawing its WebGL scene and takes CPU from the others.
			const close = () => (listeners.delete(listener), send('Target.closeTarget', { targetId }));

			return { call, evaluate, until, close };
		},
		async close() {
			// Browser.close ends Chrome's child processes too; killing it leaves them writing to the profile.
			const stuck = setTimeout(() => child.kill('SIGKILL'), TIMEOUT);
			await send('Browser.close').catch(() => {});
			await exited;
			clearTimeout(stuck);
			try {
				rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
			} catch (e) {
				console.warn(`could not remove ${profile}: ${e.message}`); // must not hide the results
			}
		}
	};
}
