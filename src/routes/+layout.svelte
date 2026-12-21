<script>
	import '../app.css';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';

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

	function onResize() {
		if (open && window.innerWidth >= 860) open = false;
	}
</script>

<svelte:window on:keydown={onKeydown} on:resize={onResize} />

<a class="skip" href="#main">Skip to content</a>

<header class="bar" class:open>
	<div class="bar__inner">
		<a class="bar__name" href="/">Alex Sheppert</a>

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
	.skip {
		position: absolute;
		left: 12px;
		top: -60px;
		z-index: 200;
		padding: 10px 14px;
		background: var(--ink);
		color: var(--stone);
		font-weight: 600;
		text-decoration: none;
	}

	.skip:focus {
		top: 8px;
	}

	.bar {
		position: sticky;
		top: 0;
		z-index: 100;
		background: var(--stone);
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
		font-size: 1.08rem;
		font-weight: 600;
		letter-spacing: -0.025em;
		text-decoration: none;
	}

	.bar__links {
		display: flex;
		align-items: stretch;
		gap: clamp(18px, 2.3vw, 34px);
	}

	.bar__links a {
		position: relative;
		display: inline-flex;
		align-items: center;
		color: var(--ink-2);
		font-size: 0.93rem;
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
		color: var(--ink);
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
			background: var(--stone);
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
			font-size: 1.7rem;
			font-weight: 600;
			letter-spacing: -0.03em;
			line-height: 1.1;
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
		letter-spacing: -0.02em;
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
