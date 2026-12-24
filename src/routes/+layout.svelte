<script>
	import '../app.css';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { optics } from '$lib/optics.js';
	let canvas;
	let rendering = false;
	onMount(() => {
		document.documentElement.classList.add('js');
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let stop, disposed = false;
		async function mountLens() {
			if (motion.matches) {
				stop?.();
				stop = null;
				rendering = false;
				return;
			}
			const { instrument } = await import('$lib/instrument.js');
			if (!disposed && !motion.matches && !stop) {
				stop = instrument(canvas, optics, (live) => (rendering = live));
			}
		}
		mountLens();
		motion.addEventListener('change', mountLens);
		const resize = () => { if (window.innerWidth >= 860) open = false; };
		window.addEventListener('resize', resize);
		return () => {
			disposed = true;
			stop?.();
			motion.removeEventListener('change', mountLens);
			window.removeEventListener('resize', resize);
		};
	});

	const links = [
		{ href: '/#about', label: 'About', match: null },
		{ href: '/resume', label: 'Resume', match: '/resume' },
		{ href: '/blog', label: 'Writing', match: '/blog' },
		{ href: '/media', label: 'Media', match: '/media' },
		{ href: '/contact', label: 'Work With Me', match: '/contact' },
		{ href: '/patients', label: 'Patients', match: '/patients' }
	];

	let open = false;

	$: path = $page.url.pathname.replace(/\/$/, '') || '/';

	afterNavigate(() => {
		open = false;
	});

	function onKeydown(event) {
		if (event.key === 'Escape') open = false;
	}

</script>

<svelte:window on:keydown={onKeydown} />

<div class="ground" class:rendering aria-hidden="true">
	<svg class="etch" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none" stroke="var(--quartz)" stroke-width=".65">
		{#each Array(44) as _, i}
			<path opacity={.17*Math.sin(Math.PI*i/44)} d="M-5 {635+9*i} C400 {990-i*2} 510 {550+11*i} 820 {725+6*i} S1240 {660-i*9} 1450 {235+i*10}"/>
		{/each}
	</svg>
	<canvas bind:this={canvas}></canvas>
	</div>
<a class="skip" href="#main">Skip to content</a>

<header class="bar" class:open>
	<div class="bar__inner">
		<a class="bar__name" href="/">
			<svg width="36" height="36" viewBox="-20 -20 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
				<circle r="17"/>
				{#each Array(6) as _, i}
					<path transform="rotate({60*i})" d="M0 -17 L8 -1" />
				{/each}
				<circle r="2.4" fill="var(--accent)" stroke="none"/>
			</svg>
			Alex Sheppert</a>

		<nav class="bar__links" aria-label="Primary">
			{#each links as link}
				<a href={link.href} class:active={link.match === path} aria-current={link.match === path ? 'page' : undefined}>
					{link.label}
				</a>
			{/each}
		</nav>

		<button
			class="bar__toggle"
			type="button"
			aria-expanded={open}
			aria-controls="drawer"
			on:click={() => (open = !open)}
		>
			<span class="bar__toggle-label">{open ? 'Close' : 'Menu'}</span>
			<span class="bar__toggle-mark" aria-hidden="true"></span>
		</button>
	</div>

	<nav id="drawer" class="drawer" aria-label="Primary" hidden={!open}>
		{#each links as link}
			<a
				href={link.href}
				class:active={link.match === path}
				aria-current={link.match === path ? 'page' : undefined}
				on:click={() => (open = false)}
			>
				{link.label}
			</a>
		{/each}
	</nav>
</header>

<slot />

<footer class="foot">
	<div class="wrap foot__inner">
		<p class="foot__name"><a href="/">Alex Sheppert, DO, PhD, MBA</a></p>
		<ul class="foot__links">
			<li><a href="https://x.com/alexsheppert" aria-label="X (Twitter)">X</a></li>
			<li><a href="https://www.linkedin.com/in/alexander-sheppert-do-phd-mba-0b42571b8">LinkedIn</a></li>
			<li><a href="https://github.com/shep-analytics">GitHub</a></li>
			<li><a href="mailto:admin@sheppertenterprises.com">admin@sheppertenterprises.com</a></li>
		</ul>
	</div>
</footer>

<style>
	.ground {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		background: radial-gradient(ellipse at 75% 45%, var(--tint), transparent 65%);
	}
	:global(main), .foot { position: relative; }
	canvas, .etch {position:absolute;inset:0;display:block;width:100%;height:100%}
	canvas {opacity:0}
	.rendering .etch {opacity:0;transition:opacity .8s}
	.rendering canvas {opacity:1;transition:opacity .8s}
	@media print { .ground {display:none} }
	.bar__name { gap: 12px; }
	.bar__name svg { transition: transform 800ms var(--ease); }
	.bar__name:hover svg { transform: rotate(60deg); }

	.skip {
		position: absolute;
		left: 12px;
		top: -60px;
		z-index: 200;
		padding: 10px 14px;
		background: var(--ink);
		color: var(--paper);
		font-weight: 600;
		text-decoration: none;
	}

	.skip:focus {
		top: 8px;
	}

	.bar {
		position: sticky;
		backdrop-filter: blur(18px);
		top: 0;
		z-index: 100;
		background: #081115df;
		border-bottom: 1px solid var(--rule);
	}

	.bar__inner {
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		height: calc(var(--nav-h) - 1px);
		padding-inline: var(--edge);
	}

	.bar__name {
		display: inline-flex;
		align-items: center;
		color: var(--ink);
		font-family: var(--body);
		font-size: 1.0625rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		text-decoration: none;
	}

	.bar__links {
		display: flex;
		align-items: stretch;
		gap: clamp(18px, 2.7vw, 48px);
	}

	.bar__links a {
		position: relative;
		display: inline-flex;
		align-items: center;
		color: var(--ink);
		font-size: 0.92rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
	}

	.bar__links a::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: -1px;
		height: 2px;
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: 0 50%;
		transition: transform 320ms var(--ease);
	}

	.bar__links a:hover,
	.bar__links a.active {
		color: var(--accent);
	}

	.bar__links a:hover::after,
	.bar__links a:focus-visible::after,
	.bar__links a.active::after {
		transform: scaleX(1);
	}

	.bar__toggle {
		display: none;
		align-items: center;
		gap: 10px;
		margin-right: -8px;
		padding: 0 8px;
		border: 0;
		background: none;
		color: var(--ink);
		font-family: var(--body);
		font-size: 0.93rem;
		font-weight: 600;
		cursor: pointer;
	}

	.bar__toggle-mark {
		position: relative;
		width: 20px;
		height: 9px;
	}

	.bar__toggle-mark::before,
	.bar__toggle-mark::after {
		content: '';
		position: absolute;
		left: 0;
		width: 100%;
		height: 1.5px;
		background: var(--ink);
		transition: transform 280ms var(--ease);
	}

	.bar__toggle-mark::before {
		top: 0;
	}

	.bar__toggle-mark::after {
		bottom: 0;
	}

	.bar.open .bar__toggle-mark::before {
		transform: translateY(3.75px) rotate(45deg);
	}

	.bar.open .bar__toggle-mark::after {
		transform: translateY(-3.75px) rotate(-45deg);
	}

	.drawer {
		display: none;
	}

	@media (max-width: 859px) {
		.bar__links {
			display: none;
		}

		.bar__toggle {
			display: inline-flex;
		}

		.drawer:not([hidden]) {
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			display: block;
			height: calc(100dvh - var(--nav-h));
			padding: 8px var(--edge) 32px;
			overflow-y: auto;
			background: var(--paper);
			border-top: 1px solid var(--rule);
			animation: drawer-in 260ms var(--ease);
		}

		.drawer a {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 18px 0;
			border-bottom: 1px solid var(--rule);
			color: var(--ink);
			font-family: var(--body);
			font-size: 1.55rem;
			font-weight: 600;
			letter-spacing: -0.015em;
			line-height: 1.2;
			text-decoration: none;
		}

		.drawer a::after {
			content: '\2192';
			color: var(--ink-2);
			font-family: var(--body);
			font-size: 1.1rem;
			font-weight: 400;
		}

		.drawer a.active {
			box-shadow: inset 0 -2px 0 var(--accent);
		}
	}

	@keyframes drawer-in {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
	}

	.foot {
		border-top: 1px solid var(--rule);
	}

	.foot__inner {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 14px 32px;
		padding-block: 30px 36px;
	}

	.foot__name {
		margin: 0;
	}

	.foot__name a {
		color: var(--ink);
		font-family: var(--body);
		font-weight: 600;
		letter-spacing: -0.01em;
		text-decoration: none;
	}

	.foot__links {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 26px;
		font-size: 0.93rem;
	}

	.foot__links a {
		color: var(--ink-2);
		text-decoration: none;
	}

	.foot__links a:hover {
		color: var(--ink);
		text-decoration-line: underline;
	}

	@media print {
		.bar,
		.foot,
		.skip {
			display: none;
		}
	}
</style>
