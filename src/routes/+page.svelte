<script>
	import { onMount } from 'svelte';
	import { person, jsonLdScript } from '$lib/seo/person.js';
	import { reveal } from '$lib/actions/reveal.js';
	import { optics } from '$lib/optics.js';

	const roles = [
		'Physician building AI for healthcare',
		'Healthcare technology founder',
		'Clinical AI researcher',
		'Physician-engineer'
	];
	// Mint, HLTH rose lifted for small type, ice cyan, corridor quartz.
	const roleAccents = ['#9FFFD9', '#F472A8', '#87D9EF', '#E8C99B'];
	let stageView = 'wide';
	let role = 0, shown = 0, dialAngle = 0;
	let paused = false;
	let hero, plate, phrase, select, toggle;

	onMount(() => {
		optics.home = true;
		optics.copy = [...hero.parentElement.querySelectorAll('.identity, .controls, .section-head, .thesis, .about__body, .about__index, .stage__bar, .recognition__text, .honor, .honors__more, .essay, .writing__all')];
		const narrow = window.matchMedia('(max-width: 768px)');
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let clock, swap, inView = true, dead = false, context;
		function schedule() {
			clearTimeout(clock);
			if (!paused && inView && !document.hidden)
				clock = setTimeout(() => select((role + 1) % roles.length), 6000);
		}
		select = (i) => {
			// Shortest way round, accumulated: 04 to 01 is one quarter turn forward.
			dialAngle += (((i - role + 5) % 4) - 1) * 90;
			optics.turn = dialAngle / 90;
			role = optics.role = i;
			swap?.cancel();
			if (motion.matches || shown === i) {
				shown = i;
			} else {
				// The centered mobile row shifts with each phrase, so there the whole row fades.
				const line = narrow.matches ? phrase.parentElement : phrase;
				swap = line.animate([{opacity:1}, {opacity:0}], {duration:120, fill:'forwards'});
				swap.onfinish = () => {
					shown = role;
					swap.cancel();
					swap = line.animate([{opacity:0}, {opacity:1}], {duration:180});
				};
			}
			schedule();
		};
		toggle = () => {
			paused = !paused;
			schedule();
		};
		const watcher = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			schedule();
		});
		watcher.observe(hero);
		document.addEventListener('visibilitychange', schedule);
		// Measured with the page at rest: the canvas is fixed, so its composition holds while the plate scrolls off.
		function locate() {
			const r = plate.getBoundingClientRect();
			optics.plate.x = (r.left + r.width / 2) / window.innerWidth;
			optics.plate.y = 1 - (r.top + window.scrollY + r.height / 2) / window.innerHeight;
		}
		// The copy block changes height as fonts land, which moves the plate in the mobile column.
		const layout = new ResizeObserver(locate);
		[hero, plate, hero.querySelector('.identity')].forEach((el) => layout.observe(el));
		window.addEventListener('resize', locate);
		locate();
		async function choreography() {
			paused = motion.matches;
			schedule();
			context?.revert();
			if (motion.matches) return;
			const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
			if (dead || motion.matches) return;
			gsap.registerPlugin(ScrollTrigger);
			context = gsap.context(() => {
				const scrub = (trigger, start, end) => ({trigger, start, end, scrub: .45});
				gsap.to(optics, {depth: 1, ease: 'none', scrollTrigger: scrub(hero, 'top top', 'bottom 20%')});
				gsap.from('.thesis', {y: 42, opacity: .82, scrollTrigger: scrub('.thesis', 'top 97%', 'top 55%')});
				gsap.timeline({scrollTrigger: scrub('#recognition', 'top 92%', 'bottom 15%')})
					.to(optics, {stage: 1, duration: 1}).to(optics, {stage: 0, duration: 1}, 4);
				gsap.fromTo('.stage__print', {clipPath:'circle(16% at 50% 50%)'}, {
					clipPath:'circle(72% at 50% 50%)', ease:'power1.out',
					scrollTrigger: scrub('.stage__frame', 'top 95%', 'top 40%')
				});
				gsap.to(optics, {edge: 1, scrollTrigger: scrub('#blog', 'top 100%', 'top 35%')});
			}, hero.parentElement);
			await document.fonts.ready;
			if (!dead) ScrollTrigger.refresh();
		}
		choreography();
		motion.addEventListener('change', choreography);
		return () => {
			dead = true;
			context?.revert();
			Object.assign(optics, { home:false, depth:0, stage:0, edge:0, role:0, turn:0, copy:[] });
			watcher.disconnect();
			swap?.cancel();
			clearTimeout(clock);
			document.removeEventListener('visibilitychange', schedule);
			layout.disconnect();
			window.removeEventListener('resize', locate);
			motion.removeEventListener('change', choreography);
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
	<section id="hero" bind:this={hero} style:--role-accent={roleAccents[role]}>
		<div class="identity">
			<h1>
				<span class="name">Alex Sheppe<span class="kern">r</span>t<span class="sr-only">,</span></span>
				<span class="degrees"><span class="sr-only">DO, PhD, MBA</span><span aria-hidden="true">DO · PhD · MBA</span></span>
			</h1>
			<p class="role">
				<span class="sr-only">I'm a physician building AI for healthcare, a healthcare technology founder, a clinical AI researcher, and a physician-engineer.</span>
				<span aria-hidden="true">I'm a <span bind:this={phrase}>{roles[shown]}</span></span>
			</p>
			<p class="tagline">Physician-engineer building AI systems that solve real clinical problems.</p>
			<div class="actions">
				{#each [['/contact','Work with me'],['/resume','Resume'],['/blog','Writing'],['/patients','For current patients']] as [path, label], i}
					<a href={path}>
						{#if i === 3}
							<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4H3v6a5 5 0 0010 0V4h-3M8 15v1a5.5 5.5 0 0011 0v-4"/><circle cx="19" cy="9.5" r="2.5"/></svg>
						{/if}
						{label}
						<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M3 3h10v10"/></svg>
					</a>
				{/each}
			</div>
		</div>

		<div class="plate" bind:this={plate}>
			<div class="portrait">
				<picture>
					<source type="image/webp" srcset="/assets/img/headshot-clinical-480.webp 480w, /assets/img/headshot-clinical-720.webp 720w, /assets/img/headshot-clinical-933.webp 933w" sizes="(max-width: 768px) min(75vw, 36svh), min(43vw, 720px)" />
					<img src="/assets/img/headshot-clinical.jpg" alt="Alex Sheppert in a white coat in a sunlit clinic corridor" width="933" height="1400" fetchpriority="high" decoding="sync" />
				</picture>
			</div>
			<svg class="scale" viewBox="-300 -300 600 600" fill="none" stroke="currentColor" aria-hidden="true">
				<circle r="254" stroke-width=".75" opacity=".48"/>
				<circle r="292" stroke-width=".65" opacity=".24"/>
				{#each [0,90,180,270] as angle}
					<path transform="rotate({angle})" d="M-302 0h10" stroke="var(--quartz)" stroke-width=".9" opacity=".65"/>
				{/each}
				<g class="dial" style:--rotation={dialAngle+'deg'}>
					{#each Array(48) as _, i}
						{@const [length, opacity, width] = i%12 === 0 ? [10,.75,.85] : i%4 === 0 ? [6,.42,.7] : [3,.2,.6]}
						<path class:tick--minor={i%4 !== 0} transform="rotate({i * 7.5})" d="M0 -282v{length}" {opacity} stroke-width={width}/>
					{/each}
					<path class="arc" d="M-292 0A292 292 0 0 1 -146 -252.88" stroke="var(--role-accent, var(--accent))" stroke-width="1.5" stroke-linecap="round"/>
					<circle class="arc" cx="-146" cy="-252.88" r="3" fill="var(--role-accent, var(--accent))" stroke="none"/>
				</g>
			</svg>
		</div>
		<div class="controls" role="group" aria-label="Roles">
			{#each roles as title, i}
				<button {title} aria-label={title} aria-pressed={role === i} on:click={() => select(i)}>
					<span>0{i+1}</span>
				</button>
			{/each}
			<button class="pause" aria-label={paused ? 'Play roles' : 'Pause roles'} on:click={() => toggle()}>
				<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
					<path d={paused ? 'M2 1v10l8-5z' : 'M2 1h2.5v10H2zM7.5 1H10v10H7.5z'}/>
				</svg>
			</button>
		</div>
		<a class="down" href="#about" aria-label="About">
			<svg width="20" height="26" viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1v23M3 17l7 7 7-7"/></svg>
		</a>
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
					<div class="stage__frame">
						<div class="stage__print" class:is-close={stageView === 'close'}>
							<picture>
								<source type="image/webp" srcset="/assets/img/klas-hlth-2026-wide-640.webp 640w, /assets/img/klas-hlth-2026-wide-960.webp 960w, /assets/img/klas-hlth-2026-wide-1280.webp 1280w, /assets/img/klas-hlth-2026-wide-1600.webp 1600w" sizes="(max-width: 900px) 88vw, min(47vw, 800px)" />
								<img
									src="/assets/img/klas-hlth-2026-wide.jpg"
									alt="Alex Sheppert on the HLTH Insights Stage accepting the 2026 KLAS Emerging Solutions Top 20 award"
									width="1600"
									height="1200"
									loading="lazy"
									decoding="sync"
									aria-hidden={stageView === 'close' ? 'true' : undefined}
								/>
							</picture>
							<picture>
								<source type="image/webp" srcset="/assets/img/klas-hlth-2026-close-640.webp 640w, /assets/img/klas-hlth-2026-close-960.webp 960w, /assets/img/klas-hlth-2026-close-1280.webp 1280w, /assets/img/klas-hlth-2026-close-1600.webp 1600w" sizes="(max-width: 900px) 88vw, min(47vw, 800px)" />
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
							</picture>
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
	#hero {
		position: relative;
		display: grid;
		grid-template-columns: 54% 46%;
		align-items: center;
		padding: 5vh var(--edge) 10vh;
		min-height: max(650px, calc(100svh - var(--nav-h)));
	}
	#hero::before {
		content: '';
		position: absolute;
		inset: -1px 0 auto;
		height: 1px;
		background: var(--accent);
		animation: sweep 1.8s var(--ease) both;
	}
	@keyframes sweep {
		0% {transform:scaleX(0)}
		100% {transform:scaleX(1); opacity:0}
	}
	.degrees, .controls, .essay__meta, .honor__kicker, .stage__caption {
		font: 400 12px/1.5 var(--mono);
		letter-spacing: .08em;
	}
	.degrees::before {
		content: '';
		width: 42px;
		height: 1px;
		background: var(--accent);
	}
	h1 {display:flex;flex-direction:column-reverse}
	.degrees {
		display:flex;
		align-items:center;
		gap:.7em;
		color:var(--accent);
		font-size:clamp(14px,1.12vw,19px);
		letter-spacing:.09em;
		margin-bottom:1.25em;
	}
	.degrees::before {margin-right:6px; animation: draw 1.15s var(--ease);transform-origin:left}
	@keyframes draw {from {transform:scaleX(0)}}
	.name {
		font:var(--display-weight) min(7.8vw,131px)/1 var(--display);
		font-stretch:var(--display-width);
		font-variation-settings:var(--display-axes);
		letter-spacing:-.018em;
		margin-left:-.02em;
		white-space:nowrap;
	}
	/* At display size the arm of the r runs into the t; open that one pair. */
	.kern {letter-spacing:.01em}
	.role {
		white-space:nowrap;
		font-size:min(1.74vw,29px);
		font-weight:500;
		letter-spacing:-.01em;
		color:#DCE5E8;
		margin:1.12em 0 .55em;
		line-height:1.3;
	}
	.role span span {color:var(--ink)}
	.tagline {
		font:400 clamp(16px,1.25vw,20px)/1.5 var(--body);
		color:var(--ink);
		letter-spacing:0;
		max-width:42ch;
		text-wrap:balance;
		margin:0 0 1.65em;
	}
	.actions {
		display:grid;
		grid-template-columns:repeat(3,max-content);
		align-items:center;
		gap:24px min(2.5vw,40px);
	}
	.actions a {
		display:flex;
		align-items:center;
		gap:10px;
		font-size:clamp(14px,1.08vw,18px);
		font-weight:600;
		text-decoration:none;
		padding-block:10px;
		transition:color .25s, background .25s;
	}
	.actions svg, .down svg {stroke:currentColor;stroke-width:1.45;fill:none;transition:transform .4s var(--ease)}
	.actions a:hover {color:var(--accent)}
	.actions a:hover svg:last-child {transform:translate(2px,-2px)}
	.actions a:first-child {
		color:var(--paper);
		background:var(--ink);
		padding:0 1.55em;
		height:3.55em;
		border-radius:99px;
		gap:1.25em;
	}
	.actions a:first-child:hover { background:var(--accent) }
	.actions a:last-child {grid-column:1/-1;justify-self:start;color:var(--ink-2);font-size:14px}
	.actions a:last-child:hover {color:var(--ink)}
	.actions a:last-child svg:last-child {width:12px}
	.plate {
		position:relative;
		width:98%;
		aspect-ratio:1;
		margin:auto;
		color:var(--quartz);
	}
	.scale, .portrait {position:absolute;inset:0;width:100%;overflow:visible}
	.dial {transform-origin:0 0;transform:rotate(var(--rotation)); transition:transform 1.1s cubic-bezier(.3,.7,.2,1)}
	.arc {transition:stroke .6s, fill .6s}
	.portrait {
		inset:7.75%;
		width:auto;
		overflow:hidden;
		border-radius:50%;
		background:var(--tint);
		animation: openPlate 1.35s var(--ease);
	}
	@keyframes openPlate {from {clip-path:circle(0%)} to {clip-path:circle(50%)}}
	.portrait img {
		position:absolute;
		width:129%;
		max-width:none;
		left:-18%;
		top:-4%;
		filter:saturate(.8);
	}
	.portrait::after {
		content:'';
		position:absolute;
		inset:0;
		/* First layer: petrol into warm umber over the corridor, spent before the face and coat. */
		background:radial-gradient(ellipse 31% 55% at 0 36%,#13201fb0,#2d281d6b 50%,#2d281d22 78%,transparent),
			radial-gradient(circle,transparent 38%, #0f1d2230 65%, #081115cd 99%),
			linear-gradient(90deg,#0f1d2266,transparent 38%,transparent 66%,#0f1d2244);
		box-shadow:inset 0 0 36px #081115a6;
		border-radius:50%;
	}
	button {cursor:pointer; font:inherit; color:inherit; border:none; background:none; padding:0}
	.controls {
		position:absolute;
		left:var(--edge);
		bottom:6svh;
		display:flex;
		align-items:center;
		gap:clamp(14px,1.5vw,26px);
	}
	.controls button:not(.pause) {
		position:relative;
		text-align:left;
		width:clamp(50px,4.9vw,82px);
		height:54px;
		padding-top:22px;
	}
	.controls button:not(.pause)::before {
		content:'';
		position:absolute;
		inset:10px 0 auto;
		height:8px;
		background:repeating-linear-gradient(90deg,var(--quartz) 0 1px,transparent 1px 10%);
		opacity:.55;
	}
	.controls span::before {
		content:'';
		position:absolute;
		top:4px;left:0;
		width:1px;height:14px;
		background:currentColor;
		transition:transform .35s;
		transform-origin:bottom;
	}
	.controls [aria-pressed=true] span::before {box-shadow:0 0 7px var(--role-accent, var(--accent)); transform:scaleY(1.45)}
	.controls button:not([aria-pressed=true]):hover {color:var(--accent)}
	.controls [aria-pressed=true] {color:var(--role-accent, var(--accent))}
	.pause {
		width:38px;height:38px;border:1px solid var(--rule-strong);
		border-radius:50%;display:grid;place-items:center;color:var(--ink)
	}
	.down {position:absolute;bottom:6.8svh;left:50%;transform:translateX(-50%);padding:6px;display:flex}
	.down:hover svg {transform:translateY(5px)}
	section:not(#hero) {padding-block:clamp(56px,7vw,118px)}
	.section-head {display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:24px}
	.section-title, .thesis,.recognition__title,.essay h3 {
		font:var(--display-weight) clamp(36px,4.6vw,76px)/1.06 var(--display);
		font-stretch:var(--display-width);
		font-variation-settings:var(--display-axes);
		letter-spacing:-.018em;
	}
	.thesis {color:var(--ink);font-size:clamp(32px,4vw,66px);line-height:1.14;letter-spacing:-.012em;margin: .95em 0 1.25em;max-width:33ch}
	.thesis__fix {display:block;color:var(--accent)}
	.about__grid,.recognition__grid,.writing__grid {display:grid;grid-template-columns:1.3fr 1fr;gap:7vw}
	.about__body {font-size:clamp(17px,1.45vw,22px)}
	.recognition__grid {margin:54px 0 80px;align-items:center;gap:5vw}
	.stage {margin:0}
	.stage__print {position:relative}
	.stage__close {position:absolute;inset:0;opacity:0;transition:opacity .65s}
	.is-close .stage__close {opacity:1}
	.stage__bar,.stage__switch,.recognition__links {display:flex;align-items:center;gap:18px;flex-wrap:wrap}
	.stage__bar {margin-top:16px;justify-content:space-between}
	.stage__switch {font-size:14px;font-weight:500}
	.stage__switch button {padding-block:8px;border-bottom:1px solid transparent}
	.stage__switch [aria-pressed=true] {color:var(--ink);border-color:var(--stage)}
	.stage__caption {letter-spacing:0}
	.recognition__title {font-size:clamp(32px,3.4vw,58px);line-height:1.1;margin-bottom:30px}
	.recognition__links,.honor a,.essay__go {font-size:14px;font-weight:600}
	.recognition a {text-decoration-color:var(--stage)}
	.recognition .tlink {background-image:linear-gradient(var(--stage),var(--stage))}
	.honor {display:grid;grid-template-columns:21% 1fr auto;gap:28px;padding:32px 0;border-top:1px solid var(--rule);align-items:baseline}
	.honor__kicker {margin:0}
	.honor__title {font-size:clamp(18px,1.45vw,24px);line-height:1.35;font-weight:600}
	.honor__main p {margin-top:8px}
	.honors__more,.writing__all {margin-top:42px}
	.essay {display:block;text-decoration:none;color:var(--ink-2);padding:36px 0;border-bottom:1px solid var(--rule);overflow:hidden}
	.essay::before {content:'';position:absolute;top:0;left:0;height:1px;width:100%;background:linear-gradient(90deg,transparent,var(--accent),transparent);transform:translateX(-100%)}
	.essay:is(:hover,:focus-visible)::before {animation:pulse 1.4s var(--ease)}
	@keyframes pulse {to {transform:translateX(100%)}}
	.essay__meta {display:flex;justify-content:space-between;margin-bottom:24px}
	.essay__meta span:first-child,.essay__go {color:var(--accent)}
	.essay h3 {font-size:clamp(27px,2.35vw,42px);line-height:1.14;letter-spacing:-.012em;margin-bottom:.5em}
	.essay--lead h3 {font-size:clamp(36px,4vw,68px);line-height:1.07;letter-spacing:-.018em}
	.essay__go::after {content:' ↗'}
	@media(max-width:900px) {
		.about__grid,.recognition__grid,.writing__grid,.honor {grid-template-columns:1fr}
		.honor {gap:12px;justify-items:start}
		.writing__grid {gap:0}
		.actions {gap:14px}
	}
	@media(max-width:768px) {
		#hero {
			display:flex;flex-direction:column;
			padding:3svh var(--edge) 4svh;
			gap:3svh;
			min-height:calc(100svh - var(--nav-h));
			justify-content:center;
		}
		.identity {text-align:center;order:2;width:100%}
		.degrees {justify-content:center;font-size:13px;margin-bottom:12px}
		.degrees::after {content:'';width:42px;height:1px;background:var(--accent);margin-left:6px}
		.name {font-size:min(15.4vw,100px)}
		.role {font-size:min(4.2vw,22px);margin:14px 0 8px}
		.tagline {font-size:15px;line-height:1.45;max-width:34ch;margin:0 auto 16px}
		.plate {width:min(68vw,32svh)}
		.tick--minor {display:none}
		.actions {justify-content:center;column-gap:4vw;row-gap:9px}
		.actions a {font-size:min(3.55vw,16px);gap:5px}
		.actions a:first-child {padding:0 1.15em;gap:8px}
		.actions a:last-child {justify-self:center}
		.honors__more {font-size:min(3.8vw,16px)}
		.controls {position:static;order:3}
		.down {display:none}
	}
</style>
