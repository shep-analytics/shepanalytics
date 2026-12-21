<script>
	// Kinetic manifold field. A stack of graphite contour lines read as level
	// sets of one slowly evolving surface; a cobalt harmonic bundle weaves
	// through it carrying travelling phase nodes. It paints only inside its own
	// box, so it can never cross text, buttons or photography.
	//
	// variant="field": the hero centrepiece (pointer physics, click waves,
	//                  harmonic shift whenever `phase` changes).
	// variant="echo":  a slim, quiet horizon of the same system.
	import { onMount, onDestroy } from 'svelte';

	export let variant = 'field';
	/** Fixed pixel height, or null to fill the parent box. */
	export let height = null;
	export let seed = 0;
	/** Any change to this value triggers a harmonic shift (hero role swap). */
	export let phase = 0;
	/** Draw hairline rules on the band's top and bottom edges. */
	export let ruled = false;

	const ACCENT = '22, 82, 224'; // #1652E0
	const GRAPHITE = '18, 21, 25';
	const STONE = '#ECEAE4';
	const HARMONICS = [1, 1.3, 0.82, 1.52];

	const VARIANTS = {
		field: { graphite: 23, cobalt: 5, nodes: 3, amp: 0.13, interactive: true },
		echo: { graphite: 7, cobalt: 1, nodes: 1, amp: 0.15, interactive: false }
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

	// Harmonic state, retargeted on every `phase` change.
	let harmonic = 1;
	let harmonicTarget = 1;
	let shift = 0;
	let shiftTarget = 0;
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
		const index = ((Math.round(phase) % HARMONICS.length) + HARMONICS.length) % HARMONICS.length;
		harmonicTarget = HARMONICS[index];
		shiftTarget += 1.15;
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
	let amp = 0;
	let half = 0;
	let sweepX = 0;
	let sweepAmp = 0;
	let scale = 1; // node and wake size, reduced in slim bands

	function prepare() {
		mid = h / 2;
		const base = h * cfg.amp;
		half = Math.max(4, mid - base * 1.4 - 6);
		scale = Math.min(1, Math.max(0.62, h / 260));
		amp = base * (1 + surge * 0.24 + velocity * 0.22);
		if (sweep) {
			const p = sweep.age / 1.25;
			sweepX = -140 + (w + 280) * p;
			sweepAmp = base * 0.42 * Math.sin(Math.PI * Math.min(1, p));
		} else {
			sweepAmp = 0;
		}
	}

	/** Resting height of a graphite contour; u is the layer coordinate, -1..1. */
	function graphiteY(x, u) {
		const k = harmonic;
		const spread = 1 - 0.4 * (0.5 + 0.5 * Math.sin(x * 0.0034 * k + t * 0.19 + seed));
		const wave =
			0.58 * Math.sin(x * 0.0058 * k + t * 0.46 + u * 1.15 + seed * 1.7 + shift) +
			0.3 * Math.sin(x * 0.0127 * k - t * 0.33 + u * 2.4 + seed) +
			0.12 * Math.sin(x * 0.026 + t * 0.74 + u * 4.2);
		return mid + u * half * spread + wave * amp;
	}

	/** Resting height of a cobalt harmonic; v is its place in the bundle, -1..1. */
	function cobaltY(x, v) {
		const k = harmonic;
		const spread = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(x * 0.0047 * k - t * 0.27 + seed * 0.6));
		const wave =
			0.62 * Math.sin(x * 0.0071 * k + t * 0.62 + v * 0.7 + seed * 2.3 + shift * 1.3) +
			0.38 * Math.sin(x * 0.0161 * k - t * 0.5 + v * 1.6 + seed);
		return mid + v * half * spread + wave * amp * 1.12;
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

	const lineY = (x, v) => disturb(x, cobaltY(x, v));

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

		const step = 6;

		// Graphite topology: darker toward the core, with index contours.
		ctx.lineWidth = 1;
		for (let i = 0; i < cfg.graphite; i += 1) {
			const u = cfg.graphite === 1 ? 0 : (i / (cfg.graphite - 1)) * 2 - 1;
			const index = i % 4 === 1;
			const alpha = 0.09 + 0.1 * (1 - Math.abs(u)) + (index ? 0.1 : 0);
			ctx.strokeStyle = `rgba(${GRAPHITE}, ${alpha.toFixed(3)})`;
			trace((x) => disturb(x, graphiteY(x, u)), -step, w + step, step);
			ctx.stroke();
		}

		// Cobalt harmonics: faint outer partials first, the fundamental last.
		const order = [];
		for (let j = 0; j < cfg.cobalt; j += 1) {
			order.push(cfg.cobalt === 1 ? 0 : (j / (cfg.cobalt - 1)) * 2 - 1);
		}
		order.sort((a, b) => Math.abs(b) - Math.abs(a));
		for (const v of order) {
			const depth = Math.abs(v);
			ctx.lineWidth = depth === 0 ? 2 : 1.1;
			ctx.strokeStyle = `rgba(${ACCENT}, ${depth === 0 ? 1 : depth > 0.75 ? 0.3 : 0.56})`;
			trace((x) => lineY(x, v), -step, w + step, step);
			ctx.stroke();
		}

		// Travelling phase nodes, each drawing a luminous wake along its line.
		for (let n = 0; n < cfg.nodes; n += 1) {
			const v = cfg.cobalt === 1 || n === 0 ? 0 : n % 2 === 1 ? -0.5 : 0.5;
			const dir = n % 2 === 0 ? 1 : -1;
			const speed = (26 + n * 9) * dir;
			const span = w + 120;
			const raw = (t * speed + (0.21 + n * 0.37 + seed * 0.13) * span) % span;
			const x = (raw < 0 ? raw + span : raw) - 60;
			const y = lineY(x, v);
			const tail = x - dir * (n === 0 ? 190 : 130) * scale;

			const wake = ctx.createLinearGradient(tail, 0, x, 0);
			wake.addColorStop(0, `rgba(${ACCENT}, 0)`);
			wake.addColorStop(1, `rgba(${ACCENT}, 0.2)`);
			ctx.strokeStyle = wake;
			ctx.lineWidth = 7 * scale;
			trace((p) => lineY(p, v), Math.min(tail, x), Math.max(tail, x), 4);
			ctx.stroke();

			const core = ctx.createLinearGradient(tail, 0, x, 0);
			core.addColorStop(0, `rgba(${ACCENT}, 0)`);
			core.addColorStop(1, `rgba(${ACCENT}, 0.95)`);
			ctx.strokeStyle = core;
			ctx.lineWidth = 2.6 * scale;
			trace((p) => lineY(p, v), Math.min(tail, x), Math.max(tail, x), 4);
			ctx.stroke();

			const glow = ctx.createRadialGradient(x, y, 0, x, y, 18 * scale);
			glow.addColorStop(0, `rgba(${ACCENT}, 0.3)`);
			glow.addColorStop(1, `rgba(${ACCENT}, 0)`);
			ctx.fillStyle = glow;
			ctx.beginPath();
			ctx.arc(x, y, 18 * scale, 0, Math.PI * 2);
			ctx.fill();

			ctx.fillStyle = STONE;
			ctx.beginPath();
			ctx.arc(x, y, (n === 0 ? 6 : 5) * scale, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = `rgb(${ACCENT})`;
			ctx.beginPath();
			ctx.arc(x, y, (n === 0 ? 3.4 : 2.6) * scale, 0, Math.PI * 2);
			ctx.fill();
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

		harmonic += (harmonicTarget - harmonic) * Math.min(1, dt / 520);
		shift += (shiftTarget - shift) * Math.min(1, dt / 520);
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
