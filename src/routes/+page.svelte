<script>
	import { onMount, onDestroy } from 'svelte';
	import { person, jsonLdScript } from '$lib/seo/person.js';
	import { reveal } from '$lib/actions/reveal.js';
	import KineticRibbon from '$lib/components/KineticRibbon.svelte';

	const roles = [
		'Physician building AI for healthcare',
		'Clinical AI researcher',
		'Healthcare technology founder',
		'Physician-engineer'
	];

	let roleIndex = 0;
	let activeRole = roles[0];
	let roleEl;
	let roleTimer;

	let stageView = 'wide';

	let hero;
	let plate;
	let parallaxFrame = 0;
	let reducedMotion = false;

	// Atomic swap: one text node is replaced in place, so a complete phrase is
	// on the baseline in every frame and the underline (painted by the same
	// span) is always exactly as wide as the phrase. The swap is marked by a
	// cobalt wash that sweeps across the new phrase and recedes while the text
	// settles from cobalt to ink; opacity is never touched. The kinetic field
	// morphs to the role's geometry on the same tick.
	const UNDERLINE = '100% 2.5px';
	const rolePulse = [
		{ offset: 0, color: '#1652e0', backgroundSize: `${UNDERLINE}, 0% 100%`, backgroundPosition: '0 100%, 0 0' },
		{ offset: 0.4, color: '#1652e0', backgroundSize: `${UNDERLINE}, 100% 100%`, backgroundPosition: '0 100%, 0 0' },
		{ offset: 0.401, color: '#1652e0', backgroundSize: `${UNDERLINE}, 100% 100%`, backgroundPosition: '0 100%, 100% 0' },
		{ offset: 1, color: '#121519', backgroundSize: `${UNDERLINE}, 0% 100%`, backgroundPosition: '0 100%, 100% 0' }
	];

	function nextRole() {
		roleIndex = (roleIndex + 1) % roles.length;
		activeRole = roles[roleIndex];
		roleEl?.animate?.(rolePulse, { duration: 1150, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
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
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reducedMotion) return;

		roleTimer = setInterval(nextRole, 3400);
		window.addEventListener('scroll', onScroll, { passive: true });
		applyParallax();
	});

	onDestroy(() => {
		clearInterval(roleTimer);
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
			<div class="hero__channel">
				<KineticRibbon variant="field" seed={0.4} phase={roleIndex} />
			</div>

			<div class="hero__copy">
				<h1 class="hero__title">
					<span class="hero__name">Alex Sheppert</span><span class="hero__creds"
						><span class="hero__comma">, </span>DO, PhD, MBA</span
					>
				</h1>

				<p class="role-line">
					<span class="role-prefix">I'm a </span><span class="role-value" aria-live="polite" bind:this={roleEl}
						>{activeRole}</span
					>
				</p>

				<div class="hero__actions">
					<a href="/contact" class="btn btn--solid">Work with me</a>
					<a href="/resume" class="btn">Resume</a>
					<a href="/blog" class="btn">Writing</a>
					<a href="/patients" class="hero__quiet">For current patients</a>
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
				<img
					class="about__photo"
					src="/assets/img/headshot-clinical.jpg"
					alt="Alex Sheppert in a white coat at the clinic"
					width="933"
					height="1400"
					loading="lazy"
					decoding="async"
				/>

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

			<div class="about__right">
				<p class="thesis" use:reveal>
					Most AI in healthcare fails because it's built by people who don't understand clinical reality. Most healthcare innovation fails because it's designed by people who don't understand AI.
					<span class="thesis__fix">I'm working to fix that.</span>
				</p>

				<hr class="rule rv-rule" use:reveal />

				<div class="about__story">
					<div class="about__lead">
						<h3>Physician-Engineer</h3>
						<p>Physician-engineer building AI systems that solve real clinical problems.</p>
					</div>
					<div class="about__body">
						<p>
							I completed my DO and PhD simultaneously while building <a href="https://maticinside.ai/">Matic Inside</a>, a clinical AI company now helping physicians across the US reduce documentation burden. My research focuses on optimizing machine learning models and helping them generalize to clinical settings.
						</p>
						<p>
							<strong>Currently:</strong> Internal Medicine resident at Salmon Creek, researching machine learning robustness in clinical applications, and advising healthcare AI startups from a technical standpoint.
						</p>
					</div>
				</div>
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
					<div class="stage__frame" class:is-close={stageView === 'close'}>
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
				<article class="honor rv-fade" use:reveal>
					<p class="honor__kicker">D CEO · 2027 Dallas 500</p>
					<div class="honor__main">
						<h3 class="honor__title">Emerging Leader, D&nbsp;CEO 2027 Dallas 500</h3>
						<p>I was also named an Emerging Leader on D&nbsp;CEO's 2027 Dallas 500.</p>
					</div>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/11/d-ceo-releases-the-2027-dallas-500/" target="_blank" rel="noopener noreferrer">Dallas 500</a>
				</article>

				<article class="honor rv-fade" style="--rv-delay: 60ms" use:reveal>
					<p class="honor__kicker">D CEO · Innovation Awards 2027</p>
					<div class="honor__main">
						<h3 class="honor__title">Finalist, Emerging Leader of the Year, D&nbsp;CEO 2027 Innovation Awards</h3>
					</div>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/10/finalists-announced-d-ceos-innovation-awards-2027/" target="_blank" rel="noopener noreferrer">Finalists announcement</a>
				</article>

				<article class="honor rv-fade" style="--rv-delay: 120ms" use:reveal>
					<p class="honor__kicker">Invited talk · athenahealth Thrive 2026</p>
					<div class="honor__main">
						<h3 class="honor__title">“Unlocking athenahealth APIs to Power AI-Native Care”</h3>
						<p>athenahealth Thrive (with M. Jordon Brooks, Catalyst Health Group), 2026.</p>
					</div>
					<a class="tlink tlink--out" href="https://www.linkedin.com/posts/maticinside_m-jordon-brooks-svp-product-solutions-at-activity-7525937950765895681-HbZ8" target="_blank" rel="noopener noreferrer">Thrive talk</a>
				</article>

				<article class="honor rv-fade" style="--rv-delay: 180ms" use:reveal>
					<p class="honor__kicker">U.S. Patent 12,659,181 · June 16, 2026</p>
					<div class="honor__main">
						<h3 class="honor__title">“Method and process for the secure external validation of blockchain addresses using a computer program”</h3>
					</div>
					<a class="tlink tlink--out" href="https://patentsgazette.uspto.gov/week24/OG/html/1547-3/US12659181-20260616.html" target="_blank" rel="noopener noreferrer">USPTO Official Gazette</a>
				</article>
			</div>

			<p class="honors__more"><a class="tlink" href="/resume#honors">Full honors and publications on the resume</a></p>
		</div>
	</section>

	<!-- ======= Writing: featured lead + editorial columns ======= -->
	<section id="blog" class="writing wrap">
		<div class="writing__horizon">
			<KineticRibbon variant="echo" height={72} seed={4.1} />
		</div>

		<header class="section-head">
			<h2 class="section-title rv-rise" use:reveal>Writing</h2>
			<p>Short reads on clinical informatics, AI research, and building real-world products.</p>
		</header>
		<hr class="rule rule--ink rv-rule" use:reveal />

		<div class="writing__grid">
			<a
				class="essay essay--lead"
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
				<a class="essay" href="https://x.com/alexsheppert/status/1944538619924070721" target="_blank" rel="noopener noreferrer">
					<article>
						<p class="essay__meta"><span>AI Philosophy</span><span>Jul 13, 2025</span></p>
						<h3>On Artificial Intelligence and Sentience</h3>
						<p class="essay__dek">Where consciousness and sentience might diverge in AI, and why the distinction matters.</p>
						<span class="essay__go">Read on X</span>
					</article>
				</a>

				<a class="essay" href="https://x.com/alexsheppert/status/1951012784139010223" target="_blank" rel="noopener noreferrer">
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

	.hero {
		display: grid;
		grid-template-columns: 58fr 42fr;
		min-height: calc(100svh - var(--nav-h));
		border-bottom: 1px solid var(--rule);
	}

	.hero__field {
		display: grid;
		grid-template-rows: auto 1fr;
		min-width: 0;
	}

	/* The kinetic manifold opens the column and runs straight into the identity
	   block: one stone field, no divider between them. */
	.hero__channel {
		height: clamp(220px, 27svh, 250px);
	}

	/* Centred under the manifold with a deeper floor, so the gap from the last
	   contour to the name matches the gap from the actions to the fold. */
	.hero__copy {
		container-type: inline-size;
		align-self: center;
		padding: clamp(20px, 3svh, 36px) clamp(20px, 2vw, 32px) clamp(48px, 8svh, 84px) var(--edge);
	}

	.hero__title {
		/* Capped by the column so the one-line name always fits its measure. */
		font-size: min(clamp(2.05rem, 4.6vw, 5.2rem), 9cqw);
		font-weight: 800;
		line-height: 1;
		white-space: nowrap;
	}

	.hero__creds {
		color: #535b68;
		font-size: 0.56em;
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	/* One paragraph, two inline spans on a shared baseline. The underline is
	   painted by the phrase span itself, so it is exactly as wide as the text. */
	.role-line {
		margin: clamp(18px, 2.4vh, 28px) 0 0;
		color: var(--ink);
		font-family: var(--body);
		font-size: clamp(1.1rem, 1.55vw, 1.42rem);
		font-weight: 500;
		line-height: 1.35;
		white-space: nowrap;
	}

	.role-prefix {
		color: var(--ink-2);
		white-space: pre;
	}

	.role-value {
		padding-bottom: 5px;
		color: var(--ink);
		/* Layer 1 is the underline; layer 2 is the swap wash, at rest zero wide. */
		background-image:
			linear-gradient(var(--accent), var(--accent)),
			linear-gradient(rgba(22, 82, 224, 0.13), rgba(22, 82, 224, 0.13));
		background-repeat: no-repeat;
		background-position:
			0 100%,
			0 0;
		background-size:
			100% 2.5px,
			0% 100%;
	}

	/* One solid, two hairline outlines, one quiet text link: each sized to its
	   label and set on the name's left edge. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: clamp(28px, 4.4vh, 44px);
	}

	.hero__actions .btn {
		flex: 0 0 auto;
		min-height: 46px;
		padding-inline: 22px;
		border-color: rgba(18, 21, 25, 0.34);
		font-size: 0.95rem;
		transition:
			color 260ms ease,
			border-color 260ms ease;
	}

	.hero__actions .btn:not(.btn--solid)::before {
		background: rgba(18, 21, 25, 0.07);
	}

	.hero__actions .btn:not(.btn--solid):hover,
	.hero__actions .btn:not(.btn--solid):focus-visible {
		border-color: var(--ink);
		color: var(--ink);
	}

	.hero__actions .btn--solid {
		padding-inline: 26px;
		border-color: #111214;
	}

	.hero__actions .btn--solid::before {
		background: #111214;
	}

	.hero__actions .btn--solid:hover,
	.hero__actions .btn--solid:focus-visible {
		border-color: var(--accent);
	}

	.hero__quiet {
		display: inline-flex;
		align-items: center;
		gap: 0.45em;
		min-height: 46px;
		margin-left: 14px;
		color: var(--ink-2);
		font-size: 0.93rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
	}

	.hero__quiet::after {
		content: '\2192';
		color: var(--accent);
		transition: transform 260ms var(--ease);
	}

	.hero__quiet:hover {
		color: var(--ink);
	}

	.hero__quiet:hover::after {
		transform: translateX(4px);
	}

	/* Portrait plate: one hairline, then the print directly against it. */
	.hero__plate {
		--py: 0;
		display: grid;
		border-left: 1px solid var(--rule-strong);
		background: #0c0e11;
	}

	.hero__print {
		position: relative;
		overflow: hidden;
		container-type: size;
		background: #0c0e11;
	}

	/* The figure is placed from the floor up: the shoe line sits 93.9% down the
	   photograph, so this leaves 32px of studio ground beneath it. */
	.hero__print img {
		--fig-h: max(106cqh, 141cqw);
		position: absolute;
		left: 50%;
		bottom: calc(32px - 0.061 * var(--fig-h));
		width: auto;
		max-width: none;
		height: var(--fig-h);
		aspect-ratio: 1600 / 2249;
		filter: brightness(1.07) contrast(1.05);
		transform: translate3d(-50%, calc(var(--py) * 22px), 0);
		will-change: transform;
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
		font-size: clamp(2rem, 2.9vw, 2.5rem);
		font-weight: 700;
		line-height: 1.05;
	}

	.section-head p {
		max-width: 36ch;
		margin: 0;
	}

	.rule--plate {
		background: rgba(236, 234, 228, 0.55);
	}

	/* ---------- About ---------- */

	.about {
		padding-block: clamp(64px, 9vw, 132px);
	}

	.about__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		align-items: start;
		padding-top: clamp(28px, 3.6vw, 52px);
	}

	.about__left {
		grid-column: 1 / span 4;
	}

	.about__right {
		grid-column: 6 / -1;
	}

	.about__photo {
		width: 100%;
		background: var(--pressed);
	}

	.about__index {
		margin-top: 22px;
	}

	.thesis {
		margin: 0;
		color: var(--ink);
		font-family: var(--display);
		max-width: 34em;
		font-size: clamp(1.5rem, 2vw, 1.75rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.3;
		text-wrap: balance;
	}

	.thesis__fix {
		white-space: nowrap;
		padding-bottom: 0.08em;
		background-image: linear-gradient(var(--accent), var(--accent));
		background-repeat: no-repeat;
		background-position: 0 100%;
		background-size: 100% 2px;
	}

	:global(.js) .thesis .thesis__fix {
		background-size: 0% 2px;
		transition: background-size 1000ms var(--ease) 450ms;
	}

	:global(.js) .thesis:global(.in) .thesis__fix {
		background-size: 100% 2px;
	}

	.about__right .rule {
		margin-top: clamp(32px, 4vw, 56px);
	}

	.about__story {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
		column-gap: clamp(16px, 2vw, 32px);
		row-gap: 20px;
		padding-top: clamp(22px, 2.4vw, 32px);
	}

	.about__lead h3 {
		font-size: 1.18rem;
		letter-spacing: -0.02em;
	}

	.about__lead p {
		margin-top: 8px;
		color: var(--muted);
		font-size: 0.96rem;
		line-height: 1.5;
	}

	/* ---------- Recognition ---------- */

	.recognition__plate {
		padding-block: clamp(48px, 7.5vw, 112px);
	}

	.recognition__grid {
		display: grid;
		grid-template-columns: 62fr 38fr;
		column-gap: clamp(28px, 4.4vw, 72px);
		align-items: end;
		padding-top: clamp(28px, 3.6vw, 52px);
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

	.stage__frame img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 1100ms var(--ease);
	}

	.stage__close {
		clip-path: inset(0 100% 0 0);
		transform: scale(1.05);
		transition:
			clip-path 900ms var(--ease),
			transform 1100ms var(--ease) !important;
	}

	.stage__frame.is-close .stage__close {
		clip-path: inset(0 0 0 0);
		transform: none;
	}

	.stage__frame.is-close img:not(.stage__close) {
		transform: scale(1.05);
	}

	.stage__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 24px;
		margin-top: 16px;
	}

	.stage__switch {
		display: inline-flex;
		border: 1px solid var(--plate-rule);
	}

	.stage__switch button {
		min-height: 40px;
		padding: 0 16px;
		border: 0;
		border-radius: 0;
		background: transparent;
		color: var(--on-plate-2);
		font-family: var(--body);
		font-size: 0.88rem;
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 240ms ease,
			color 240ms ease;
	}

	.stage__switch button + button {
		border-left: 1px solid var(--plate-rule);
	}

	.stage__switch button:hover {
		color: var(--on-plate);
	}

	.stage__switch button[aria-pressed='true'] {
		background: var(--on-plate);
		color: var(--ink);
	}

	.stage__switch button:focus-visible {
		outline-color: var(--on-plate);
	}

	.stage__caption {
		margin: 0;
		color: var(--on-plate-2);
		font-size: 0.88rem;
	}

	.recognition__text {
		padding-bottom: 56px;
	}

	.recognition__title {
		font-size: clamp(1.6rem, 2.4vw, 2.2rem);
		font-weight: 700;
		line-height: 1.08;
	}

	.recognition__rule {
		display: block;
		width: 64px;
		height: 2px;
		margin: clamp(22px, 2.6vw, 34px) 0;
		background: var(--oxide);
		transform-origin: 0 50%;
	}

	.recognition__links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 28px;
		margin-top: 26px;
	}

	.honors {
		padding-block: clamp(40px, 5.5vw, 80px) clamp(64px, 9vw, 128px);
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
		color: var(--oxide);
		font-size: 0.88rem;
		font-weight: 600;
		line-height: 1.4;
	}

	.honor__title {
		font-size: clamp(1.1rem, 1.45vw, 1.3rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.24;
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
		padding-block: 0 clamp(64px, 9vw, 128px);
	}

	/* The single echo of the hero field: a quiet horizon above the section. */
	.writing__horizon {
		margin-bottom: clamp(40px, 5.4vw, 76px);
		border-top: 1px solid var(--rule);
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
		font-size: clamp(1.2rem, 1.7vw, 1.5rem);
		letter-spacing: -0.022em;
		line-height: 1.16;
		transition: color 200ms ease;
	}

	.essay:hover h3,
	.essay:focus-visible h3 {
		color: var(--accent);
	}

	.essay__meta {
		display: flex;
		gap: 0.9em;
		margin: 0 0 14px;
		color: var(--muted);
		font-size: 0.88rem;
		font-weight: 600;
	}

	.essay__meta span:first-child {
		color: var(--accent);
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

	.essay:hover .essay__go::after {
		transform: translate(2px, -2px);
	}

	.essay--lead {
		grid-column: 1 / span 7;
		padding: clamp(26px, 3.2vw, 44px) clamp(16px, 2.6vw, 40px) clamp(30px, 3.6vw, 52px) 0;
	}

	.essay--lead h3 {
		font-size: clamp(1.7rem, 2.9vw, 2.6rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.04;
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

	/* Narrow desktop columns: the quiet link takes its own line rather than
	   wrapping with an indent. */
	@media (max-width: 1199px) {
		.hero__quiet {
			flex-basis: 100%;
			margin-left: 0;
		}
	}

	/* ---------- Tablet & mobile ---------- */

	@media (max-width: 859px) {
		.hero {
			display: flex;
			flex-direction: column;
			min-height: 0;
		}

		.hero__plate {
			order: -1;
			height: 30svh;
			min-height: 220px;
			border-left: 0;
		}

		/* Head-and-shoulders crop with clear headroom above the hair. */
		.hero__print img {
			--fig-h: max(230cqh, 141cqw);
			top: calc(-0.085 * var(--fig-h));
			bottom: auto;
		}

		.hero__field {
			display: flex;
			flex-direction: column;
		}

		.hero__channel {
			order: 2;
			height: 132px;
		}

		.hero__copy {
			align-self: stretch;
			padding: clamp(24px, 6.2vw, 40px) var(--edge) clamp(8px, 2.4vw, 20px);
		}

		.hero__title {
			font-size: clamp(2.2rem, 7.2vw, 3.6rem);
		}

		.role-line {
			font-size: clamp(0.88rem, 3.65vw, 1.42rem);
		}

		.hero__actions {
			gap: 8px;
			margin-top: 24px;
		}

		.hero__actions .btn,
		.hero__actions .btn--solid {
			padding-inline: clamp(12px, 4.1vw, 22px);
			font-size: clamp(0.86rem, 3.6vw, 0.95rem);
		}

		/* The quiet link takes its own line under the three buttons. */
		.hero__quiet {
			min-height: 44px;
		}

		.honor {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 8px;
		}

		.honor > .tlink {
			justify-self: start;
			margin-top: 4px;
		}

		.about__left,
		.about__right {
			grid-column: 1 / -1;
		}

		.about__left {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: clamp(16px, 4vw, 32px);
			align-items: end;
		}

		.about__index {
			margin-top: 0;
		}

		.about__right {
			margin-top: 44px;
		}

		.recognition__grid {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 36px;
		}

		.recognition__text {
			padding-bottom: 0;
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
			font-size: clamp(2.35rem, 11.6vw, 3.6rem);
			white-space: normal;
		}

		.hero__creds {
			display: block;
			margin-top: 0.28em;
		}

		.hero__comma {
			display: none;
		}

		.about__left {
			display: block;
		}

		.about__index {
			margin-top: 20px;
		}

		.about__story {
			grid-template-columns: minmax(0, 1fr);
		}

		.stage__bar {
			flex-direction: column;
			align-items: flex-start;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero__print img {
			transform: translate3d(-50%, 0, 0);
		}
	}
</style>
