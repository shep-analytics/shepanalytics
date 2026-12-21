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
	let roleLeaving = false;
	let roleTimer;
	let roleSwapTimer;

	let stageView = 'wide';

	let hero;
	let plate;
	let parallaxFrame = 0;
	let reducedMotion = false;

	function nextRole() {
		roleLeaving = true;
		roleSwapTimer = setTimeout(() => {
			roleIndex = (roleIndex + 1) % roles.length;
			activeRole = roles[roleIndex];
			roleLeaving = false;
		}, 300);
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
		clearTimeout(roleSwapTimer);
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
				<KineticRibbon height={84} lines={9} seed={0.4} />
			</div>

			<div class="hero__copy">
				<h1 class="hero__title">
					<span class="hero__name">Alex Sheppert</span><span class="hero__creds"
						><span class="hero__comma">, </span>DO, PhD, MBA</span
					>
				</h1>

				<p class="role-line">
					<span class="role-prefix">I'm a </span><span
						class="role-value"
						class:leaving={roleLeaving}
						aria-live="polite">{#key activeRole}<span class="role-text">{activeRole}</span>{/key}</span
					>
				</p>

				<div class="hero__actions">
					<a href="/blog" class="btn">Blog</a>
					<a href="/resume" class="btn">Resume</a>
					<a href="/contact" class="btn">Work with me</a>
					<a href="/patients" class="btn">For current patients</a>
				</div>
			</div>
		</div>

		<div class="hero__plate" bind:this={plate}>
			<img
				src="/assets/img/hero-bg-alex-2.jpg"
				alt="Alex Sheppert in a dark suit against a dark studio backdrop"
				width="1600"
				height="2249"
				fetchpriority="high"
				decoding="async"
			/>
		</div>
	</section>

	<KineticRibbon height={76} lines={8} seed={1.3} />

	<!-- ======= About: asymmetric monograph spread ======= -->
	<section id="about" class="about wrap">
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
				<h2 class="label">About</h2>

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

	<KineticRibbon height={80} lines={8} seed={2.6} accent="#C44828" />

	<!-- ======= Recent Recognition: obsidian gallery plate ======= -->
	<section id="recognition" class="recognition">
		<div class="plate recognition__plate">
			<div class="wrap recognition__grid">
				<figure class="stage">
					<div class="stage__frame" class:is-close={stageView === 'close'}>
						<img
							src="/assets/img/klas-hlth-2026-wide.jpg"
							alt="Alex Sheppert on the HLTH Insights Stage accepting the 2026 KLAS Emerging Solutions Top 20 award"
							width="1600"
							height="1200"
							loading="lazy"
							decoding="async"
							aria-hidden={stageView === 'close' ? 'true' : undefined}
						/>
						<img
							class="stage__close"
							src="/assets/img/klas-hlth-2026-close.jpg"
							alt="Close-up of Alex Sheppert holding the 2026 KLAS Emerging Solutions Top 20 award on the HLTH Insights Stage"
							width="1600"
							height="1200"
							loading="lazy"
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
					<h2 class="label label--oxide">Recent Recognition</h2>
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

		<div class="wrap honors">
			<div class="ledger">
				<article class="ledger-item rv-fade" use:reveal>
					<p class="ledger-kicker ledger-kicker--oxide">D CEO · 2027 Dallas 500</p>
					<h3 class="ledger-title">Emerging Leader, D&nbsp;CEO 2027 Dallas 500</h3>
					<p>I was also named an Emerging Leader on D&nbsp;CEO's 2027 Dallas 500.</p>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/11/d-ceo-releases-the-2027-dallas-500/" target="_blank" rel="noopener noreferrer">Dallas 500</a>
				</article>

				<article class="ledger-item rv-fade" style="--rv-delay: 90ms" use:reveal>
					<p class="ledger-kicker ledger-kicker--oxide">D CEO · Innovation Awards 2027</p>
					<h3 class="ledger-title">Finalist, Emerging Leader of the Year, D&nbsp;CEO 2027 Innovation Awards</h3>
					<a class="tlink tlink--out" href="https://www.dmagazine.com/business-economy/2026/10/finalists-announced-d-ceos-innovation-awards-2027/" target="_blank" rel="noopener noreferrer">Finalists announcement</a>
				</article>

				<article class="ledger-item rv-fade" use:reveal>
					<p class="ledger-kicker ledger-kicker--oxide">Invited talk · athenahealth Thrive 2026</p>
					<h3 class="ledger-title">“Unlocking athenahealth APIs to Power AI-Native Care”</h3>
					<p>athenahealth Thrive (with M. Jordon Brooks, Catalyst Health Group), 2026.</p>
					<a class="tlink tlink--out" href="https://www.linkedin.com/posts/maticinside_m-jordon-brooks-svp-product-solutions-at-activity-7525937950765895681-HbZ8" target="_blank" rel="noopener noreferrer">Thrive talk</a>
				</article>

				<article class="ledger-item rv-fade" style="--rv-delay: 90ms" use:reveal>
					<p class="ledger-kicker ledger-kicker--oxide">U.S. Patent 12,659,181 · June 16, 2026</p>
					<h3 class="ledger-title">“Method and process for the secure external validation of blockchain addresses using a computer program”</h3>
					<a class="tlink tlink--out" href="https://patentsgazette.uspto.gov/week24/OG/html/1547-3/US12659181-20260616.html" target="_blank" rel="noopener noreferrer">USPTO Official Gazette</a>
				</article>
			</div>

			<p class="honors__more"><a class="tlink" href="/resume#honors">Full honors and publications on the resume</a></p>
		</div>
	</section>

	<KineticRibbon height={76} lines={7} seed={4.1} />

	<!-- ======= Writing: featured lead + editorial columns ======= -->
	<section id="blog" class="writing wrap">
		<header class="writing__head">
			<h2 class="writing__title rv-rise" use:reveal>Writing</h2>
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
	}

	.hero__field {
		display: grid;
		grid-template-rows: 1fr auto;
		min-width: 0;
	}

	.hero__channel {
		padding-top: clamp(36px, 9vh, 96px);
		padding-bottom: clamp(36px, 6vh, 72px);
	}

	.hero__copy {
		padding: 0 clamp(24px, 3vw, 48px) clamp(40px, 8vh, 88px) var(--gutter);
	}

	.hero__title {
		font-size: clamp(2.05rem, 4.6vw, 5.2rem);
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

	/* One paragraph, two inline spans on a shared baseline. */
	.role-line {
		margin: clamp(18px, 2.4vh, 28px) 0 0;
		color: var(--ink);
		font-family: var(--body);
		font-size: clamp(1.1rem, 1.55vw, 1.42rem);
		font-weight: 500;
		line-height: 1.35;
		white-space: nowrap;
	}

	.role-prefix,
	.role-value {
		font-family: var(--body);
		font-size: inherit;
		line-height: 1.35;
		vertical-align: baseline;
	}

	.role-prefix {
		color: var(--ink-2);
		white-space: pre;
	}

	.role-value {
		display: inline;
		position: relative;
		overflow: visible;
		padding-bottom: 5px;
		background-image: linear-gradient(var(--accent), var(--accent));
		background-repeat: no-repeat;
		background-position: 0 100%;
		background-size: 100% 2.5px;
		transition: opacity 280ms ease;
	}

	.role-value.leaving {
		opacity: 0;
	}

	.role-text {
		animation: role-wipe 640ms var(--ease) both;
	}

	@keyframes role-wipe {
		from {
			clip-path: inset(-0.3em 100% -0.4em 0);
		}
		to {
			clip-path: inset(-0.3em -0.1em -0.4em 0);
		}
	}

	.hero__actions {
		display: flex;
		gap: 10px;
		margin-top: clamp(28px, 4.4vh, 44px);
	}

	.hero__actions .btn {
		flex: 1 1 auto;
		min-height: 48px;
		padding-inline: clamp(10px, 1.15vw, 22px);
		font-size: clamp(0.8rem, 1.04vw, 0.96rem);
	}

	.hero__plate {
		--py: 0;
		position: relative;
		overflow: hidden;
		background: var(--ink);
		border-left: 1px solid var(--rule-strong);
	}

	.hero__plate img {
		position: absolute;
		left: 0;
		top: -7%;
		width: 100%;
		max-width: none;
		height: 114%;
		object-fit: cover;
		object-position: 50% 30%;
		transform: translate3d(0, calc(var(--py) * 6%), 0);
		will-change: transform;
	}

	/* ---------- Shared small labels ---------- */

	.label {
		color: var(--ink);
		font-family: var(--display);
		font-size: 1.02rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.2;
	}

	.label--oxide {
		color: var(--oxide);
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
		margin: 22px 0 0;
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(1.55rem, 2.85vw, 2.7rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.13;
		text-wrap: balance;
	}

	.thesis__fix {
		white-space: nowrap;
		padding-bottom: 0.08em;
		background-image: linear-gradient(var(--accent), var(--accent));
		background-repeat: no-repeat;
		background-position: 0 100%;
		background-size: 100% 3px;
	}

	:global(.js) .thesis .thesis__fix {
		background-size: 0% 3px;
		transition: background-size 1000ms var(--ease) 450ms;
	}

	:global(.js) .thesis:global(.in) .thesis__fix {
		background-size: 100% 3px;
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
		margin-top: 18px;
		font-size: clamp(1.9rem, 3.3vw, 3.1rem);
		font-weight: 800;
		line-height: 1.02;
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

	.honors__more {
		margin-top: 28px;
	}

	/* ---------- Writing ---------- */

	.writing {
		padding-block: clamp(64px, 9vw, 128px);
	}

	.writing__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px 40px;
		padding-bottom: clamp(20px, 2.4vw, 32px);
	}

	.writing__title {
		font-size: clamp(2.4rem, 5.6vw, 4.8rem);
		font-weight: 800;
		line-height: 0.96;
	}

	.writing__head p {
		max-width: 36ch;
		margin: 0;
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
		font-size: clamp(2rem, 4vw, 3.5rem);
		font-weight: 800;
		letter-spacing: -0.035em;
		line-height: 1;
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

		.hero__plate {
			order: -1;
			height: 44svh;
			min-height: 280px;
			border-left: 0;
		}

		.hero__plate img {
			top: -8%;
			height: 240%;
			object-position: 50% 0;
			transform: translate3d(0, calc(var(--py) * 3%), 0);
		}

		.hero__field {
			display: block;
		}

		.hero__channel {
			display: none;
		}

		.hero__copy {
			padding: clamp(28px, 7vw, 44px) var(--gutter) clamp(36px, 9vw, 52px);
		}

		.hero__title {
			font-size: clamp(2.2rem, 7.2vw, 3.6rem);
		}

		.role-line {
			font-size: clamp(0.88rem, 3.65vw, 1.42rem);
		}

		.hero__actions {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.hero__actions .btn {
			padding-inline: 8px;
			font-size: clamp(0.84rem, 3.5vw, 0.96rem);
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
		.hero__plate img {
			transform: none;
		}

		.role-text {
			animation: none;
		}
	}
</style>
