<script>
	// Channeled kinetic phase-contour ribbon. It paints only inside its own
	// fixed-height band, so it can never cross text, buttons or photography.
	import { onMount, onDestroy } from 'svelte';

	export let accent = '#1652E0';
	export let height = 80;
	export let lines = 8;
	export let seed = 0;
	/** Draw hairline rules on the band's top and bottom edges. */
	export let ruled = true;

	const INK = 'rgba(18, 21, 25, 0.14)';

	let host;
	let canvas;
	let ctx;
	let width = 0;
	let dpr = 1;
	let raf = 0;
	let visible = false;
	let running = false;
	let reduced = false;

	let t = 0;
	let last = 0;
	let velocity = 0; // eased 0..1 scroll energy
	let velocityTarget = 0;
	let lastScrollY = 0;
	let lastScrollAt = 0;
	let pointer = 0.5; // eased 0..1 pointer X
	let pointerTarget = 0.5;
	let pointerSeen = false;
	let pointerPull = 0; // eased 0..1 strength of the pointer bulge

	let resizeObserver;
	let viewObserver;

	function resize() {
		if (!host || !canvas) return;
		width = Math.max(1, Math.round(host.clientWidth));
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		ctx = canvas.getContext('2d');
		draw();
	}

	function draw() {
		if (!ctx) return;
		const w = width;
		const h = height;
		const mid = h / 2;
		const step = 6;

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';

		const px = pointer * w;
		const energy = 1 + velocity * 1.1;
		const half = mid - 15;
		const bump = (x) => {
			const d = (x - px) / 190;
			return Math.exp(-d * d) * pointerPull;
		};

		// Drafting contours: a stack of fine lines that breathe together and
		// pinch toward the centreline like level sets of a slowly moving field.
		ctx.strokeStyle = INK;
		ctx.lineWidth = 1;
		for (let i = 0; i < lines; i += 1) {
			const rel = lines === 1 ? 0 : (i / (lines - 1)) * 2 - 1; // -1..1
			ctx.beginPath();
			for (let x = -step; x <= w + step; x += step) {
				const pinch =
					1 - 0.3 * (0.5 + 0.5 * Math.sin(x * 0.0041 + t * 0.22 + seed)) - 0.16 * bump(x);
				const wave =
					Math.sin(x * 0.0118 + t * 0.55 + i * 0.42 + seed * 1.7) * 3.1 +
					Math.sin(x * 0.0293 - t * 0.33 + i * 0.9) * 1.7;
				const y = mid + rel * half * pinch + wave * energy + bump(x) * 3 * Math.sin(t * 1.4 + i * 0.6);
				if (x === -step) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
		}

		// The single accent harmonic threading the contours.
		const amp = h * 0.24 * (1 + velocity * 0.32);
		const accentY = (x) =>
			mid +
			amp *
				(0.62 * Math.sin(x * 0.0079 + t * 0.85 + seed * 2.3) +
					0.38 * Math.sin(x * 0.0183 - t * 1.2 + seed)) *
				(1 - 0.35 * bump(x)) +
			bump(x) * 4 * Math.sin(t * 2.1);

		ctx.strokeStyle = accent;
		ctx.lineWidth = 1.75;
		ctx.beginPath();
		for (let x = -step; x <= w + step; x += step) {
			const y = accentY(x);
			if (x === -step) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.stroke();

		// A sampling point rides the accent wave: it follows the pointer, or
		// drifts on its own where there is no pointer.
		const dotX = pointerSeen ? px : w * (0.5 + 0.38 * Math.sin(t * 0.17 + seed));
		const dotY = accentY(dotX);
		ctx.fillStyle = '#ECEAE4';
		ctx.beginPath();
		ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = accent;
		ctx.beginPath();
		ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
		ctx.fill();
	}

	function frame(now) {
		if (!running) return;
		const dt = Math.min(64, now - (last || now));
		last = now;

		velocityTarget *= Math.pow(0.92, dt / 16.7);
		velocity += (velocityTarget - velocity) * Math.min(1, dt / 220);
		pointer += (pointerTarget - pointer) * Math.min(1, dt / 260);
		pointerPull += ((pointerSeen ? 1 : 0) - pointerPull) * Math.min(1, dt / 500);

		t += (dt / 1000) * (1 + velocity * 3.2);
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

	function onPointerMove(event) {
		if (event.pointerType === 'touch' || !host) return;
		const rect = host.getBoundingClientRect();
		if (rect.width === 0) return;
		pointerSeen = true;
		pointerTarget = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
	}

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		t = seed * 3.7; // each ribbon starts in a different phase
		lastScrollY = window.scrollY;
		lastScrollAt = performance.now();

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
		window.addEventListener('pointermove', onPointerMove, { passive: true });
	});

	onDestroy(() => {
		stop();
		resizeObserver?.disconnect();
		viewObserver?.disconnect();
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('pointermove', onPointerMove);
		}
	});
</script>

<div class="ribbon" class:ruled bind:this={host} style="height: {height}px" aria-hidden="true">
	<canvas bind:this={canvas} style="height: {height}px"></canvas>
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
	}
</style>
