<script>
	import { onMount, tick } from 'svelte';
	import { person, jsonLdScript } from '$lib/seo/person.js';
	import { reveal, revealPrint } from '$lib/actions/reveal.js';

	// Every role belongs to a room: changing the role is what moves the wall. The
	// two rooms alternate, so every change of role slides it.
	const roles = [
		{ text: 'Physician building AI for healthcare', room: 'clinic' },
		{ text: 'Healthcare technology founder', room: 'stage' },
		{ text: 'Clinical AI researcher', room: 'clinic' },
		{ text: 'Physician-engineer', room: 'stage' }
	];
	const rooms = [
		{ id: 'clinic', label: 'Clinic' },
		{ id: 'stage', label: 'Stage' }
	];

	let roleIndex = 0;
	// The role line follows roleIndex through swapPhrase. Only the shown phrase is
	// ever painted; the underline is already travelling to the fitted one.
	let shownIndex = 0;
	let fittedIndex = 0;
	let swapping = false;
	// Counts role changes; each one restarts the dwell marker.
	let turn = 0;

	let held = false;
	let hovering = false;
	let focused = false;
	let offscreen = false;
	let hoverTimer;

	let hero;
	let phrases = [];
	let phraseView;
	let dwell;
	let roleWidth;

	let stageView = 'wide';

	$: room = roles[roleIndex].room;
	$: resting = held || hovering || focused || offscreen;

	function fitRole() {
		const phrase = phrases[fittedIndex];
		if (phrase) roleWidth = `${phrase.getBoundingClientRect().width}px`;
	}

	function showRole(index) {
		if (index === roleIndex) return;
		roleIndex = index;
		turn += 1;
		swapPhrase();
	}

	// Fade the phrase out, change the words once it has fully gone, fade back in. A
	// swap always runs to its end; if the role moved on meanwhile, another follows.
	async function swapPhrase() {
		if (swapping) return;
		swapping = true;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		while (shownIndex !== roleIndex) {
			fittedIndex = roleIndex;
			fitRole();
			if (still) {
				shownIndex = fittedIndex;
				break;
			}
			const exit = phraseView.animate(
				{ opacity: [1, 0] },
				{ duration: 100, easing: 'cubic-bezier(0.6, 0, 1, 1)', fill: 'forwards' }
			);
			await exit.finished;
			shownIndex = fittedIndex;
			await tick();
			const enter = phraseView?.animate({ opacity: [0, 1] }, { duration: 150, easing: 'cubic-bezier(0, 0, 0.4, 1)' });
			exit.cancel();
			await enter?.finished;
		}
		swapping = false;
	}

	// The dwell marker's own animation is the clock, so what the visitor sees
	// under the role and when the role changes can never drift apart.
	function nextRole() {
		showRole((roleIndex + 1) % roles.length);
	}

	function openRoom(id) {
		if (room !== id) showRole(roles.findIndex((role) => role.room === id));
	}

	// Clicking or tapping is a deliberate choice, so the tour holds there.
	function chooseRoom(id) {
		clearTimeout(hoverTimer);
		openRoom(id);
		held = true;
	}

	function enterRoom(event, id) {
		if (event.pointerType !== 'mouse') return;
		hovering = true;
		clearTimeout(hoverTimer);
		hoverTimer = setTimeout(() => openRoom(id), 100);
	}

	function leaveRooms() {
		hovering = false;
		clearTimeout(hoverTimer);
	}

	function focusRoom(event, id) {
		if (!event.currentTarget.matches(':focus-visible')) return;
		focused = true;
		openRoom(id);
	}

	onMount(() => {
		// Refits the role and its underline when the type itself changes size: webfont
		// arrival, window resize.
		const sizer = new ResizeObserver(fitRole);
		phrases.forEach((phrase) => sizer.observe(phrase));

		const watcher = new IntersectionObserver(([entry]) => (offscreen = !entry.isIntersecting));
		watcher.observe(hero);

		// The first dwell starts with the page, not with the script. If it ran out
		// before this component was listening, take the turn it announced.
		if (turn === 0 && dwell.getAnimations().some((a) => a.playState === 'finished')) nextRole();

		return () => {
			clearTimeout(hoverTimer);
			sizer.disconnect();
			watcher.disconnect();
		};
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
	<!-- ======= Hero: Two Rooms ======= -->
	<section id="hero" class="hero" bind:this={hero}>
		<div class="hero__field">
			<div class="hero__copy">
				<h1 class="hero__title">
					<span class="hero__name">Alex Sheppert<span class="sr-only">,</span></span>
					<span class="hero__creds">DO, PhD, MBA</span>
				</h1>

				<p class="role-line">
					<span class="sr-only"
						>I'm a physician building AI for healthcare, a healthcare technology founder, a clinical AI researcher, and a physician-engineer.</span
					>
					<span class="role-row" aria-hidden="true">
						<span class="role-prefix">I'm a</span>
						<span class="role-value" style:width={roleWidth}>
							<span class="role-view" bind:this={phraseView}>
								{#each roles as role, i}
									<span class="role-phrase" class:shown={i === shownIndex} bind:this={phrases[i]}>{role.text}</span>
								{/each}
							</span>
							<span class="role-rule">
								{#key turn}
									<span
										class="role-dwell"
										class:first={turn === 0}
										class:resting
										bind:this={dwell}
										on:animationend={nextRole}
									></span>
								{/key}
							</span>
						</span>
					</span>
				</p>

				<div class="hero__actions">
					<a href="/contact" class="btn btn--solid">Work with me</a>
					<a href="/resume" class="hero__link">Resume</a>
					<a href="/blog" class="hero__link">Writing</a>
					<a href="/patients" class="hero__link hero__link--arrow">For current patients</a>
				</div>

				<div class="tour" role="group" aria-label="Photo tour">
					{#each rooms as { id, label }, i}
						{#if i}<span class="tour__dot" aria-hidden="true">·</span>{/if}
						<button type="button" class="tour__room" aria-pressed={room === id} on:click={() => chooseRoom(id)}>
							<span class="tour__no">0{i + 1}</span>
							{label}
						</button>
					{/each}
					<button
						type="button"
						class="tour__toggle"
						aria-label={held ? 'Play photo tour' : 'Pause photo tour'}
						on:click={() => (held = !held)}
					>
						<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
							{#if held}
								<path d="M2.5 1v10l8-5z" />
							{:else}
								<path d="M2 1h2.5v10H2zM7.5 1H10v10H7.5z" />
							{/if}
						</svg>
					</button>
				</div>
			</div>
		</div>

		<div
			class="rooms"
			class:stage-open={room === 'stage'}
			role="group"
			aria-label="Two photographs of Alex Sheppert"
			on:pointerleave={leaveRooms}
		>
			<button
				type="button"
				class="room room--clinic"
				aria-pressed={room === 'clinic'}
				on:click={() => chooseRoom('clinic')}
				on:pointerenter={(event) => enterRoom(event, 'clinic')}
				on:focus={(event) => focusRoom(event, 'clinic')}
				on:blur={() => (focused = false)}
			>
				<span class="room__print">
					<img
						src="/assets/img/headshot-clinical.jpg"
						alt="Alex Sheppert in a white coat in a sunlit clinic corridor"
						width="933"
						height="1400"
						fetchpriority="high"
						decoding="sync"
						draggable="false"
					/>
				</span>
			</button>
			<button
				type="button"
				class="room room--stage"
				aria-pressed={room === 'stage'}
				on:click={() => chooseRoom('stage')}
				on:pointerenter={(event) => enterRoom(event, 'stage')}
				on:focus={(event) => focusRoom(event, 'stage')}
				on:blur={() => (focused = false)}
			>
				<img
					src="/assets/img/klas-hlth-2026-close.jpg"
					alt="Alex Sheppert holding the 2026 KLAS Emerging Solutions Top 20 award on the HLTH Insights Stage"
					width="1600"
					height="1200"
					fetchpriority="high"
					decoding="sync"
					draggable="false"
				/>
			</button>
		</div>
	</section>

	<!-- ======= About: typographic spread ======= -->
	<section id="about" class="about wrap">
		<header class="section-head">
			<h2 class="section-title rv-rise" use:reveal>About</h2>
		</header>
		<hr class="rule rule--ink rv-rule" use:reveal />

		<p class="thesis" use:reveal>
			Most AI in healthcare fails because it's built by people who don't understand clinical reality. Most healthcare innovation fails because it's designed by people who don't understand AI.
			<span class="thesis__fix">I'm working to fix that.</span>
		</p>

		<div class="about__grid">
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
	</section>

	<!-- ======= Recent Recognition: wide stage print, then the ledger ======= -->
	<section id="recognition" class="recognition">
		<div class="wrap recognition__lead">
				<header class="section-head">
					<h2 class="section-title rv-rise" use:reveal>Recent Recognition</h2>
				</header>
				<hr class="rule rule--ink rv-rule" use:reveal />

				<div class="recognition__grid">
				<figure class="stage">
					<div class="stage__frame rv-print" use:revealPrint>
						<div class="stage__print" class:is-close={stageView === 'close'}>
							<img
								src="/assets/img/klas-hlth-2026-wide.jpg"
								alt="Alex Sheppert on the HLTH Insights Stage accepting the 2026 KLAS Emerging Solutions Top 20 award"
								width="1600"
								height="1200"
								decoding="sync"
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

	/* Three clocks drive the whole stage, and every width, crop and offset below
	   is derived from them:
	   --open    0 = Clinic open, 1 = Stage open (where the wall stands)
	   --draw    the two lines being drawn down the page
	   --unfold  the lines opening out into photographs
	   The resting values are the finished picture, so nothing waits on scripting. */
	@property --open {
		syntax: '<number>';
		inherits: true;
		initial-value: 0;
	}

	@property --draw {
		syntax: '<number>';
		inherits: true;
		initial-value: 1;
	}

	@property --unfold {
		syntax: '<number>';
		inherits: true;
		initial-value: 1;
	}

	.hero {
		--wall-ease: cubic-bezier(0.65, 0, 0.15, 1);
		display: grid;
		grid-template-columns: 42fr 58fr;
		height: calc(100svh - var(--nav-h));
		min-height: 620px;
		max-height: 860px;
	}

	/* Past the page's maximum measure the margin grows with the window; hold the
	   copy at its 1440 width so the name never shrinks on a larger screen. */
	@media (min-width: 1440px) {
		.hero {
			grid-template-columns: calc(var(--edge) + 482px) minmax(0, 1fr);
		}
	}

	.hero__field {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}

	.hero__copy {
		container-type: inline-size;
		padding: 0 clamp(20px, 2.4vw, 40px) 0 var(--edge);
	}

	.hero__title {
		font-family: var(--display);
		font-size: min(6.4rem, 17.2cqw);
		font-weight: 400;
		letter-spacing: -0.02em;
		line-height: 1;
		white-space: nowrap;
	}

	.hero__name,
	.hero__creds {
		display: block;
	}

	.hero__creds {
		margin-top: 0.62em;
		color: var(--ink-2);
		font-family: var(--body);
		font-size: clamp(1.1rem, 5cqw, 1.7rem);
		letter-spacing: -0.01em;
	}

	/* ----- Role line ----- */

	.role-line {
		margin: clamp(22px, 3.4vh, 34px) 0 0;
		color: var(--ink);
		font-size: min(1.45rem, 4.5cqw);
		font-weight: 500;
		white-space: nowrap;
	}

	.role-row {
		display: inline-flex;
		align-items: center;
		height: 1.45em;
		line-height: 1.45em;
	}

	.role-prefix {
		color: var(--ink-2);
		margin-right: 0.28em;
	}

	/* As wide as the current phrase, and so is the underline. It glides across the
	   whole swap, halfway there when the line is empty. */
	.role-value {
		position: relative;
		flex: none;
		transition: width 260ms cubic-bezier(0.5, 0, 0.5, 1);
	}

	/* All phrases share one cell and one baseline, and only one is ever
	   visible; swapPhrase fades this cell. Nothing here clips the text. */
	.role-view {
		display: grid;
		justify-items: start;
		width: 0;
		height: 1.45em;
	}

	.role-phrase {
		grid-area: 1 / 1;
		visibility: hidden;
	}

	.role-phrase.shown {
		visibility: visible;
	}

	.role-rule {
		position: absolute;
		bottom: -4px;
		left: 0;
		width: 100%;
		height: 2px;
		overflow: hidden;
		background: var(--accent);
		transform-origin: 0 50%;
		animation: rule-draw 600ms var(--wall-ease) 1100ms backwards;
	}

	@keyframes rule-draw {
		from {
			transform: scaleX(0);
		}
	}

	/* The dwell marker: the underline is always one unbroken cobalt line, and a
	   deeper cobalt fills it while a role is up. Full is what turns the role. */
	.role-dwell {
		position: absolute;
		inset: 0;
		background: #0b2a7a;
		transform-origin: 0 50%;
		animation: role-dwell 3400ms linear both;
	}

	/* The rooms finish unfolding at 1.6s; the wall first slides at 3.2s. */
	.role-dwell.first {
		animation-duration: 1500ms;
		animation-delay: 1700ms;
	}

	.role-dwell.resting {
		animation-play-state: paused;
	}

	@keyframes role-dwell {
		from {
			transform: scaleX(0);
		}
		to {
			transform: none;
		}
	}

	/* ----- Actions ----- */

	/* One solid button; everything else is a plain underlined link. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 28px;
		margin-top: clamp(30px, 4.8vh, 46px);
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

	/* Too narrow for one row: patients get their own line below. */
	@container (max-width: 560px) {
		.hero__link--arrow {
			margin-right: 30%;
		}
	}

	/* ----- Room indicator ----- */

	.tour {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: clamp(20px, 4vh, 44px);
		color: var(--ink-2);
		font-size: 0.9rem;
	}

	.tour button {
		position: relative;
		white-space: nowrap;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: 500;
		cursor: pointer;
		transition: color 240ms ease;
	}

	.tour__no {
		margin-right: 0.25em;
		font-variant-numeric: tabular-nums;
	}

	.tour button:hover,
	.tour__room[aria-pressed='true'] {
		color: var(--ink);
	}

	.tour__room::after {
		content: '';
		position: absolute;
		inset: auto 0 8px;
		height: 2px;
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: 100% 50%;
		transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.tour__room[aria-pressed='true']::after {
		transform: scaleX(1);
		transform-origin: 0 50%;
	}

	.tour .tour__toggle {
		display: inline-grid;
		place-items: center;
		width: 44px;
		margin-left: 2px;
	}

	.tour__toggle svg {
		fill: currentColor;
	}

	/* ----- The two rooms ----- */

	.rooms {
		--gap: 10px;
		--line: 10px;
		--open: 0;
		position: relative;
		container: rooms / size;
		min-width: 0;
		overflow: hidden;
		transition: --open 950ms var(--wall-ease);
		animation:
			lines-draw 380ms cubic-bezier(0.33, 0, 0.2, 1) backwards,
			lines-unfold 1220ms var(--wall-ease) 380ms backwards;
	}

	.rooms.stage-open {
		--open: 1;
	}

	@keyframes lines-draw {
		from {
			--draw: 0;
		}
		to {
			--draw: 1;
		}
	}

	@keyframes lines-unfold {
		from {
			--unfold: 0;
		}
		to {
			--unfold: 1;
		}
	}

	.room {
		--span: calc(100cqw - var(--gap));
		/* A room at its widest. Photographs are sized from this, not from the
		   moving width, so the wall glides across them without squeezing them. */
		--wide: calc(var(--span) * 0.72);
		/* The open clinic stops short of that: the cut falls on the grey window at
		   the photograph's left, which would otherwise sit against the white page. */
		--narrow: calc(var(--span) * 0.36);
		--undrawn: calc(100% * (1 - var(--draw)));
		--folded: calc((100% - var(--line)) * (1 - var(--unfold)));
		position: absolute;
		inset-block: 0;
		width: var(--room);
		padding: 0;
		overflow: hidden;
		border: 0;
		border-radius: 0;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.room__print,
	.room--stage img {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--w);
		max-width: none;
		height: var(--h);
		user-select: none;
	}

	.room img {
		object-fit: cover;
	}

	/* The rooms open outward from the wall between them: the first line is the
	   right-hand edge of the clinic, the second the left-hand edge of the stage.
	   The flat colours are the photographs' own, there until the files arrive. */
	.room--clinic {
		--room: calc(var(--span) * (0.64 - 0.36 * var(--open)));
		left: 0;
		background: #d4ae82;
		clip-path: inset(0 0 var(--undrawn) var(--folded));
	}

	.room--stage {
		--room: calc(var(--span) * (0.36 + 0.36 * var(--open)));
		right: 0;
		background: #a3263f;
		clip-path: inset(0 var(--folded) var(--undrawn) 0);
	}

	/* 933 x 1400. Open, the print is held to the room's right-hand edge, but
	   never cut past 0.19 across, where his sleeve begins; as the room narrows it
	   slides to centre the face (0.52 across). While unfolding it pulls back from the eyes. */
	.room__print {
		--w: max(var(--wide), 100cqh * 933 / 1400);
		--h: calc(var(--w) * 1400 / 933);
		--x-min: calc(var(--room) - var(--w));
		--x-face: calc(var(--room) / 2 - var(--w) * 0.52);
		--x-open: max(var(--x-min), min(var(--x-face), var(--w) * -0.19));
		--x-narrow: clamp(var(--x-min), var(--x-face), 0px);
		--x: calc(var(--x-open) + (var(--x-narrow) - var(--x-open)) * var(--open));
		transform-origin: 49% 17.5%;
		transform: translate(
				calc(var(--x) - var(--w) * 0.052 * (1 - var(--unfold))),
				calc((100cqh - var(--h)) * 0.08)
			)
			scale(calc(1.18 - 0.18 * var(--unfold)));
		isolation: isolate;
	}

	.room__print img {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* Takes the cool cast off the corridor behind Alex, keeping its brightness. The
	   mask is drawn in the photo's own 933x1400 pixels, following his sleeve and
	   stopping short of it; sitting on the print, it moves and scales with the photo. */
	.room__print::after {
		content: '';
		position: absolute;
		inset: 0;
		background: #d8c4ac;
		mix-blend-mode: color;
		opacity: 0.6;
		pointer-events: none;
		--corridor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='933' height='1400' viewBox='0 0 933 1400'%3E%3Cfilter id='b' x='-20%25' y='-20%25' width='140%25' height='140%25'%3E%3CfeGaussianBlur stdDeviation='5'/%3E%3C/filter%3E%3Cpath filter='url(%23b)' d='M-80-80H320V410L300 500 284 540 280 585 271 620 268 660 257 700 256 740 244 780 236 830 212 870 175 1040 150 1100H-80Z'/%3E%3C/svg%3E");
		-webkit-mask: var(--corridor) 0 0 / 100% 100% no-repeat;
		mask: var(--corridor) 0 0 / 100% 100% no-repeat;
	}

	/* 1600 x 1200, framed twice and glided between as the wall moves. Lengths are
	   in photograph pixels: --u is the size of one on screen, --right the pixel on
	   the room's right-hand edge, --top the one on its top edge.
	   Narrow: Alex and the trophy, between the badge (ends 607) and the man
	   beside him (starts 905). Open: the whole badge (starts 188) and Alex.
	   It unfolds from the magenta backdrop at 1135. */
	.room--stage img {
		--right-open: 918;
		--span-open: 765;
		--tight: 270;
		--u-narrow: clamp(var(--narrow) / 298, 100cqh / 600, var(--narrow) / var(--tight));
		--u-open: max(100cqh / 1200, var(--wide) / 1600, min(var(--wide) / var(--span-open), 100cqh / 700));
		--y-narrow: max(48cqh - 682 * var(--u-narrow), -485 * var(--u-narrow));
		--y-open: max(47cqh - 640 * var(--u-open), -215 * var(--u-open), 100cqh - 1200 * var(--u-open));
		--u: calc(var(--u-narrow) + (var(--u-open) - var(--u-narrow)) * var(--open));
		--right: calc(905 + (var(--right-open) - 905) * var(--open));
		--w: calc(1600 * var(--u));
		--h: calc(1200 * var(--u));
		--x: clamp(var(--room) - var(--w), var(--room) - var(--right) * var(--u), 0px);
		--x-line: calc(var(--line) / 2 - 1135 * var(--u));
		transform-origin: 70.94% 66%;
		transform: translate(
				calc(var(--x) * var(--unfold) + var(--x-line) * (1 - var(--unfold))),
				min(0px, var(--y-narrow) + (var(--y-open) - var(--y-narrow)) * var(--open))
			)
			scale(calc(1.3 - 0.3 * var(--unfold)));
	}

	/* Wide enough for the badge and both people: frame the pair whole. */
	@container rooms (min-aspect-ratio: 3 / 2) {
		.room--stage img {
			--right-open: 1140;
			--span-open: 970;
		}
	}

	.room:focus-visible {
		outline: none;
	}

	.room:focus-visible::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 3px solid var(--accent);
		box-shadow: inset 0 0 0 2px var(--paper);
	}

	/* ----- Stacked: the rooms become a strip above the copy ----- */

	@media (max-width: 1099px) {
		.hero {
			display: flex;
			flex-direction: column;
			height: auto;
			min-height: 0;
			max-height: none;
		}

		.rooms {
			--gap: 6px;
			--line: 6px;
			order: -1;
			flex: none;
			height: clamp(340px, min(46vw, 48svh), 480px);
		}

		.room {
			--wide: calc(var(--span) * 0.68);
			--narrow: calc(var(--span) * 0.32);
		}

		.room--clinic {
			--room: calc(var(--span) * (0.68 - 0.36 * var(--open)));
		}

		.room--stage {
			--room: calc(var(--span) * (0.32 + 0.36 * var(--open)));
		}

		.room--stage img {
			--tight: 222;
		}

		.hero__copy {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			padding-inline: var(--edge);
		}

		.hero__field {
			padding-bottom: clamp(24px, 6vw, 44px);
		}

		.tour {
			order: -1;
			margin-top: 4px;
		}

		.tour .tour__toggle {
			margin: 0 -16px 0 auto;
		}

		.hero__title {
			margin-top: 12px;
			font-size: min(5.6rem, 16.4cqw);
		}

		.hero__actions {
			gap: 4px 24px;
			margin-top: 28px;
		}
	}

	/* No tour, no intro: the finished picture, and rooms that switch at once. */
	@media (prefers-reduced-motion: reduce) {
		.rooms,
		.role-value,
		.role-rule,
		.role-dwell {
			animation: none;
			transition: none;
		}

		.tour .tour__toggle {
			display: none;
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

	/* ---------- About ---------- */

	.about {
		padding-block: clamp(48px, 5.2vw, 80px);
	}

	.thesis {
		margin: 0;
		color: var(--ink);
		font-family: var(--serif);
		max-width: 34em;
		padding-block: clamp(28px, 3.6vw, 56px) clamp(32px, 4vw, 60px);
		font-size: clamp(1.4rem, 2.7vw, 2.4rem);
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

	.about__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		row-gap: 32px;
		align-items: start;
	}

	.about__body {
		grid-column: 1 / span 6;
	}

	.about__index {
		grid-column: 8 / -1;
	}

	@media (max-width: 859px) {
		.about__body,
		.about__index {
			grid-column: 1 / -1;
		}
	}

	/* ---------- Recognition ---------- */

	.recognition__lead {
		padding-block: clamp(8px, 1vw, 16px) clamp(32px, 3.4vw, 52px);
	}

	.recognition__grid {
		display: grid;
		grid-template-columns: 65fr 35fr;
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
		aspect-ratio: 16 / 9;
		overflow: hidden;
	}

	.stage__print,
	.stage__print img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* Sits low in the print: trims the black ceiling, keeps the stage floor. */
	.stage__print img {
		object-fit: cover;
		object-position: 50% 60%;
	}

	/* The wide print stays solid underneath, so the dissolve never dips. */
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
		color: var(--ink-2);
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
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: 100% 50%;
		transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.stage__switch button:hover,
	.stage__switch button[aria-pressed='true'] {
		color: var(--ink);
	}

	.stage__switch button[aria-pressed='true']::after {
		transform: scaleX(1);
		transform-origin: 0 50%;
	}

	.stage__switch button:focus-visible {
		outline-color: var(--ink);
	}

	.stage__caption {
		margin: 0;
		color: var(--ink-2);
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
		background: var(--rule-strong);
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
		.honor {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 8px;
		}

		.honor > .tlink {
			justify-self: start;
			margin-top: 4px;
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
		.stage__bar {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
