<svelte:head>
	<title>Work With Me - Alex Sheppert</title>
	<meta name="description" content="Work with Alex Sheppert, DO/PhD/MBA — consulting, advisory, and speaking inquiries in clinical AI and healthcare technology." />
	<link rel="canonical" href="https://www.alexsheppert.com/contact" />
	<meta property="og:title" content="Work With Me - Alex Sheppert" />
	<meta property="og:description" content="Work with Alex Sheppert, DO/PhD/MBA — consulting, advisory, and speaking inquiries in clinical AI and healthcare technology." />
	<meta property="og:url" content="https://www.alexsheppert.com/contact" />
	<meta name="twitter:title" content="Work With Me - Alex Sheppert" />
	<meta name="twitter:description" content="Work with Alex Sheppert, DO/PhD/MBA — consulting, advisory, and speaking inquiries in clinical AI and healthcare technology." />
</svelte:head>


<script>
	import { reveal } from '$lib/actions/reveal.js';
</script>

<main id="main">
	<!-- ======= Page head ======= -->
	<div class="wrap page-head">
		<div class="page-head__grid">
			<h1 class="page-title rv-rise" use:reveal>Work With Me</h1>
			<p class="page-lede">Reach out to start a conversation.</p>
		</div>
		<hr class="rule rule--ink rv-rule" use:reveal />
	</div>

	<!-- ======= Get in Touch ======= -->
	<section class="chapter wrap" id="contact-info">
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Get in Touch</h2>
				<p class="chapter-note"><strong>Journalists:</strong> <a class="tlink" href="/media">see the Media Kit</a></p>
			</div>

			<div class="chapter-body">
				<a class="email-anchor" href="mailto:admin@sheppertenterprises.com">admin@sheppertenterprises.com</a>

				<dl class="kv contact-kv">
					<div>
						<dt>Email</dt>
						<dd>
							<span class="kv-desc">For consulting, advisory, and partnership opportunities</span>
							<a href="mailto:admin@sheppertenterprises.com">admin@sheppertenterprises.com</a>
						</dd>
					</div>
					<div>
						<dt>X / Twitter DM</dt>
						<dd>
							<span class="kv-desc">For quick questions or to say hello</span>
							<a href="https://x.com/alexsheppert" target="_blank" rel="noopener noreferrer">@alexsheppert</a>
						</dd>
					</div>
					<div>
						<dt>Location</dt>
						<dd>
							<span class="kv-desc">Based in the Pacific Northwest, available globally</span>
							<span>Vancouver, WA, USA</span>
						</dd>
					</div>
					<div>
						<dt>Availability</dt>
						<dd>
							<span class="kv-desc">Taking on select consulting and advisory engagements</span>
							<span>Limited availability during residency</span>
						</dd>
					</div>
				</dl>

				<div class="connect rv-fade" use:reveal>
					<h3 class="connect-title">Ready to Connect?</h3>
					<p class="prose">Tell me about what you're working on. I'm most helpful when I understand the specific problem you're trying to solve. DM me on X for a faster response.</p>
					<div class="btn-row">
						<a class="btn btn--solid" href="mailto:admin@sheppertenterprises.com">Send Email</a>
						<a class="btn" href="https://x.com/alexsheppert" target="_blank" rel="noopener noreferrer">DM on X</a>
					</div>
				</div>

				<div class="follow">
					<h4 class="follow-title">Follow My Work</h4>
					<ul class="follow-links">
						<li><a class="tlink tlink--out" href="https://x.com/alexsheppert" target="_blank" rel="noopener noreferrer">@alexsheppert</a></li>
						<li><a class="tlink tlink--out" href="https://www.linkedin.com/in/alexander-sheppert-do-phd-mba-0b42571b8" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
						<li><a class="tlink tlink--out" href="https://github.com/shep-analytics" target="_blank" rel="noopener noreferrer">GitHub</a></li>
					</ul>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= What I've Built (case study) ======= -->
	<section class="chapter wrap" id="case-study">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">What I've Built</h2>
				<p class="chapter-note">A look at Matic Inside, the clinical AI company I founded.</p>
			</div>

			<div class="chapter-body">
				<div class="case-head">
					<h3 class="case-title">Matic Inside</h3>
					<p class="case-tag">Healthcare AI / Clinical Documentation</p>
				</div>

				<div class="rows">
					<div class="row">
						<h4 class="row-date sub">The Problem</h4>
						<div class="row-main">
							<p>Physicians spend 2+ hours per day on documentation, time that should go to patients. Existing solutions were clunky, inaccurate, or didn't fit into clinical workflows.</p>
						</div>
					</div>

					<div class="row">
						<h4 class="row-date sub">What We Built</h4>
						<div class="row-main">
							<p>Matic Inside is a suite of AI-powered tools for clinicians:</p>
							<ul>
								<li><strong>ScribeMatic:</strong> Listens to patient encounters and generates clinical notes in real-time. I wrote the initial AI code, designed the clinical workflow integration, raised capital, and built the engineering team.</li>
								<li><strong>CodeMatic:</strong> Handles medical coding and billing accurately with artificial intelligence, reducing errors and speeding up reimbursement.</li>
								<li><strong>SumMatic:</strong> Summarizes all patient information from the EHR, giving physicians a quick overview before walking into the room.</li>
							</ul>
						</div>
					</div>

					<div class="row">
						<h4 class="row-date sub">Results <span class="results-note">(company-reported, as of July 2026)</span></h4>
						<div class="row-main">
							<div class="stats">
								<div class="stat">
									<span class="stat-figure">Thousands</span>
									<span class="stat-label">of clinicians using the platform</span>
								</div>
								<div class="stat">
									<span class="stat-figure">50%+</span>
									<span class="stat-label">reduction in documentation time</span>
								</div>
								<div class="stat">
									<span class="stat-figure">Scaled</span>
									<span class="stat-label">from prototype to production</span>
								</div>
							</div>
						</div>
					</div>

					<div class="row">
						<h4 class="row-date sub">Key Lessons</h4>
						<div class="row-main">
							<ul>
								<li><strong>Clinical workflow is everything.</strong> The best AI is worthless if it doesn't fit into how physicians actually work.</li>
								<li><strong>Accuracy isn't enough.</strong> You need trust, explainability, and easy correction when the AI gets it wrong.</li>
								<li><strong>Start with a real problem.</strong> We built for a pain point clinicians actually have, not a technology looking for a use case.</li>
							</ul>
						</div>
					</div>
				</div>

				<p class="case-link">
					<a class="tlink tlink--out" href="https://maticinside.ai/" target="_blank" rel="noopener noreferrer">Visit Matic Inside</a>
				</p>
			</div>
		</div>
	</section>

	<!-- ======= How I Can Help ======= -->
	<section class="chapter wrap" id="how-i-help">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">How I Can Help</h2>
				<p class="chapter-note">Different ways we might work together, depending on what you're building.</p>
			</div>

			<div class="chapter-body">
				<div class="ledger">
					<div class="ledger-item">
						<h3 class="ledger-title">For Research & Academia</h3>
						<p>Looking for collaboration on healthcare ML research, clinical validation studies, or interdisciplinary projects? I'm actively publishing and interested in meaningful research partnerships.</p>
						<ul class="dash-list">
							<li>ML generalization & robustness research</li>
							<li>Clinical validation study design</li>
							<li>Healthcare informatics collaboration</li>
							<li>PhD/graduate student mentorship</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">For Investors & Funds</h3>
						<p>Evaluating healthcare AI investments? I can provide technical due diligence, clinical feasibility analysis, and help separate genuine innovation from hype.</p>
						<ul class="dash-list">
							<li>Technical due diligence</li>
							<li>Clinical feasibility assessment</li>
							<li>Market landscape analysis</li>
							<li>Portfolio company advisory</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">For Health Systems & Hospitals</h3>
						<p>Implementing clinical AI, optimizing documentation workflows, or building internal data/AI capabilities? I can help with strategy, vendor evaluation, and ensuring solutions actually fit clinical workflows.</p>
						<ul class="dash-list">
							<li>Clinical AI implementation roadmaps</li>
							<li>EHR optimization & interoperability</li>
							<li>Staff training on AI tools</li>
							<li>Workflow analysis & redesign</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">For Healthcare AI Startups</h3>
						<p>Building a health tech product? I've been through it, from writing the first line of code to raising capital to scaling to thousands of users. I can help you avoid the mistakes I made.</p>
						<ul class="dash-list">
							<li>Product strategy & clinical validation</li>
							<li>Technical architecture review</li>
							<li>Go-to-market for clinical products</li>
							<li>Fundraising preparation</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Why I Build (philosophy) ======= -->
	<section class="philosophy" id="philosophy">
		<div class="wrap philo-grid">
			<div class="philo-head">
				<h2 class="chapter-title">Why I Build</h2>
				<p class="philo-note">The case for technology in medicine.</p>
			</div>

			<div class="philo-body">
				<span class="philo-mark" aria-hidden="true"></span>
				<blockquote class="philo-quote rv-fade" use:reveal>
					"The medical system is broken and technology will fix it."
				</blockquote>

				<div class="prose philo-prose">
					<p>The United States spends 18% of its GDP on healthcare, roughly $5.3 trillion per year, or about $15,000 per person. That's nearly double what other wealthy countries spend. Germany spends 12%. France spends 12%. Japan spends 11%. Switzerland, the second-highest spender, still comes in at $5,000 less per person than we do.</p>

					<p>And what do we get for it? Worse outcomes. US life expectancy is 78 years compared to 81+ in peer countries. Our maternal mortality rate is several times higher than most of Europe. We have higher rates of preventable deaths, unmanaged chronic disease, and medical errors.</p>

					<p>Yes, the US produces an outsized share of medical research and new drugs, and that matters. But people cannot afford healthcare. The average emergency room visit costs $2,700. A significant portion of Americans delay or skip care because of cost. The entire system is precarious, built on layers of bureaucracy, regulations stacked on regulations, billing codes, prior authorizations, and administrative overhead that serves no one.</p>

					<p>This system will eventually collapse under its own weight unless technology can make it more efficient. And it can. AI can eliminate hours of documentation. Automation can cut through administrative waste. Better data systems can catch errors before they happen. My focus is on building, using, and pioneering that technology.</p>
				</div>
			</div>
		</div>
	</section>
</main>

<style>
	/* ----- Get in Touch ----- */
	.email-anchor {
		display: inline-block;
		max-width: 100%;
		color: var(--ink);
		font-family: var(--body);
		font-size: clamp(1.2rem, 3vw, 2.4rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.15;
		overflow-wrap: anywhere;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.16em;
	}

	.contact-kv {
		margin-top: clamp(28px, 3.4vw, 44px);
	}

	.contact-kv dd {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.kv-desc {
		display: block;
		margin-bottom: 2px;
		color: var(--ink-2);
		font-weight: 400;
	}

	.connect {
		margin-top: clamp(36px, 4.4vw, 60px);
	}

	.connect-title {
		font-size: clamp(1.2rem, 1.6vw, 1.45rem);
		letter-spacing: -0.01em;
	}

	.connect > p {
		margin-top: 12px;
	}

	.connect .btn-row {
		margin-top: 20px;
	}

	.follow {
		margin-top: clamp(32px, 4vw, 52px);
		padding-top: 18px;
		border-top: 1px solid var(--rule);
	}

	.follow-title {
		color: var(--ink-2);
		font-family: var(--body);
		font-size: 0.88rem;
		font-weight: 600;
		letter-spacing: 0;
	}

	.follow-links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 28px;
		margin-top: 12px;
	}

	/* ----- Case study ----- */
	.case-head {
		margin-bottom: clamp(22px, 2.6vw, 34px);
	}

	.case-title {
		font-size: clamp(1.5rem, 2.2vw, 2rem);
		font-family: var(--display);
		font-weight: var(--display-weight);
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		letter-spacing: -0.012em;
		line-height: 1.15;
	}

	.case-tag {
		margin: 8px 0 0;
		color: var(--ink-2);
		font-size: 0.95rem;
		font-weight: 500;
	}

	.sub {
		letter-spacing: 0;
	}

	.results-note {
		display: block;
		margin-top: 4px;
		font-family: var(--body);
		font-size: 0.82rem;
		font-weight: 400;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.stat {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
		padding: 2px clamp(14px, 2vw, 28px) 4px;
		border-left: 1px solid var(--rule);
	}

	.stat:first-child {
		padding-left: 0;
		border-left: 0;
	}

	.stat-figure {
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(1.45rem, 2.2vw, 2.2rem);
		font-weight: var(--display-weight);
		letter-spacing: -0.015em;
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		line-height: 1;
	}

	.stat-label {
		color: var(--ink-2);
		font-size: 0.9rem;
		line-height: 1.4;
	}

	.case-link {
		margin-top: clamp(26px, 3vw, 38px);
	}

	/* ----- Philosophy ----- */
	.philosophy {
		border-top: 1px solid var(--rule);
		padding-block: clamp(56px, 8vw, 120px);
	}

	.philo-grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		row-gap: 32px;
	}

	.philo-head {
		grid-column: 1 / span 4;
	}

	.philo-note {
		max-width: 30ch;
		margin-top: 12px;
		color: var(--ink-2);
		font-size: 0.98rem;
		line-height: 1.5;
	}

	.philo-body {
		grid-column: 5 / -1;
		min-width: 0;
	}

	.philo-mark {
		display: block;
		width: 48px;
		height: 1px;
		margin-bottom: clamp(20px, 2.4vw, 30px);
		background: var(--rule-strong);
	}

	.philo-quote {
		margin: 0;
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(1.6rem, 3.1vw, 2.7rem);
		font-weight: var(--display-weight);
		letter-spacing: -0.015em;
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		line-height: 1.16;
		text-wrap: balance;
	}

	.philo-prose {
		margin-top: clamp(32px, 4vw, 56px);
		color: var(--ink-2);
	}

	@media (max-width: 859px) {
		.philo-head,
		.philo-body {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 599px) {
		.contact-kv > div {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 4px;
		}

		.stats {
			grid-template-columns: minmax(0, 1fr);
		}

		.stat,
		.stat:first-child {
			padding: 14px 0;
			border-left: 0;
			border-top: 1px solid var(--rule);
		}

		.stat:first-child {
			padding-top: 0;
			border-top: 0;
		}
	}
</style>
