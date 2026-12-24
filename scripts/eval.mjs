// Browser evals against the real build: layout, fonts, accessibility and the
// interactive paths. Usage: npm run eval [-- --routes /resume,/blog]
import { join } from 'node:path';
import { launch } from './lib/browser.mjs';
import { Report, build, flags, pickRoutes, pool, root, serve } from './lib/site.mjs';

// Either side of each breakpoint (599, 768, 859, 900), plus the 320px reflow width.
const widths = [320, 390, 599, 768, 860, 1024, 1440, 1920];
const heightFor = (width) => (width < 768 ? 844 : 900);

// ---------- Runs in the page ----------

function inspectLayout() {
	const width = document.documentElement.clientWidth, problems = [];
	const name = (el) => `<${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''}> "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
	const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
	// A strip that scrolls on purpose keeps its overflow reachable.
	const scrolls = (el) => { for (; el && el !== document.body; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
	// Text is what must stay on screen; decorative boxes may bleed.
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	const range = document.createRange(), seen = new Set();
	const opacity = (el) => (el ? +getComputedStyle(el).opacity * opacity(el.parentElement) : 1);
	while (walker.nextNode()) {
		const el = walker.currentNode.parentElement;
		if (walker.currentNode.data.trim() && !seen.has(el) && el.checkVisibility() && opacity(el) < 0.1) {
			seen.add(el);
			problems.push(`text is invisible: ${name(el)}`);
		}
		if (!walker.currentNode.data.trim() || seen.has(el) || !shown(el) || el.closest('.sr-only, .skip, script, style')) continue;
		range.selectNodeContents(walker.currentNode);
		for (const box of range.getClientRects()) {
			if (box.width < 1 || (box.left >= -1 && box.right <= width + 1)) continue;
			seen.add(el);
			if (scrolls(el)) break;
			problems.push(`text runs off screen (${Math.round(box.left)}..${Math.round(box.right)} of ${width}): ${name(el)}`);
			break;
		}
	}
	if (document.documentElement.scrollWidth > width) problems.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${width}`);
	for (const image of document.images) if (!image.naturalWidth) problems.push(`image did not load: ${image.currentSrc || image.src}`);

	const controls = [...document.querySelectorAll('a[href], button')].filter((el) => shown(el) && !el.closest('.skip'));
	const inHeader = controls.map((el) => !!el.closest('header.bar'));
	for (const el of controls) {
		if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden') problems.push(`label is cut off: ${name(el)}`);
	}
	const boxes = controls.map((el) => [...el.getClientRects()]);
	for (let i = 0; i < controls.length; i++) {
		for (let j = i + 1; j < controls.length; j++) {
			// The sticky header passes over the page by design, but never over itself.
			if (controls[i].contains(controls[j]) || inHeader[i] !== inHeader[j]) continue;
			const hit = boxes[i].some((a) => boxes[j].some((b) =>
				Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4));
			if (hit) problems.push(`controls overlap: ${name(controls[i])} and ${name(controls[j])}`);
		}
	}
	return problems;
}

function inspectStructure() {
	const problems = [];
	let previous = 0;
	for (const heading of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
		if (!heading.checkVisibility()) continue;
		const level = +heading.tagName[1];
		if (level > previous + 1) problems.push(`heading jumps h${previous} to h${level}: "${heading.textContent.trim().slice(0, 40)}"`);
		previous = level;
	}
	if (!document.documentElement.lang) problems.push('<html> has no lang');
	if (document.querySelectorAll('main').length !== 1) problems.push('expected exactly one <main>');
	for (const image of document.images) if (!image.hasAttribute('alt')) problems.push(`image has no alt: ${image.src}`);
	for (const el of document.querySelectorAll('[aria-controls], [aria-labelledby], [aria-describedby]')) {
		for (const attribute of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
			for (const id of (el.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)) {
				if (!document.getElementById(id)) problems.push(`${attribute}="${id}" points at nothing`);
			}
		}
	}
	for (const el of document.querySelectorAll('[aria-hidden="true"] :is(a[href], button, input, select, textarea, [tabindex="0"])')) {
		if (el.checkVisibility()) problems.push(`focusable inside aria-hidden: ${el.outerHTML.slice(0, 80)}`);
	}
	return problems;
}

// Marks one element per distinct family/weight/width so its real glyph source can be asked for.
function tagFonts() {
	const samples = new Map();
	for (const el of document.querySelectorAll('body *')) {
		const text = [...el.childNodes].some((node) => node.nodeType === 3 && /[a-z0-9]{2}/i.test(node.data));
		if (!text || el.closest('script, style') || !el.checkVisibility()) continue;
		const style = getComputedStyle(el);
		const key = `${style.fontFamily}|${style.fontWeight}|${style.fontStretch}`;
		if (samples.has(key)) continue;
		el.dataset.evalFont = samples.size;
		const family = style.fontFamily.split(',')[0].replace(/["']/g, '').trim();
		const covers = (range, value, normal) => {
			const [low, high = low] = range.replace('normal', normal).split(' ').map(parseFloat);
			return low <= parseFloat(value) && parseFloat(value) <= high;
		};
		// Without the exact cut Chrome quietly substitutes the nearest one, or smears a fake bold.
		const exact = [...document.fonts].some((face) => face.status === 'loaded' && face.family.replace(/["']/g, '') === family
			&& covers(face.weight, style.fontWeight, '400') && covers(face.stretch, style.fontStretch, '100%'));
		samples.set(key, { index: samples.size, family, weight: style.fontWeight, stretch: style.fontStretch, exact });
	}
	return [...samples.values()];
}

function collectText() {
	const found = [], range = document.createRange();
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		const el = walker.currentNode.parentElement;
		if (!walker.currentNode.data.trim() || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest('.sr-only, .skip, script, style, svg')) continue;
		const style = getComputedStyle(el), size = parseFloat(style.fontSize);
		let opacity = 1;
		for (let node = el; node; node = node.parentElement) opacity *= +getComputedStyle(node).opacity;
		range.selectNodeContents(walker.currentNode);
		found.push({
			text: walker.currentNode.data.trim().replace(/\s+/g, ' ').slice(0, 40), color: style.color, opacity,
			need: size >= 24 || (size >= 18.66 && +style.fontWeight >= 700) ? 3 : 4.5,
			boxes: [...range.getClientRects()].map((box) => [box.left + scrollX, box.top + scrollY, box.width, box.height])
		});
	}
	// Hide glyphs only, so a screenshot shows exactly what sits behind each of them.
	const hide = document.createElement('style');
	hide.id = 'eval-hide';
	hide.textContent = '*, *::before, *::after { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }';
	document.head.append(hide);
	return found;
}

// Compares each run's colour with the pixels behind it, at the hardest-to-read decile.
async function measureContrast(shot, runs) {
	document.getElementById('eval-hide').remove();
	const canvas = await stitch(shot);
	const luminance = (rgb) => {
		const [r, g, b] = rgb.map((value) => (value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const results = [];
	for (const { text, color, opacity, need, boxes } of runs) {
		const [r, g, b, a = 1] = color.match(/[\d.]+/g).map(Number);
		const ratios = [];
		for (const [x, y, w, h] of boxes) {
			if (w < 2 || h < 2 || x < 0 || y < 0 || x + w > shot.width || y + h > shot.height) continue;
			const { data } = canvas.getImageData(x, y, w, h);
			for (let i = 0; i < data.length; i += 4 * 7) {
				const back = [data[i], data[i + 1], data[i + 2]];
				const front = [r, g, b].map((value, k) => value * a * opacity + back[k] * (1 - a * opacity));
				const [hi, lo] = [luminance(front), luminance(back)].sort((p, q) => q - p);
				ratios.push((hi + 0.05) / (lo + 0.05));
			}
		}
		if (ratios.length) results.push({ text, need, ratio: ratios.sort((p, q) => p - q)[Math.floor(ratios.length / 10)] });
	}
	return results;
}

// ---------- Runs here ----------

const started = Date.now();
const options = flags({ routes: 'comma-separated subset, e.g. /resume,/blog', force: 'rebuild even if nothing changed' });
await build(root, options);
const dist = join(root, 'dist');
const chosen = pickRoutes(options.routes, dist);
const server = await serve(dist);
const browser = await launch();
const report = new Report();
const groups = { 'pages load cleanly': [], layout: [], fonts: [], accessibility: [], contrast: [], interactions: [] };
let lowest = { ratio: Infinity };

async function evalFonts(page, route) {
	const samples = await page.evaluate(tagFonts);
	const { root: tree } = await page.call('DOM.getDocument', { depth: 0 });
	for (const { index, family, weight, stretch, exact } of samples) {
		if (!exact) groups.fonts.push(`${route}: ${family} ${weight} at ${stretch} was never loaded`);
		const { nodeId } = await page.call('DOM.querySelector', { nodeId: tree.nodeId, selector: `[data-eval-font="${index}"]` });
		const { fonts } = await page.call('CSS.getPlatformFontsForNode', { nodeId });
		const used = fonts.sort((a, b) => b.glyphCount - a.glyphCount)[0];
		if (!used?.isCustomFont || !used.familyName.startsWith(family))
			groups.fonts.push(`${route}: ${family} ${weight} rendered as ${used?.familyName ?? 'nothing'}`);
	}
}

async function evalNames(page, route, width) {
	const { nodes } = await page.call('Accessibility.getFullAXTree');
	const needName = ['link', 'button', 'image', 'img', 'textbox', 'combobox', 'checkbox', 'radio'];
	for (const node of nodes) {
		if (node.ignored || !needName.includes(node.role?.value) || node.name?.value?.trim()) continue;
		const { node: element } = await page.call('DOM.describeNode', { backendNodeId: node.backendDOMNodeId });
		const attributes = element.attributes?.join(' ').slice(0, 90);
		groups.accessibility.push(`${route} @${width}: ${node.role.value} has no accessible name: <${element.localName} ${attributes}>`);
	}
}

async function evalRoute(route) {
	const page = await browser.open();
	try {
		await page.goto(server.url + route);
		await evalFonts(page, route);
		groups.accessibility.push(...(await page.evaluate(inspectStructure)).map((problem) => `${route}: ${problem}`));
		for (const width of widths) {
			await page.resize(width, heightFor(width));
			await page.settle();
			groups.layout.push(...(await page.evaluate(inspectLayout)).map((problem) => `${route} @${width}: ${problem}`));
			if (width !== 390 && width !== 1440) continue;
			await evalNames(page, route, width);
			const runs = await page.evaluate(collectText);
			for (const { text, need, ratio } of await page.evaluate(measureContrast, await page.screenshot(), runs)) {
				if (ratio < lowest.ratio) lowest = { ratio, where: `${route} @${width} "${text}"` };
				if (ratio < need) groups.contrast.push(`${route} @${width}: ${ratio.toFixed(2)} < ${need} "${text}"`);
			}
		}
	} catch (error) {
		page.problems.push(error.message);
	}
	groups['pages load cleanly'].push(...page.problems.map((problem) => `${route}: ${problem}`));
	await page.close();
}

async function evalDrawer() {
	const page = await browser.open({ width: 390, height: 844 });
	await page.goto(server.url + '/');
	const state = () => page.evaluate(() => [document.querySelector('.bar__toggle').getAttribute('aria-expanded'), document.querySelector('#drawer').checkVisibility()].join());
	const expect = async (step, wanted) => {
		const got = await state();
		if (got !== wanted) groups.interactions.push(`mobile menu, ${step}: expanded,visible is ${got}, expected ${wanted}`);
	};
	await expect('at rest', 'false,false');
	await page.evaluate(() => document.querySelector('.bar__toggle').click());
	await expect('after tapping Menu', 'true,true');
	await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
	await expect('after Escape', 'false,false');
	await page.close();
}

// The one path that runs WebGL, GSAP and client-side navigation, all of which reduced motion turns off.
async function evalMotion() {
	const page = await browser.open({ width: 640, height: 480, reducedMotion: false });
	await page.goto(server.url + '/');
	await page.until('the WebGL lens to start', () => document.querySelector('.ground').classList.contains('rendering'));
	// Read in the frame it was drawn, after the renderer's own callback and before the buffer clears.
	const shades = await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => {
		const context = new OffscreenCanvas(160, 120).getContext('2d');
		context.drawImage(document.querySelector('.ground canvas'), 0, 0, 160, 120);
		done(new Set(new Uint32Array(context.getImageData(0, 0, 160, 120).data.buffer)).size);
	})));
	if (shades < 50) groups.interactions.push(`the WebGL lens is blank: ${shades} distinct colours`);
	await page.evaluate(() => document.querySelectorAll('.controls button')[2].click());
	await page.until('role 03 to be selected', () => document.querySelectorAll('.controls button')[2].getAttribute('aria-pressed') === 'true');
	// Stop the rotation and let the phrase finish its swap, which fades through zero by design.
	await page.evaluate(() => document.querySelector('.controls .pause').click());
	await page.until('the role phrase to finish fading', () => [...document.querySelectorAll('.role span')].every((el) => !el.getAnimations().length && getComputedStyle(el).opacity === '1'));
	await page.evaluate(() => document.querySelector('#recognition').scrollIntoView({ behavior: 'instant' }));
	groups.interactions.push(...(await page.evaluate(inspectLayout)).filter((problem) => /invisible/.test(problem)).map((problem) => `home with motion: ${problem}`));
	await page.evaluate(() => document.querySelector('.actions a[href="/resume"]').click());
	await page.until('client navigation to /resume', () => location.pathname === '/resume' && !!document.querySelector('.page-title, h1') && !document.querySelector('#hero'));
	await page.evaluate(() => history.back());
	await page.until('client navigation back home', () => location.pathname === '/' && !!document.querySelector('#hero'));
	groups.interactions.push(...page.problems.map((problem) => `home with motion: ${problem}`));
	await page.close();
}

const guard = (name, work) => work().catch((error) => groups.interactions.push(`${name}: ${error.message}`));
try {
	const jobs = [...chosen.map((route) => () => evalRoute(route)), () => guard('mobile menu', evalDrawer), () => guard('home with motion', evalMotion)];
	await pool(jobs, 4, (job) => job());
} finally {
	browser.close();
	server.close();
}
const notes = {
	'pages load cleanly': `${chosen.length} routes, ${browser.version}`,
	layout: `${widths.length} widths, ${widths[0]}-${widths.at(-1)}px`,
	contrast: `lowest ${lowest.ratio.toFixed(2)}: ${lowest.where}`
};
for (const [name, problems] of Object.entries(groups)) report.section(name, problems, { note: notes[name] });
report.finish(started);
