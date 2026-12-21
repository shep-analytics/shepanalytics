<script>
	import { reveal } from '$lib/actions/reveal.js';
</script>

<svelte:head>
	<title>Writing - Alex Sheppert</title>
	<meta name="description" content="Writing by Alex Sheppert, DO/PhD/MBA — essays on medicine, artificial intelligence, and healthcare technology." />
	<link rel="canonical" href="https://www.alexsheppert.com/blog" />
	<meta property="og:title" content="Writing - Alex Sheppert" />
	<meta property="og:description" content="Writing by Alex Sheppert, DO/PhD/MBA — essays on medicine, artificial intelligence, and healthcare technology." />
	<meta property="og:url" content="https://www.alexsheppert.com/blog" />
	<meta name="twitter:title" content="Writing - Alex Sheppert" />
	<meta name="twitter:description" content="Writing by Alex Sheppert, DO/PhD/MBA — essays on medicine, artificial intelligence, and healthcare technology." />
</svelte:head>

<main id="main">
	<div class="wrap page-head">
		<div class="page-head__grid">
			<h1 class="page-title rv-rise" use:reveal>Writing</h1>
			<p class="page-lede">Thoughts on clinical AI, medical practice, and building products at the intersection of healthcare and technology.</p>
		</div>
		<hr class="rule rule--ink rv-rule" use:reveal />
	</div>

	<section class="wrap writing" aria-labelledby="recent-writings">
		<h2 id="recent-writings" class="writing__label">Recent Writings</h2>

		<a class="lead" href="https://www.forbes.com/councils/forbestechcouncil/2026/02/25/taste-the-most-valuable-skill-in-the-new-world-ai-economy/" target="_blank" rel="noopener noreferrer">
			<article class="lead__grid">
				<div class="lead__meta">
					<p>Forbes Technology Council</p>
					<p>Feb 25, 2026</p>
				</div>
				<div class="lead__body">
					<h3 class="lead__title">Taste: The Most Valuable Skill In The New World AI Economy</h3>
					<p>Forbes Technology Council piece arguing that as AI commoditizes execution, judgment and taste — knowing what is worth building — become the scarce, defining skill.</p>
					<span class="tlink tlink--out">Read on Forbes</span>
				</div>
			</article>
		</a>

		<div class="ledger essays">
			<a class="ledger-item essay rv-fade" use:reveal href="https://x.com/alexsheppert/status/1930432235183780202" target="_blank" rel="noopener noreferrer">
				<p class="ledger-kicker">Psychology · Jun 4, 2025</p>
				<h3 class="ledger-title">IQ is not a Very Good Measure of Extreme Intelligence</h3>
				<p>Argues that IQ tests fail to capture high-end or exceptional intelligence, especially among top performers, and critiques overreliance on IQ as a proxy for cognitive ability.</p>
				<span class="tlink tlink--out">Read on X</span>
			</a>

			<a class="ledger-item essay rv-fade" use:reveal style="--rv-delay: 80ms" href="https://x.com/alexsheppert/status/1944538619924070721" target="_blank" rel="noopener noreferrer">
				<p class="ledger-kicker">AI Philosophy · Jul 13, 2025</p>
				<h3 class="ledger-title">On Artificial Intelligence and Sentience</h3>
				<p>Discusses the distinction (and overlap) between consciousness and sentience in AI, referencing classic ideas like the Turing Test and modern debates about machine awareness.</p>
				<span class="tlink tlink--out">Read on X</span>
			</a>

			<a class="ledger-item essay" href="https://x.com/alexsheppert/status/1996430767090717080" target="_blank" rel="noopener noreferrer">
				<p class="ledger-kicker">History · Dec 3, 2025</p>
				<h3 class="ledger-title">Which City in Time Had the Most Geniuses per Capita?</h3>
				<p>Explores whether certain places and eras (e.g., Renaissance Florence, Imperial Vienna) produced unusually high concentrations of exceptional thinkers, attempting a more quantitative, comparative approach.</p>
				<span class="tlink tlink--out">Read on X</span>
			</a>

			<a class="ledger-item essay" href="https://x.com/alexsheppert/status/1965205998823673961" target="_blank" rel="noopener noreferrer">
				<p class="ledger-kicker">Statistics · Sep 8, 2025</p>
				<h3 class="ledger-title">Statistical Thought</h3>
				<p>A conceptual piece on probability and uncertainty, emphasizing why exact point estimates are misleading and how error ranges better reflect reality in statistical reasoning.</p>
				<span class="tlink tlink--out">Read on X</span>
			</a>

			<a class="ledger-item essay" href="https://x.com/alexsheppert/status/1951012784139010223" target="_blank" rel="noopener noreferrer">
				<p class="ledger-kicker">Healthcare AI · Jul 31, 2025</p>
				<h3 class="ledger-title">The Silent AI Arms Race Between Insurance Companies and Doctors</h3>
				<p>Examines how AI is being deployed by insurers and clinicians around documentation, coding, and reimbursement, framing it as an escalating, largely unseen technological arms race.</p>
				<span class="tlink tlink--out">Read on X</span>
			</a>
		</div>

		<div class="follow">
			<p>Follow me on X for more thoughts on AI, medicine, and technology.</p>
			<a class="btn" href="https://x.com/alexsheppert" target="_blank" rel="noopener noreferrer">@alexsheppert</a>
		</div>
	</section>
</main>

<style>
	.writing {
		padding-block: clamp(40px, 5vw, 72px) clamp(64px, 8vw, 120px);
	}

	.writing__label {
		margin-bottom: clamp(18px, 2vw, 26px);
		color: var(--muted);
		font-family: var(--body);
		font-size: 0.92rem;
		font-weight: 600;
		letter-spacing: 0;
	}

	.lead,
	.essay {
		display: block;
		color: inherit;
		text-decoration: none;
	}

	.lead:hover,
	.essay:hover {
		color: inherit;
	}

	.lead {
		border-top: 1px solid var(--rule-strong);
	}

	.lead__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		row-gap: 14px;
		padding-block: clamp(28px, 3.6vw, 52px) clamp(36px, 4.6vw, 68px);
	}

	.lead__meta {
		grid-column: 1 / span 3;
		color: var(--muted);
		font-size: 0.92rem;
		font-weight: 600;
		line-height: 1.45;
	}

	.lead__meta p {
		margin: 0;
	}

	.lead__body {
		grid-column: 4 / -1;
		min-width: 0;
	}

	.lead__title {
		font-size: clamp(1.9rem, 4.4vw, 3.6rem);
		font-family: var(--serif);
		font-weight: 500;
		letter-spacing: -0.035em;
		line-height: 1.02;
		transition: color 180ms ease;
	}

	.lead__body > p {
		max-width: 60ch;
		margin-top: clamp(16px, 1.8vw, 24px);
		font-size: clamp(1.02rem, 1.2vw, 1.14rem);
	}

	.lead__body > .tlink {
		margin-top: 18px;
	}

	.essay .ledger-title {
		transition: color 180ms ease;
	}

	.lead:hover .lead__title,
	.essay:hover .ledger-title,
	.lead:hover .tlink,
	.essay:hover .tlink {
		color: var(--accent);
	}

	.lead:hover .tlink::after,
	.essay:hover .tlink::after {
		transform: translate(2px, -2px);
	}

	/* Close the broadsheet with one full-width hairline so the empty sixth cell reads as intentional. */
	.essays {
		border-bottom: 1px solid var(--rule);
	}

	.essays > :last-child {
		border-bottom: 0;
	}

	.follow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px 32px;
		margin-top: clamp(40px, 5vw, 72px);
	}

	.follow p {
		margin: 0;
		color: var(--ink);
		font-family: var(--serif);
		font-size: clamp(1.15rem, 1.8vw, 1.5rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.25;
	}

	@media (max-width: 859px) {
		.lead__meta,
		.lead__body {
			grid-column: 1 / -1;
		}

		.lead__meta {
			display: flex;
			flex-wrap: wrap;
			gap: 0 1em;
		}

		.essays {
			border-bottom: 0;
		}

		.essays > :last-child {
			border-bottom: 1px solid var(--rule);
		}
	}
</style>
