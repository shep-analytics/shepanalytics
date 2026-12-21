<script>
	// Kinetic manifold field. A few graphite contour lines and a cobalt pair
	// drawn as one evolving figure with four distinct geometries, one per hero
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
		field: { graphite: 9, cobalt: 2, nodes: 2, interactive: true },
		echo: { graphite: 3, cobalt: 1, nodes: 1, interactive: false }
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
	let reach = 0; // pixels from the midline to the tallest resting stroke
	let gain = 1;
	let xs = 1; // horizontal scale, so narrow bands keep the same figure
	let blend = 1; // eased morph
	let sweepX = 0;
	let sweepAmp = 0;
	let scale = 1; // node and wake size, reduced in slim bands

	function prepare() {
		mid = h / 2;
		reach = Math.max(4, mid - 10);
		scale = Math.min(1, Math.max(0.62, h / 260));
		xs = Math.min(1.15, Math.max(0.6, w / 840));
		gain = 1 + surge * 0.1 + velocity * 0.12;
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
	const frac = (value) => value - Math.floor(value);

	// Each mode returns a normalised height (-1 top .. 1 bottom) for a graphite
	// contour at layer u (-1..1) and for cobalt line j (0 primary, 1 companion).

	// 1 — calm physiological pulse: a travelling pressure contour with its
	//     dicrotic shoulder, settling outward through the strata.
	function beat(x, lag) {
		const p = frac(x / (460 * xs) - t * 0.11 - lag);
		const a = p - 0.2;
		const b = p - 0.4;
		return Math.exp(-(a * a) / 0.0032) + 0.38 * Math.exp(-(b * b) / 0.009);
	}

	const pulseMode = {
		graphite: (x, u) =>
			u * 0.56 +
			0.025 * Math.sin(x * 0.004 + t * 0.3 + u * 2 + seed) -
			0.4 * (1 - 0.72 * Math.abs(u)) * beat(x, Math.abs(u) * 0.04),
		cobalt: (x, j) => (j === 0 ? 0.12 - 0.62 * beat(x, 0) : 0.26 - 0.3 * beat(x, 0.07))
	};

	// 2 — sparse topological field: three slow hills; contours part around each
	//     summit and the cobalt line threads through all three.
	const HILLS = [
		{ c: 0.17, u: -0.3, a: 1, s: 0.085 },
		{ c: 0.5, u: 0.32, a: 0.9, s: 0.1 },
		{ c: 0.83, u: -0.12, a: 0.8, s: 0.075 }
	];
	const hillAt = (hill, i) => hill.c + 0.022 * Math.sin(t * 0.21 + i * 2.1 + seed);

	const fieldMode = {
		graphite: (x, u) => {
			const f = x / w;
			let n = u * 0.62;
			for (let i = 0; i < HILLS.length; i += 1) {
				const hill = HILLS[i];
				const d = (f - hillAt(hill, i)) / hill.s;
				const z = u - hill.u;
				n += 0.42 * hill.a * Math.exp(-d * d) * (z / (0.2 + z * z));
			}
			return n;
		},
		cobalt: (x, j) => {
			const f = x / w;
			let top = 0;
			let bottom = 0.12;
			for (let i = 0; i < HILLS.length; i += 1) {
				const d = (f - hillAt(HILLS[i], i)) / 0.14;
				const e = Math.exp(-d * d);
				top += HILLS[i].u * e;
				bottom += e;
			}
			const thread = (0.62 * top) / bottom;
			return j === 0 ? thread : -0.55 * thread;
		}
	};

	// 3 — advancing geometric wavefront: soft-cornered triangle strata whose
	//     crests line up into chevrons marching right, inside a cobalt lattice.
	const tri = (p) => (2 / Math.PI) * Math.asin(0.992 * Math.sin(TAU * p));

	const frontMode = {
		graphite: (x, u) => u * 0.64 + 0.2 * tri(x / (240 * xs) - t * 0.18 - Math.abs(u) * 0.4),
		cobalt: (x, j) => 0.52 * tri(x / (480 * xs) - t * 0.09 + (j === 0 ? 0 : 0.5))
	};

	// 4 — dual-harmonic interference: two close frequencies beating; the
	//     cobalt pair are the sum and the difference, so one swells where the
	//     other falls still.
	const interferenceMode = {
		graphite: (x, u) => {
			const a = (TAU * x) / (230 * xs) + t * 0.5;
			const b = (TAU * x) / (320 * xs) - t * 0.38;
			return u * 0.5 + 0.1 * (Math.sin(a) + Math.sin(b + u * 0.9));
		},
		cobalt: (x, j) => {
			const a = (TAU * x) / (230 * xs) + t * 0.5;
			const b = (TAU * x) / (320 * xs) - t * 0.38;
			return 0.36 * (Math.sin(a) + (j === 0 ? Math.sin(b) : -Math.sin(b)));
		}
	};

	const MODES = [pulseMode, fieldMode, frontMode, interferenceMode];

	function shape(kind, x, k) {
		const to = MODES[modeTo][kind](x, k);
		if (blend >= 1) return to;
		const from = MODES[modeFrom][kind](x, k);
		return from + (to - from) * blend;
	}

	/** Resting height of a graphite contour; u is the layer coordinate, -1..1. */
	const graphiteY = (x, u) => mid + shape('graphite', x, u) * reach * 0.86 * gain;

	/** Resting height of cobalt line j (0 primary, 1 companion). */
	const cobaltY = (x, j) => mid + shape('cobalt', x, j) * reach * 0.86 * gain;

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

	const lineY = (x, j) => disturb(x, cobaltY(x, j));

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

		// Graphite strata: a few hairlines, darkest at the core.
		ctx.lineWidth = 1;
		for (let i = 0; i < cfg.graphite; i += 1) {
			const u = cfg.graphite === 1 ? 0 : (i / (cfg.graphite - 1)) * 2 - 1;
			const alpha = 0.13 + 0.15 * (1 - Math.abs(u));
			ctx.strokeStyle = `rgba(${GRAPHITE}, ${alpha.toFixed(3)})`;
			trace((x) => disturb(x, graphiteY(x, u)), -step, w + step, step);
			ctx.stroke();
		}

		// Cobalt pair: the faint companion first, the primary on top.
		for (let j = cfg.cobalt - 1; j >= 0; j -= 1) {
			ctx.lineWidth = j === 0 ? 2 : 1.2;
			ctx.strokeStyle = `rgba(${ACCENT}, ${j === 0 ? 1 : 0.42})`;
			trace((x) => lineY(x, j), -step, w + step, step);
			ctx.stroke();
		}

		// Travelling phase nodes, each drawing a luminous wake along its line.
		for (let n = 0; n < cfg.nodes; n += 1) {
			const v = n % cfg.cobalt;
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
