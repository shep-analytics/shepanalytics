<script>
	import { onMount, onDestroy } from 'svelte';
	import { person, jsonLdScript } from '$lib/seo/person.js';
	import { reveal, revealPrint } from '$lib/actions/reveal.js';

	const roles = [
		'Physician building AI for healthcare',
		'Clinical AI researcher',
		'Healthcare technology founder',
		'Physician-engineer'
	];

	let roleIndex = 0;
	let leavingIndex = -1;
	let roleSlot;
	let rolePhrases = [];
	let ruleWidth;
	let roleTimer;
	let roleSizer;

	let stageView = 'wide';

	let hero;
	let plate;
	let parallaxFrame = 0;

	// Every phrase is always laid out in the slot, so the incoming width is known
	// before the slide begins and the underline starts in the same frame.
	function fitRule() {
		ruleWidth = `${rolePhrases[roleIndex].getBoundingClientRect().width}px`;
	}

	function nextRole() {
		if (document.hidden) return;
		leavingIndex = roleIndex;
		roleIndex = (roleIndex + 1) % roles.length;
		fitRule();
	}

	function applyParallax() {
		parallaxFrame = 0;
		if (!hero || !plate) return;
		const span = hero.offsetHeight || 1;
		const progress = Math.min(1, Math.max(0, window.scrollY / span));
		plate.style.setProperty('--py', progress.toFixed(4));
	}

	function onScroll() {
		if (!parallaxFrame) parallaxFrame = requestAnimationFrame(applyParallax);
	}

	onMount(() => {
		// Refits the underline when the type itself changes size (webfont arrival,
		// window resize).
		roleSizer = new ResizeObserver(fitRule);
		roleSizer.observe(roleSlot);

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		roleTimer = setInterval(nextRole, 3400);
		window.addEventListener('scroll', onScroll, { passive: true });
		applyParallax();
	});

	onDestroy(() => {
		clearInterval(roleTimer);
		roleSizer?.disconnect();
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', onScroll);
			if (parallaxFrame) cancelAnimationFrame(parallaxFrame);
		}
	});
</script>

<svelte:head>
	<title>Alex Sheppert - DO, PhD, MBA</title>
	<meta name="description" content="Alex Sheppert, DO/PhD/MBA — physician-engineer building AI for healthcare. Portfolio, writing, and resume." />
	<link rel="canonical" href="https://www.alexsheppert.com/" />
	<meta property="og:title" content="Alex Sheppert - DO, PhD, MBA" />
	<meta property="og:description" content="Alex Sheppert, DO/PhD/MBA — physician-engineer building AI for healthcare. Portfolio, writing, and resume." />
	<meta property="og:url" content="https://www.alexsheppert.com/" />
	<meta name="twitter:title" content="Alex Sheppert - DO, PhD, MBA" />
	<meta name="twitter:description" content="Alex Sheppert, DO/PhD/MBA — physician-engineer building AI for healthcare. Portfolio, writing, and resume." />
	{@html jsonLdScript(person)}
</svelte:head>

<main id="main">
	<!-- ======= Hero: 58 / 42 gallery monolith ======= -->
	<section id="hero" class="hero" bind:this={hero}>
		<div class="hero__field">
			<div class="hero__copy">
				<h1 class="hero__title">
					<span class="hero__name">Alex Sheppert<span class="hero__comma">,</span></span>
					<span class="hero__creds">DO, PhD, MBA</span>
				</h1>

				<p class="role-line">
					<span class="sr-only"
						>I'm a physician building AI for healthcare, a clinical AI researcher, a healthcare technology founder, and a physician-engineer.</span
					>
					<span aria-hidden="true"
						><span class="role-prefix">I'm a </span><span class="role-value"
							><span class="role-slot" bind:this={roleSlot}
								>{#each roles as role, i}<span
										class="role-phrase"
										class:is-current={i === roleIndex}
										class:is-entering={i === roleIndex && leavingIndex !== -1}
										class:is-leaving={i === leavingIndex}
										bind:this={rolePhrases[i]}>{role}</span
									>{/each}</span
							><span class="role-rule" style:width={ruleWidth}
								>{#key roleIndex}{#if leavingIndex !== -1}<span class="role-sheen"></span>{/if}{/key}</span
							></span
						></span
					>
				</p>

				<div class="hero__actions">
					<a href="/contact" class="btn btn--solid">Work with me</a>
					<a href="/resume" class="hero__link">Resume</a>
					<a href="/blog" class="hero__link">Writing</a>
					<a href="/patients" class="hero__link hero__link--arrow">For current patients</a>
				</div>
			</div>
		</div>

		<div class="hero__plate" bind:this={plate}>
			<div class="hero__print">
				<img
					src="/assets/img/hero-bg-alex-2.jpg"
					alt="Alex Sheppert in a dark suit against a dark studio backdrop"
					width="1600"
					height="2249"
					fetchpriority="high"
					decoding="async"
				/>
			</div>
		</div>
	</section>

	<!-- ======= About: asymmetric monograph spread ======= -->
	<section id="about" class="about wrap">
		<header class="section-head">
			<h2 class="section-title rv-rise" use:reveal>About</h2>
		</header>
		<hr class="rule rule--ink rv-rule" use:reveal />

		<div class="about__grid">
			<div class="about__left">
				<div class="about__frame rv-print" use:revealPrint>
					<img
						class="about__photo"
						src="/assets/img/headshot-clinical.jpg"
						alt="Alex Sheppert in a white coat at the clinic"
						width="933"
						height="1400"
						loading="lazy"
						decoding="async"
					/>
				</div>
			</div>

			<div class="about__right">
				<p class="thesis" use:reveal>
					Most AI in healthcare fails because it's built by people who don't understand clinical reality. Most healthcare innovation fails because it's designed by people who don't understand AI.
					<span class="thesis__fix">I'm working to fix that.</span>
				</p>

				<hr class="rule rv-rule" use:reveal />

				<div class="about__body">
					<p>
						I completed my DO and PhD simultaneously while building <a href="https://maticinside.ai/">Matic Inside</a>, a clinical AI company now helping physicians across the US reduce documentation burden. My research focuses on optimizing machine learning models and helping them generalize to clinical settings.
					</p>
					<p>
						<strong>Currently:</strong> Internal Medicine resident at Salmon Creek, researching machine learning robustness in clinical applications, and advising healthcare AI startups from a technical standpoint.
					</p>
				</div>

				<dl class="kv about__index">
					<div><dt>Credentials</dt><dd>DO, PhD (AI), MBA</dd></div>
					<div><dt>Location</dt><dd>Vancouver, WA</dd></div>
					<div><dt>Specialty</dt><dd>Internal Medicine</dd></div>
					<div><dt>Focus</dt><dd>Clinical AI Systems</dd></div>
					<div><dt>Research</dt><dd>ML Generalization</dd></div>
					<div>
						<dt>Member</dt>
						<dd>
							<a href="https://councils.forbes.com/profile/Alexander-Sheppert-Founder-CTO-Resident-Internal-Medicine-Physician-Matic/7a750b68-cbe0-4865-b09a-84f88eb026cd">Forbes Tech Council</a>
						</dd>
					</div>
				</dl>
			</div>
		</div>
	</section>

	<!-- ======= Recent Recognition: obsidian gallery plate ======= -->
	<section id="recognition" class="recognition">
		<div class="plate recognition__plate">
			<div class="wrap">
				<header class="section-head">
					<h2 class="section-title rv-rise" use:reveal>Recent Recognition</h2>
				</header>
				<hr class="rule rule--plate rv-rule" use:reveal />

				<div class="recognition__grid">
				<figure class="stage">
					<div class="stage__frame rv-print" use:revealPrint>
						<div class="stage__print" class:is-close={stageView === 'close'}>
							<img
								src="/assets/img/klas-hlth-2026-wide.jpg"
								alt="Alex Sheppert on the HLTH Insights Stage accepting the 2026 KLAS Emerging Solutions Top 20 award"
								width="1600"
								height="1200"
								decoding="async"
								aria-hidden={stageView === 'close' ? 'true' : undefined}
							/>
							<img
								class="stage__close"
								src="/assets/img/klas-hlth-2026-close.jpg"
								alt="Close-up of Alex Sheppert holding the 2026 KLAS Emerging Solutions Top 20 award on the HLTH Insights Stage"
								width="1600"
								height="1200"
								decoding="async"
								aria-hidden={stageView === 'wide' ? 'true' : undefined}
							/>
						</div>
					</div>

					<div class="stage__bar">
						<div class="stage__switch" role="group" aria-label="HLTH stage photo view">
							<button type="button" aria-pressed={stageView === 'wide'} on:click={() => (stageView = 'wide')}>
								Wide Stage
							</button>
							<button type="button" aria-pressed={stageView === 'close'} on:click={() => (stageView = 'close')}>
								Award Close-Up
							</button>
						</div>
						<p class="stage__caption">Insights Stage, HLTH USA, November 2026.</p>
					</div>
				</figure>

				<div class="recognition__text">
					<h3 class="recognition__title rv-rise" use:reveal>2026 KLAS Emerging Solutions Top 20</h3>
					<span class="recognition__rule rv-rule" use:reveal></span>
					<p>
						<a href="https://maticinside.ai/">Matic Inside</a> was named to the 2026 KLAS Emerging Solutions Top 20 in the Improve Clinician Experience category. I accepted the award on the Insights Stage at HLTH USA in November 2026.
					</p>
					<p class="recognition__links">
						<a class="tlink tlink--out" href="https://maticinside.ai/blog/built-around-the-physician-matic-named-to-the-2026-klas-emerging-solutions-top-20/" target="_blank" rel="noopener noreferrer">Read the announcement</a>
						<a class="tlink tlink--out" href="https://klasresearch.com/report/2026-klas-emerging-solutions-top-20/4057" target="_blank" rel="noopener noreferrer">KLAS report</a>
					</p>
				</div>
				</div>
			</div>
		</div>

		<div class="wrap honors">
			<div class="honor-list">
				<article class="honor ruled-row rv-fade" use:reveal>
					<p class="honor__kicker">2027 · D CEO</p>
					<div class="honor__main">
						<h3 class="honor__title">Emerging Leader, D&nbsp;CEO 2027 Dallas 500</h3>
					</div>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/11/d-ceo-releases-the-2027-dallas-500/" target="_blank" rel="noopener noreferrer">Dallas 500</a>
				</article>

				<article class="honor ruled-row rv-fade" style="--rv-delay: 60ms" use:reveal>
					<p class="honor__kicker">2027 · D CEO</p>
					<div class="honor__main">
						<h3 class="honor__title">Finalist, Emerging Leader of the Year, D&nbsp;CEO 2027 Innovation Awards</h3>
					</div>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/10/finalists-announced-d-ceos-innovation-awards-2027/" target="_blank" rel="noopener noreferrer">Finalists announcement</a>
				</article>

				<article class="honor ruled-row rv-fade" style="--rv-delay: 120ms" use:reveal>
					<p class="honor__kicker">2026 · athenahealth Thrive</p>
					<div class="honor__main">
						<h3 class="honor__title">“Unlocking athenahealth APIs to Power AI-Native Care”</h3>
						<p>Invited talk with M. Jordon Brooks, Catalyst Health Group.</p>
					</div>
					<a class="tlink tlink--out" href="https://www.linkedin.com/posts/maticinside_m-jordon-brooks-svp-product-solutions-at-activity-7525937950765895681-HbZ8" target="_blank" rel="noopener noreferrer">Thrive talk</a>
				</article>

				<article class="honor ruled-row rv-fade" style="--rv-delay: 180ms" use:reveal>
					<p class="honor__kicker">June 2026 · USPTO</p>
					<div class="honor__main">
						<h3 class="honor__title">“Method and process for the secure external validation of blockchain addresses using a computer program”</h3>
						<p>U.S. Patent 12,659,181</p>
					</div>
					<a class="tlink tlink--out" href="https://patentsgazette.uspto.gov/week24/OG/html/1547-3/US12659181-20260616.html" target="_blank" rel="noopener noreferrer">USPTO Official Gazette</a>
				</article>
			</div>

			<p class="honors__more"><a class="tlink" href="/resume#honors">Full honors and publications on the resume</a></p>
		</div>
	</section>

	<!-- ======= Writing: featured lead + editorial columns ======= -->
	<section id="blog" class="writing wrap">
		<header class="section-head">
			<h2 class="section-title rv-rise" use:reveal>Writing</h2>
			<p>Short reads on clinical informatics, AI research, and building real-world products.</p>
		</header>
		<hr class="rule rule--ink rv-rule" use:reveal />

		<div class="writing__grid">
			<a
				class="essay essay--lead ruled-row"
				href="https://www.forbes.com/councils/forbestechcouncil/2026/02/25/taste-the-most-valuable-skill-in-the-new-world-ai-economy/"
				target="_blank"
				rel="noopener noreferrer"
			>
				<article>
					<p class="essay__meta"><span>Forbes</span><span>Feb 25, 2026</span></p>
					<h3>Taste: The Most Valuable Skill In The New World AI Economy</h3>
					<p class="essay__dek">As AI commoditizes execution, judgment and taste — knowing what is worth building — become the scarce, defining skill.</p>
					<span class="essay__go">Read on Forbes</span>
				</article>
			</a>

			<div class="writing__side">
				<a class="essay ruled-row" href="https://x.com/alexsheppert/status/1944538619924070721" target="_blank" rel="noopener noreferrer">
					<article>
						<p class="essay__meta"><span>AI Philosophy</span><span>Jul 13, 2025</span></p>
						<h3>On Artificial Intelligence and Sentience</h3>
						<p class="essay__dek">Where consciousness and sentience might diverge in AI, and why the distinction matters.</p>
						<span class="essay__go">Read on X</span>
					</article>
				</a>

				<a class="essay ruled-row" href="https://x.com/alexsheppert/status/1951012784139010223" target="_blank" rel="noopener noreferrer">
					<article>
						<p class="essay__meta"><span>Healthcare AI</span><span>Jul 31, 2025</span></p>
						<h3>The Silent AI Arms Race Between Insurance Companies and Doctors</h3>
						<p class="essay__dek">How AI is being deployed by insurers and clinicians around documentation, coding, and reimbursement.</p>
						<span class="essay__go">Read on X</span>
					</article>
				</a>
			</div>
		</div>

		<p class="writing__all"><a class="tlink" href="/blog">View all writings</a></p>
	</section>
</main>

<style>
	/* ---------- Hero ---------- */

	/* The 53vw floor keeps the plate tall enough for the whole figure, hair to
	   shoes, on short laptop windows. */
	.hero {
		display: grid;
		grid-template-columns: 58fr 42fr;
		min-height: max(calc(100svh - var(--nav-h)), 53vw);
		border-bottom: 1px solid var(--rule);
	}

	/* Identity block sits just above true centre. */
	.hero__field {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
		padding-block: 32px calc(32px + 9svh);
	}

	.hero__copy {
		container-type: inline-size;
		padding: 0 clamp(20px, 2vw, 32px) 0 var(--edge);
	}

	.hero__title {
		/* Capped by the column so the one-line name always fits its measure. */
		font-family: var(--display);
		font-size: min(6.6rem, 12.4cqw);
		font-weight: 400;
		letter-spacing: -0.02em;
		line-height: 1;
		white-space: nowrap;
	}

	.hero__creds {
		color: var(--ink-2);
		font-family: var(--body);
		font-size: 0.36em;
		font-weight: 400;
		letter-spacing: -0.01em;
	}

	/* Prefix and phrases share one face, size, line height and baseline. The
	   underline is a separate stroke just below the slot the phrases slide in. */
	.role-line {
		position: relative;
		margin: clamp(18px, 2.6vh, 28px) 0 0;
		color: var(--ink);
		font-family: var(--body);
		font-size: clamp(1.1rem, 1.55vw, 1.42rem);
		font-weight: 500;
		line-height: 1.35;
		white-space: nowrap;
	}

	.role-prefix,
	.role-value {
		display: inline-block;
		vertical-align: baseline;
	}

	.role-prefix {
		color: var(--ink-2);
		white-space: pre;
	}

	.role-value {
		position: relative;
	}

	/* All phrases share one grid cell, so the slot is a fixed size and nothing
	   around it moves. A grid keeps its text baseline when it clips. */
	.role-slot {
		display: inline-grid;
		margin-block: -0.14em;
		overflow: hidden;
		vertical-align: baseline;
	}

	/* The padding is descender room, and part of the box, so a 105% slide always
	   clears the slot. */
	.role-phrase {
		grid-area: 1 / 1;
		justify-self: start;
		padding-block: 0.14em;
		visibility: hidden;
	}

	.role-phrase.is-current,
	.role-phrase.is-leaving {
		visibility: visible;
	}

	.role-phrase.is-entering {
		animation: role-enter 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.role-phrase.is-leaving {
		animation: role-leave 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@keyframes role-enter {
		from {
			transform: translateY(105%);
		}
		to {
			transform: translateY(0);
		}
	}

	@keyframes role-leave {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(-105%);
		}
	}

	.role-rule {
		position: absolute;
		bottom: -5px;
		left: 0;
		width: 100%;
		height: 2px;
		overflow: hidden;
		background: var(--accent);
		transition: width 420ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	/* A soft highlight crosses the stroke once as the new phrase seats. */
	.role-sheen {
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, transparent 20%, rgba(243, 244, 242, 0.5) 50%, transparent 80%);
		transform: translateX(-100%);
		animation: role-sheen 420ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes role-sheen {
		to {
			transform: translateX(100%);
		}
	}

	/* One solid button; everything else is a plain underlined link. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 28px;
		margin-top: clamp(32px, 4.8vh, 46px);
	}

	.hero__actions .btn {
		min-height: 48px;
		padding-inline: 28px;
	}

	.hero__link {
		display: inline-block;
		line-height: 44px;
		color: var(--ink);
		font-size: 0.95rem;
		font-weight: 500;
		text-decoration-color: rgba(18, 21, 25, 0.3);
		text-underline-offset: 0.42em;
		white-space: nowrap;
	}

	.hero__link:hover,
	.hero__link:focus-visible {
		text-decoration-color: var(--accent);
		text-decoration-thickness: 1px;
	}

	.hero__link--arrow::after {
		content: '\2192';
		/* inline-block keeps the link's underline off the arrow */
		display: inline-block;
		margin-left: 0.45em;
		transition: transform 260ms var(--ease);
	}

	.hero__link--arrow:hover::after {
		transform: translateX(4px);
	}

	/* Too narrow for one row: patients get their own ruled line below. */
	@container (max-width: 560px) {
		.hero__link--arrow {
			flex-basis: 100%;
			margin-top: 14px;
			padding-top: 8px;
			border-top: 1px solid var(--rule);
		}
	}

	/* Opening sequence: the plate opens from a slight inset while the print
	   settles, and the name, role and actions rise in turn. CSS only, so the
	   final state never waits on scripting. */
	.hero__title,
	.role-line,
	.hero__actions {
		animation: hero-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}

	.role-line {
		animation-delay: 90ms;
	}

	.hero__actions {
		animation-delay: 180ms;
	}

	@keyframes hero-rise {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}

	@keyframes plate-open {
		from {
			clip-path: inset(7% 7% 7% 7%);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	/* Portrait plate */
	.hero__plate {
		animation: plate-open 950ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
		--py: 0;
		position: relative;
		background: #0f100f;
	}

	.hero__print {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}

	/* The print overhangs the top by exactly the parallax travel, so the drift
	   never uncovers the plate. Anchored to the floor: the shoes keep the
	   photograph's own ground beneath them. */
	.hero__print img {
		position: absolute;
		inset: -14px 0 auto;
		width: 100%;
		max-width: none;
		height: calc(100% + 14px);
		object-fit: cover;
		object-position: 50% 100%;
		filter: brightness(1.07) contrast(1.05);
		transform: translate3d(0, calc(var(--py) * 14px), 0);
		animation: print-settle 950ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}

	@keyframes print-settle {
		from {
			scale: 1.04;
		}
		to {
			scale: 1;
		}
	}

	/* Ultrawide windows cannot hold the full figure: keep the head, crop the legs. */
	@media (min-width: 860px) and (min-aspect-ratio: 9/4) {
		.hero {
			min-height: calc(100svh - var(--nav-h));
		}

		.hero__print img {
			object-position: 50% 16%;
		}
	}

	/* ---------- Section headers (About, Recent Recognition, Writing) ---------- */

	.section-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px 40px;
		padding-bottom: clamp(16px, 1.8vw, 24px);
	}

	/* Editorial scale: the hero name stays the one display-size line. */
	.section-title {
		font-family: var(--display);
		font-size: clamp(2.5rem, 4vw, 3.6rem);
		font-weight: 400;
		letter-spacing: -0.015em;
		line-height: 1;
	}

	.section-head p {
		max-width: 36ch;
		margin: 0;
	}

	.rule--plate {
		background: var(--plate-underline);
	}

	:global(.js) .rule--plate {
		transition: transform 750ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	/* ---------- About ---------- */

	.about {
		padding-block: clamp(48px, 5.2vw, 80px);
	}

	.about__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		align-items: start;
		padding-top: clamp(24px, 2.6vw, 40px);
	}

	.about__left {
		grid-column: 1 / span 4;
	}

	.about__right {
		container-type: inline-size;
		grid-column: 6 / -1;
	}

	.about__frame {
		overflow: hidden;
		background: var(--pressed);
	}

	.about__photo {
		width: 100%;
	}

	.thesis {
		margin: 0;
		color: var(--ink);
		font-family: var(--serif);
		font-size: clamp(1.34rem, 2.26vw, 2.03rem);
		font-weight: 400;
		letter-spacing: -0.012em;
		line-height: 1.34;
		text-wrap: pretty;
	}

	.thesis__fix {
		white-space: nowrap;
		padding-bottom: 0.08em;
		background-image: linear-gradient(var(--ink), var(--ink));
		background-repeat: no-repeat;
		background-position: 0 100%;
		background-size: 100% 1px;
	}

	:global(.js) .thesis .thesis__fix {
		background-size: 0% 1px;
		transition: background-size 1000ms var(--ease) 450ms;
	}

	:global(.js) .thesis:global(.in) .thesis__fix {
		background-size: 100% 1px;
	}

	.about__right .rule {
		margin-top: clamp(32px, 4vw, 56px);
	}

	.about__body {
		max-width: 68ch;
		padding-top: clamp(22px, 2.4vw, 32px);
	}

	.about__index {
		margin-top: clamp(24px, 2.6vw, 36px);
	}

	/* Facts pair up where the column allows, keeping the table short beside the portrait. */
	@container (min-width: 520px) {
		.about__index {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: clamp(16px, 2vw, 32px);
		}

		.about__index > div {
			grid-template-columns: 5.6rem minmax(0, 1fr);
			column-gap: 12px;
		}

		.about__index > div:nth-last-child(2) {
			border-bottom: 1px solid var(--rule);
		}
	}

	/* ---------- Recognition ---------- */

	.recognition__plate {
		padding-block: clamp(48px, 5.2vw, 80px);
	}

	.recognition__grid {
		display: grid;
		grid-template-columns: 62fr 38fr;
		column-gap: clamp(28px, 4.4vw, 72px);
		align-items: start;
		padding-top: clamp(24px, 2.6vw, 40px);
	}

	.stage {
		margin: 0;
		min-width: 0;
	}

	.stage__frame {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: #0b0d10;
	}

	.stage__print,
	.stage__print img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.stage__print img {
		object-fit: cover;
	}

	/* The wide print stays solid underneath, so the dissolve never dips to black. */
	.stage__close {
		opacity: 0;
		transition: opacity 480ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.is-close .stage__close {
		opacity: 1;
	}

	.stage__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 24px;
		margin-top: 8px;
	}

	.stage__switch {
		display: inline-flex;
		gap: 26px;
	}

	.stage__switch button {
		position: relative;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--on-plate-2);
		font-family: var(--serif);
		font-size: 1rem;
		font-style: italic;
		white-space: nowrap;
		cursor: pointer;
		transition: color 240ms ease;
	}

	/* Leaves to the right, arrives from the left. */
	.stage__switch button::after {
		content: '';
		position: absolute;
		inset: auto 0 7px;
		height: 2px;
		background: var(--accent-on-plate);
		transform: scaleX(0);
		transform-origin: 100% 50%;
		transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.stage__switch button:hover,
	.stage__switch button[aria-pressed='true'] {
		color: var(--on-plate);
	}

	.stage__switch button[aria-pressed='true']::after {
		transform: scaleX(1);
		transform-origin: 0 50%;
	}

	.stage__switch button:focus-visible {
		outline-color: var(--on-plate);
	}

	.stage__caption {
		margin: 0;
		color: var(--on-plate-2);
		font-size: 0.88rem;
	}

	.recognition__title {
		font-family: var(--serif);
		font-size: clamp(1.75rem, 2.5vw, 2.25rem);
		font-weight: 400;
		font-variant-numeric: lining-nums;
		letter-spacing: -0.015em;
		line-height: 1.2;
		/* Trim the half-leading so the cap line meets the top of the photo. */
		margin-top: -0.1em;
	}

	.recognition__rule {
		display: block;
		width: 64px;
		height: 1px;
		margin: clamp(22px, 2.6vw, 34px) 0;
		background: var(--plate-underline);
		transform-origin: 0 50%;
	}

	.recognition__links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 28px;
		margin-top: 26px;
	}

	.honors {
		padding-block: clamp(32px, 3.4vw, 52px) clamp(40px, 4vw, 60px);
	}

	/* An open ledger: source, honor, link, one row each, divided only by
	   fine horizontal rules. */
	.honor-list {
		border-top: 1px solid var(--rule);
	}

	.honor {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 6fr) minmax(0, 2fr);
		column-gap: clamp(16px, 2vw, 32px);
		align-items: baseline;
		padding-block: clamp(20px, 2vw, 26px);
		border-bottom: 1px solid var(--rule);
	}

	.honor__kicker {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.88rem;
		font-weight: 600;
		line-height: 1.4;
	}

	.honor__title {
		font-family: var(--serif);
		font-size: clamp(1.14rem, 1.5vw, 1.36rem);
		font-weight: 400;
		font-variant-numeric: lining-nums;
		letter-spacing: -0.008em;
		line-height: 1.32;
		text-wrap: pretty;
	}

	.honor__main p {
		margin: 6px 0 0;
		font-size: 0.98rem;
	}

	.honor > .tlink {
		justify-self: end;
		font-size: 0.95rem;
		white-space: nowrap;
	}

	.honors__more {
		margin-top: 28px;
	}

	/* ---------- Writing ---------- */

	.writing {
		padding-block: clamp(24px, 2.6vw, 40px) clamp(52px, 5.6vw, 84px);
	}

	.writing__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
	}

	.essay {
		display: block;
		color: inherit;
		text-decoration: none;
	}

	.essay:hover {
		color: inherit;
	}

	.essay h3 {
		font-family: var(--serif);
		font-size: clamp(1.25rem, 1.7vw, 1.55rem);
		font-weight: 400;
		letter-spacing: -0.01em;
		line-height: 1.28;
	}

	.essay:hover h3,
	.essay:focus-visible h3 {
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.16em;
	}

	.essay__meta {
		display: flex;
		gap: 0.9em;
		margin: 0 0 14px;
		color: var(--ink-2);
		font-size: 0.88rem;
		font-weight: 600;
	}

	.essay__meta span:first-child {
		color: var(--ink);
	}

	.essay__dek {
		margin: 12px 0 0;
		max-width: 52ch;
	}

	.essay__go {
		display: inline-flex;
		gap: 0.45em;
		margin-top: 16px;
		color: var(--ink);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.essay__go::after {
		content: '\2197';
		transition: transform 260ms var(--ease);
	}

	.essay:hover .essay__go::after,
	.essay:focus-visible .essay__go::after {
		transform: translateX(4px);
	}

	.essay--lead {
		grid-column: 1 / span 7;
		padding: clamp(26px, 3.2vw, 44px) clamp(16px, 2.6vw, 40px) clamp(30px, 3.6vw, 52px) 0;
	}

	.essay--lead h3 {
		font-size: clamp(1.85rem, 3.3vw, 2.95rem);
		letter-spacing: -0.02em;
		line-height: 1.14;
	}

	.essay--lead .essay__dek {
		margin-top: 20px;
		max-width: 44ch;
		font-size: clamp(1.05rem, 1.3vw, 1.2rem);
		line-height: 1.5;
	}

	.writing__side {
		grid-column: 8 / -1;
		border-left: 1px solid var(--rule);
	}

	.writing__side .essay {
		padding: clamp(24px, 2.8vw, 36px) 0 clamp(24px, 2.8vw, 36px) clamp(18px, 2.4vw, 36px);
	}

	.writing__side .essay + .essay {
		border-top: 1px solid var(--rule);
	}

	.writing__all {
		margin: 0;
		padding-top: 26px;
		border-top: 1px solid var(--rule);
	}

	/* ---------- Tablet & mobile ---------- */

	@media (max-width: 859px) {
		.hero {
			display: flex;
			flex-direction: column;
			min-height: 0;
		}

		/* Above the hair down to the jacket hem. No parallax at this size. */
		.hero__plate {
			order: -1;
			flex: none;
			height: clamp(230px, 38svh, 400px);
		}

		.hero__print img {
			inset: 0;
			height: 100%;
			object-position: 50% 16%;
			transform: none;
		}

		.hero__field {
			padding-block: clamp(26px, 7vw, 44px) clamp(28px, 7.4vw, 48px);
		}

		.hero__copy {
			padding-inline: var(--edge);
		}

		.role-line {
			font-size: clamp(0.88rem, 4vw, 1.42rem);
		}

		.hero__actions {
			gap: 4px 24px;
			margin-top: 28px;
		}

		.honor {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 8px;
		}

		.honor > .tlink {
			justify-self: start;
			margin-top: 4px;
		}

		.about__right {
			grid-column: 5 / -1;
		}

		.recognition__grid {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 36px;
		}

		.essay--lead,
		.writing__side {
			grid-column: 1 / -1;
		}

		.essay--lead {
			padding-right: 0;
		}

		.writing__side {
			border-left: 0;
			border-top: 1px solid var(--rule);
		}

		.writing__side .essay {
			padding-left: 0;
		}
	}

	@media (max-width: 639px) {
		.hero__title {
			font-size: clamp(2.6rem, 14vw, 4.6rem);
		}

		.hero__creds {
			display: block;
			margin-top: 0.5em;
		}

		.hero__comma {
			display: none;
		}

		.about__left,
		.about__right {
			grid-column: 1 / -1;
		}

		.about__right {
			margin-top: 32px;
		}

		.stage__bar {
			flex-direction: column;
			align-items: flex-start;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero__title,
		.role-line,
		.hero__actions,
		.hero__plate {
			animation: none;
		}

		.hero__print img {
			animation: none;
			transform: none;
		}
	}
</style>
