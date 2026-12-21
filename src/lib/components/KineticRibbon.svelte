<script>
	// Kinetic contour field. One continuous family of graphite hairlines, two of
	// them inked in cobalt, drawn as four distinct surfaces, one per hero
	// role. It paints only inside its own box, so it can never cross text,
	// buttons or photography.
	//
	// variant="field": the hero centrepiece (pointer physics, click waves, and a
	//                  morph to the next geometry whenever `phase` changes).
	// variant="echo":  a slim, quiet horizon of the same system.
	import { onMount, onDestroy } from 'svelte';

	export let variant = 'field';
	/** Fixed pixel height, or null to fill the parent box. */
	export let height = null;
	export let seed = 0;
	/** Selects the geometry (0..3); a change morphs the field to the new one. */
	export let phase = 0;
	/** Draw hairline rules on the band's top and bottom edges. */
	export let ruled = false;

	const ACCENT = '22, 82, 224'; // #1652E0
	const GRAPHITE = '18, 21, 25';
	const STONE = '#ECEAE4';
	const MODE_COUNT = 4;
	const MORPH_SECONDS = 1.15;

	const VARIANTS = {
		field: { lines: 17, inked: [6, 11], interactive: true },
		echo: { lines: 5, inked: [2], interactive: false }
	};
	$: cfg = VARIANTS[variant] ?? VARIANTS.field;

	let host;
	let canvas;
	let ctx;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let raf = 0;
	let visible = false;
	let running = false;
	let reduced = false;
	let mounted = false;

	let t = 0;
	let last = 0;
	let velocity = 0; // eased 0..1 scroll energy
	let velocityTarget = 0;
	let lastScrollY = 0;
	let lastScrollAt = 0;

	// Pointer, in field pixels.
	let px = 0;
	let py = 0;
	let pxTarget = 0;
	let pyTarget = 0;
	let pointerInside = false;
	let pull = 0; // eased 0..1 strength of the pointer deflection
	let lastEmitX = 0;
	let lastEmitY = 0;
	let lastEmitAt = 0;
	let ripples = []; // { x, y, age, amp, dur, speed }

	// Geometry state: the field morphs from one mode to the next on every
	// `phase` change.
	const modeOf = (value) => ((Math.round(value) % MODE_COUNT) + MODE_COUNT) % MODE_COUNT;
	let modeFrom = modeOf(phase);
	let modeTo = modeFrom;
	let morph = 1; // 0..1 progress from modeFrom to modeTo
	let surge = 0;
	let sweep = null; // { age } — a wavefront crossing the field left to right
	let seenPhase = phase;

	let resizeObserver;
	let viewObserver;

	$: if (mounted && phase !== seenPhase) {
		seenPhase = phase;
		retune();
	}

	function retune() {
		if (reduced) return;
		modeFrom = modeTo;
		modeTo = modeOf(phase);
		morph = modeFrom === modeTo ? 1 : 0;
		surge = 1;
		sweep = { age: 0 };
	}

	function resize() {
		if (!host || !canvas) return;
		w = Math.max(1, Math.round(host.clientWidth));
		h = Math.max(1, Math.round(host.clientHeight));
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		ctx = canvas.getContext('2d');
		if (!pointerInside) {
			px = pxTarget = w * 0.5;
			py = pyTarget = h * 0.5;
		}
		draw();
	}

	// Per-frame geometry shared by every line.
	let mid = 0;
	let reach = 0; // pixels from the midline to the band's safe edge
	let gain = 1;
	let blend = 1; // eased morph
	let sweepX = 0;
	let sweepAmp = 0;

	function prepare() {
		mid = h / 2;
		reach = Math.max(4, mid - 10);
		gain = 1 + velocity * 0.08;
		blend = morph * morph * (3 - 2 * morph);
		if (sweep) {
			const p = sweep.age / 1.25;
			sweepX = -140 + (w + 280) * p;
			sweepAmp = reach * 0.1 * Math.sin(Math.PI * Math.min(1, p));
		} else {
			sweepAmp = 0;
		}
	}

	const TAU = Math.PI * 2;
	const bell = (d) => Math.exp(-d * d);

	// Each surface maps a position f (0..1 across the band) and a layer u (-1..1)
	// to a normalised height (-1 top .. 1 bottom). The cobalt traces are members
	// of the same family as the graphite, so the figure always reads as one
	// surface. Every term is a broad, smooth harmonic: no spikes, no baselines.

	// 1 — dual-crest interference: two wide swells drifting against each other,
	//     strata compressing over the crests and opening in the trough.
	function dualCrest(f, u) {
		const a = bell((f - 0.3 - 0.035 * Math.sin(t * 0.23)) / 0.2);
		const b = bell((f - 0.76 + 0.035 * Math.sin(t * 0.19 + 1)) / 0.17);
		const lift = 0.5 + 0.5 * u; // the lower strata carry the swell
		return 0.14 + 0.7 * u - (0.78 * a + 0.56 * b) * lift + 0.06 * Math.sin(TAU * f * 1.4 - t * 0.35 + u * 1.5);
	}

	// 2 — topographic saddle: contours draw together through a slow-moving pass
	//     and flare open on either side of it.
	function saddle(f, u) {
		const d = f - 0.46 - 0.05 * Math.sin(t * 0.2);
		const flare = 0.16 + 1.25 * (Math.sqrt(d * d + 0.012) - 0.11);
		return u * Math.min(0.82, flare) + 0.24 * Math.sin(TAU * (f * 0.8 - 0.12) + t * 0.16) * (1 - 0.5 * Math.abs(u));
	}

	// 3 — phase-modulated packet: one harmonic group under a wide envelope, each
	//     layer slightly out of phase with the next.
	function packet(f, u) {
		const envelope = bell((f - 0.52 - 0.05 * Math.sin(t * 0.17)) / 0.34);
		const theta = TAU * (2.7 * f + 0.16 * Math.sin(TAU * f)) - t * 0.42 + u * 1.25;
		return 0.5 * u + 0.4 * envelope * Math.sin(theta);
	}

	// 4 — layered harmonic fold: a sheet turning over itself, its strata meeting
	//     along the fold lines.
	function fold(f, u) {
		const theta = TAU * 1.05 * f - t * 0.2;
		return 0.72 * Math.sin(theta + u * 1.2) + 0.2 * Math.sin(theta * 0.5 + t * 0.24 + u * 0.8);
	}

	const SURFACES = [dualCrest, saddle, packet, fold];

	const layerOf = (i) => (i / (cfg.lines - 1)) * 2 - 1;

	function restY(x, u) {
		const f = x / w;
		let n = SURFACES[modeTo](f, u);
		if (blend < 1) {
			const from = SURFACES[modeFrom](f, u);
			n = from + (n - from) * blend;
		}
		return mid + n * reach * gain;
	}

	/** Pointer deflection, click waves and the role-swap wavefront. */
	function disturb(x, y) {
		let out = y;

		if (pull > 0.002) {
			const dx = (x - px) / 170;
			const dy = py - y;
			const reach = Math.exp(-dx * dx) * Math.exp(-(dy * dy) / 26000) * pull;
			out += dy * 0.46 * reach;
		}

		for (let i = 0; i < ripples.length; i += 1) {
			const r = ripples[i];
			const dist = Math.hypot(x - r.x, (y - r.y) * 1.35);
			const d = dist - r.age * r.speed;
			if (d > 150 || d < -150) continue;
			const life = 1 - r.age / r.dur;
			out += r.amp * life * life * Math.exp(-(d * d) / 2400) * Math.cos(d * 0.085);
		}

		if (sweepAmp !== 0) {
			const d = x - sweepX;
			if (d > -330 && d < 330) out += sweepAmp * Math.exp(-(d * d) / 12100) * Math.sin(d * 0.03);
		}

		return out;
	}

	const lineY = (x, u) => disturb(x, restY(x, u));

	function trace(fn, from, to, step) {
		ctx.beginPath();
		ctx.moveTo(from, fn(from));
		for (let x = from + step; x < to; x += step) ctx.lineTo(x, fn(x));
		ctx.lineTo(to, fn(to));
	}

	function draw() {
		if (!ctx || !cfg) return;
		prepare();

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';

		const step = 4;

		// Graphite strata: hairlines, darkest at the core.
		ctx.lineWidth = 1;
		for (let i = 0; i < cfg.lines; i += 1) {
			if (cfg.inked.includes(i)) continue;
			const u = layerOf(i);
			ctx.strokeStyle = `rgba(${GRAPHITE}, ${(0.2 + 0.18 * (1 - Math.abs(u))).toFixed(3)})`;
			trace((x) => lineY(x, u), -step, w + step, step);
			ctx.stroke();
		}

		// The inked traces, primary on top.
		for (let j = cfg.inked.length - 1; j >= 0; j -= 1) {
			const u = layerOf(cfg.inked[j]);
			ctx.lineWidth = j === 0 ? 2 : 1.4;
			ctx.strokeStyle = `rgb(${ACCENT})`;
			trace((x) => lineY(x, u), -step, w + step, step);
			ctx.stroke();
		}

		// One survey mark per inked trace, travelling along it: an open ring on
		// the primary, a solid point on the companion.
		for (let j = 0; j < cfg.inked.length; j += 1) {
			const dir = j === 0 ? 1 : -1;
			const span = w + 40;
			const raw = (t * (22 + j * 6) * dir + (0.3 + j * 0.37 + seed * 0.13) * span) % span;
			const x = (raw < 0 ? raw + span : raw) - 20;
			const y = lineY(x, layerOf(cfg.inked[j]));

			ctx.beginPath();
			ctx.arc(x, y, j === 0 ? 4 : 3, 0, TAU);
			ctx.fillStyle = j === 0 ? STONE : `rgb(${ACCENT})`;
			ctx.fill();
			if (j === 0) {
				ctx.lineWidth = 1.5;
				ctx.stroke();
			}
		}
	}

	function frame(now) {
		if (!running) return;
		const dt = Math.min(64, now - (last || now));
		const sec = dt / 1000;
		last = now;

		velocityTarget *= Math.pow(0.92, dt / 16.7);
		velocity += (velocityTarget - velocity) * Math.min(1, dt / 220);

		px += (pxTarget - px) * Math.min(1, dt / 150);
		py += (pyTarget - py) * Math.min(1, dt / 150);
		pull += ((pointerInside ? 1 : 0) - pull) * Math.min(1, dt / (pointerInside ? 260 : 620));

		if (morph < 1) morph = Math.min(1, morph + sec / MORPH_SECONDS);
		surge *= Math.pow(0.955, dt / 16.7);
		if (sweep) {
			sweep.age += sec;
			if (sweep.age >= 1.25) sweep = null;
		}

		if (ripples.length) {
			for (const r of ripples) r.age += sec;
			ripples = ripples.filter((r) => r.age < r.dur);
		}

		t += sec * (1 + velocity * 2.6 + surge * 1.5);
		draw();
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (running || reduced || !visible) return;
		running = true;
		last = 0;
		raf = requestAnimationFrame(frame);
	}

	function stop() {
		running = false;
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
	}

	function onScroll() {
		const now = performance.now();
		const y = window.scrollY;
		const dt = Math.max(8, now - lastScrollAt);
		const speed = Math.abs(y - lastScrollY) / dt; // px per ms
		lastScrollY = y;
		lastScrollAt = now;
		velocityTarget = Math.max(velocityTarget, Math.min(1, speed / 2.4));
	}

	function locate(event) {
		const rect = host.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return null;
		const x = event.clientX - rect.left;
		const y = event.clientY - rect.top;
		const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
		return { x, y, inside };
	}

	function emit(x, y, strength) {
		ripples = [
			...ripples.slice(-7),
			strength === 'click'
				? { x, y, age: 0, amp: Math.min(18, h * 0.07), dur: 1.9, speed: 400 }
				: { x, y, age: 0, amp: Math.min(5, h * 0.025), dur: 1.1, speed: 300 }
		];
	}

	function onPointerMove(event) {
		if (event.pointerType === 'touch' || !host) return;
		const at = locate(event);
		if (!at) return;
		pointerInside = at.inside;
		if (!at.inside) return;
		pxTarget = at.x;
		pyTarget = at.y;

		// Fast strokes shed small ripples in their wake.
		const now = performance.now();
		if (now - lastEmitAt > 170 && Math.hypot(at.x - lastEmitX, at.y - lastEmitY) > 90) {
			emit(at.x, at.y, 'move');
			lastEmitX = at.x;
			lastEmitY = at.y;
			lastEmitAt = now;
		}
	}

	function onPointerDown(event) {
		if (!host) return;
		const at = locate(event);
		if (at?.inside) emit(at.x, at.y, 'click');
	}

	function onPointerLeave() {
		pointerInside = false;
	}

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		t = 4 + seed * 3.7; // each instance starts in a different phase
		lastScrollY = window.scrollY;
		lastScrollAt = performance.now();
		mounted = true;

		resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(host);
		resize();

		if (reduced) return; // one still frame, no listeners

		viewObserver = new IntersectionObserver(
			(entries) => {
				visible = entries[0].isIntersecting;
				if (visible) start();
				else stop();
			},
			{ rootMargin: '80px 0px' }
		);
		viewObserver.observe(host);

		window.addEventListener('scroll', onScroll, { passive: true });
		if (cfg.interactive) {
			window.addEventListener('pointermove', onPointerMove, { passive: true });
			window.addEventListener('pointerdown', onPointerDown, { passive: true });
			document.documentElement.addEventListener('pointerleave', onPointerLeave);
		}
	});

	onDestroy(() => {
		stop();
		resizeObserver?.disconnect();
		viewObserver?.disconnect();
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerdown', onPointerDown);
			document.documentElement.removeEventListener('pointerleave', onPointerLeave);
		}
	});
</script>

<div
	class="ribbon"
	class:ruled
	bind:this={host}
	style="height: {height ? `${height}px` : '100%'}"
	aria-hidden="true"
>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.ribbon {
		position: relative;
		width: 100%;
		overflow: hidden;
		contain: strict;
		pointer-events: none;
	}

	.ribbon.ruled {
		border-block: 1px solid var(--rule);
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
