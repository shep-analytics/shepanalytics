<script>
	import { onMount } from 'svelte';
	import { personEntity, jsonLdScript } from '$lib/seo/person.js';
	import { reveal } from '$lib/actions/reveal.js';

	const sections = [
		{ id: 'experience', label: 'Experience' },
		{ id: 'education', label: 'Education' },
		{ id: 'publications', label: 'Publications' },
		{ id: 'talks', label: 'Talks' },
		{ id: 'memberships', label: 'Memberships' },
		{ id: 'honors', label: 'Honors' },
		{ id: 'research', label: 'Research' },
		{ id: 'skills', label: 'Skills' },
		{ id: 'languages', label: 'Languages' }
	];

	let current = '';
	let printResume;

	onMount(() => {
		printResume = () => window.print();
		if (typeof IntersectionObserver === 'undefined') return;
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) current = entry.target.id;
				}
			},
			{ rootMargin: '-30% 0px -60% 0px' }
		);
		for (const s of sections) {
			const el = document.getElementById(s.id);
			if (el) io.observe(el);
		}
		return () => io.disconnect();
	});
</script>

<svelte:head>
	<title>Resume - Alex Sheppert</title>
	<meta name="description" content="Resume of Alex Sheppert, DO/PhD/MBA — internal medicine physician, AI researcher, and healthcare technology founder." />
	<link rel="canonical" href="https://www.alexsheppert.com/resume" />
	<meta property="og:title" content="Resume - Alex Sheppert" />
	<meta property="og:description" content="Resume of Alex Sheppert, DO/PhD/MBA — internal medicine physician, AI researcher, and healthcare technology founder." />
	<meta property="og:url" content="https://www.alexsheppert.com/resume" />
	<meta name="twitter:title" content="Resume - Alex Sheppert" />
	<meta name="twitter:description" content="Resume of Alex Sheppert, DO/PhD/MBA — internal medicine physician, AI researcher, and healthcare technology founder." />
	{@html jsonLdScript({ '@context': 'https://schema.org', '@type': 'ProfilePage', url: 'https://www.alexsheppert.com/resume', mainEntity: personEntity })}
</svelte:head>

<main id="main">
	<header class="wrap page-head resume-head">
		<div class="page-head__grid">
			<h1 class="page-title rv-rise" use:reveal>Resume</h1>
			<p class="page-lede">Professional experience in medicine, technology, and research</p>
			<div class="head-actions">
				<button type="button" class="btn" on:click={printResume}>Print</button>
			</div>
		</div>
		<hr class="rule rule--ink rv-rule" use:reveal />
	</header>

	<nav class="jumpbar" aria-label="Resume sections">
		<div class="wrap">
			<ul class="jumpbar__list">
				{#each sections as s}
					<li>
						<a href="#{s.id}" aria-current={current === s.id ? 'true' : undefined}>{s.label}</a>
					</li>
				{/each}
			</ul>
		</div>
	</nav>

	<!-- ======= Experience ======= -->
	<section class="chapter wrap" id="experience">
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Professional Experience</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<article class="row">
						<p class="row-date">June 2025 - Present</p>
						<div class="row-main">
							<h3 class="row-title">Internal Medicine Resident Physician</h3>
							<p class="row-org"><a href="https://www.legacyhealth.org/">Legacy Salmon Creek</a>, Vancouver, WA</p>
							<ul>
								<li><a href="https://www.legacyhealth.org/">Legacy</a> is one of the largest medical systems in the Pacific Northwest</li>
								<li>Also work across the street at <a href="https://tvc.org/">The Vancouver Clinic</a></li>
							</ul>
						</div>
					</article>

					<article class="row">
						<p class="row-date">January 2023 - Present</p>
						<div class="row-main">
							<h3 class="row-title">Founder &amp; CTO</h3>
							<p class="row-org"><a href="https://maticinside.ai/">Matic Inside</a> (formerly Scribematic)</p>
							<ul>
								<li><a href="https://maticinside.ai/">Matic Inside</a> is an AI company that automates note-taking for thousands of clinicians worldwide</li>
								<li>Wrote the initial AI code, raised capital, and hired programmers</li>
								<li>Passed CEO role to investors but remain involved as a stakeholder</li>
							</ul>
						</div>
					</article>

					<article class="row">
						<p class="row-date">January 2019 - January 2024</p>
						<div class="row-main">
							<h3 class="row-title">CEO and Senior Engineer</h3>
							<p class="row-org"><a href="https://comptus.tech/">Comptus Technologies</a>, Provo, UT</p>
							<ul>
								<li><a href="https://comptus.tech/">Comptus</a> is a group of AI Engineers and mathematicians that take contracts to build AI systems for other companies</li>
								<li>Niche market focused on trading firms, prop funds, and hedge funds</li>
							</ul>
						</div>
					</article>

					<article class="row">
						<p class="row-date">January 2023 - May 2025</p>
						<div class="row-main">
							<h3 class="row-title">Ringside Medical Assistant &amp; Technology Consultant</h3>
							<p class="row-org"><a href="https://www.fiercefightingchampionship.com/">Fierce Fighting Championship</a>, SLC, UT</p>
							<ul>
								<li><a href="https://www.fiercefightingchampionship.com/">Fierce Fighting Championship</a> is an MMA promotion local to the Rocky Mountains</li>
								<li>Assist ringside for medical problems on fight nights and update medical database</li>
							</ul>
						</div>
					</article>

					<article class="row">
						<p class="row-date">2021 - 2022</p>
						<div class="row-main">
							<h3 class="row-title">Programming Instructor</h3>
							<p class="row-org"><a href="https://www.udemy.com/">Udemy</a>/Online</p>
							<ul>
								<li>Created a programming course on <a href="https://www.udemy.com/">Udemy</a> for Python</li>
								<li>More than 37,000 students worldwide have taken the course (as of July 2026)</li>
								<li>Course maintains a rating of 4.8 stars after hundreds of ratings (as of July 2026)</li>
								<li><a href="https://www.udemy.com/user/alex-sheppert/">My Udemy Profile</a></li>
							</ul>
						</div>
					</article>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Education ======= -->
	<section class="chapter wrap" id="education">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Education</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<article class="row">
						<p class="row-date">2021 - May 2025</p>
						<div class="row-main">
							<h3 class="row-title">Doctor of Osteopathic Medicine (DO)</h3>
							<p class="row-org"><a href="https://noorda.edu/">Noorda College of Osteopathic Medicine</a></p>
						</div>
					</article>

					<article class="row">
						<p class="row-date">2021 - May 2025</p>
						<div class="row-main">
							<h3 class="row-title">PhD in Artificial Intelligence</h3>
							<p class="row-org"><a href="https://www.captechu.edu/">Capitol Technology University</a></p>
							<p>Dissertation: <a href="https://www.proquest.com/docview/3213155845">"Overcoming Overfitting: A New Approach to ML Generalization"</a></p>
						</div>
					</article>

					<article class="row">
						<p class="row-date">2022 - 2024</p>
						<div class="row-main">
							<h3 class="row-title">Master of Business Administration (MBA)</h3>
							<p class="row-org"><a href="https://www.uvu.edu/">Utah Valley University</a></p>
						</div>
					</article>

					<article class="row">
						<p class="row-date">2017 - 2021</p>
						<div class="row-main">
							<h3 class="row-title">Bachelor of Science in Economics</h3>
							<p class="row-org"><a href="https://www.byu.edu/">Brigham Young University</a></p>
						</div>
					</article>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Publications ======= -->
	<section class="chapter wrap" id="publications">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Publications</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<div class="group">
						<h3 class="group-head">Patents</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://patents.google.com/patent/US20260057887A1/">"System and Method Using Speech-to-Text Artificial Intelligence to Transcribe a Doctor-Patient Interaction Into a Text Form"</a> <span class="cite-meta">Application #19/372,012, 2026 (patent pending)</span></li>
							<li><a class="cite-title" href="https://patentsgazette.uspto.gov/week24/OG/html/1547-3/US12659181-20260616.html">"Method and process for the secure external validation of blockchain addresses using a computer program"</a> <span class="cite-meta">Patent #12,659,181, June 16, 2026</span></li>
							<li><a class="cite-title" href="https://patents.google.com/patent/US11875339B1/">"Method and apparatus for collecting and distributing secured data"</a> <span class="cite-meta">Patent #11875339, 2024</span></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Book</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://www.amazon.com/Science-Getting-Shape-Alexander-Sheppert/dp/B0BXNKDK9Y">"The Science of Getting in Shape"</a> <span class="cite-meta">ISBN: 9798370618079, 2023</span></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Peer-Reviewed Articles</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://journalofhealthcarefinance.com/index.php/jhf/article/view/301">"Bidirectional AI in Claims and Documentation: Co-evolution, Denial Inflation, and the Case for Transparency"</a> <span class="cite-meta">Journal of Healthcare Finance (Commentary), Vol 50, Issue 1, Fall 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.1093/jamia/ocag069">"Reasoning or reciting? A temporal contamination audit of large language models in clinical medicine"</a> <span class="cite-meta">Journal of the American Medical Informatics Association (JAMIA), 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.1016/j.ijmedinf.2026.106550">"Large language models exhibit greater diagnostic anchoring than physicians in a forced-choice vignette study"</a> <span class="cite-meta">International Journal of Medical Informatics, Vol 219, 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.7759/cureus.111172">"Rethinking Serotonin in Depression: Toward a Modern Clinical Framework"</a> <span class="cite-meta">Cureus Journal of Medical Science (Editorial), 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.3389/frai.2026.1794271">"Techniques for mitigating overfitting in machine learning: a comprehensive review, taxonomy, and practical guide"</a> <span class="cite-meta">Frontiers in Artificial Intelligence, Vol 9, 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.3390/jrfm19010060">"The GT-Score: A Robust Objective Function for Reducing Overfitting in Data-Driven Trading Strategies"</a> <span class="cite-meta">Journal of Risk and Financial Management, Vol 19, Issue 1, January 2026</span></li>
							<li><a class="cite-title" href="https://doi.org/10.1021/acs.jpca.3c03389">"Structural analysis of non-native peptide-based catalysts using 2D NMR-guided MD simulations"</a> <span class="cite-meta">The Journal of Physical Chemistry A, Vol 127, 2023</span></li>
							<li><a class="cite-title" href="https://doi.org/10.3389/fmed.2024.1452465">"Effectiveness of osteopathic craniosacral techniques: a meta-analysis"</a> <span class="cite-meta">Frontiers in Medicine, 2024</span></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Abstracts &amp; Posters</h3>
						<ul class="cite-list">
							<li><span class="cite-title">"Prediction of migraine status from cervical radiographs using a machine learning model"</span> <span class="cite-meta">Roseman Research Symposium 2023</span></li>
							<li><span class="cite-title">"Ketamine vs etomidate as an induction agent in RSI in patients with COVID-19"</span> <span class="cite-meta">AAEM Scientific Assembly 2024 (<a href="https://www.aaem.org/wp-content/uploads/2024/04/Poster-Listing-FINAL-LISTING.pdf">poster listing</a>)</span></li>
							<li><a class="cite-title" href="https://ecommons.roseman.edu/researchsymposium/2022/postergroup6/4/">"Number of active social media users as a predictor of HIPAA infringements"</a> <span class="cite-meta">Roseman Research Symposium 2022</span></li>
							<li><span class="cite-title">"A Case of Recurrent UTIs and Acute Appendicitis in a Patient with a History of Appendectomy"</span> <span class="cite-meta">Noorda Research Symposium 2024</span></li>
							<li><span class="cite-title">"Pigtail Catheter Retention in emergent thoracostomy: A Case Review"</span> <span class="cite-meta">ACOS Annual Clinical Assembly 2022 (<a href="https://www.eventScribe.com/upload/planner/PDFs/2022ACAProgramBook_Digital_86.pdf">program book</a>)</span></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Forbes Articles</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://www.forbes.com/councils/forbestechcouncil/2026/02/25/taste-the-most-valuable-skill-in-the-new-world-ai-economy/">"Taste: The Most Valuable Skill In The New World AI Economy"</a> <span class="cite-meta">Forbes Technology Council, February 2026</span></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Other</h3>
						<ul class="cite-list">
							<li>Reviewer for <a href="https://imjtm.org/">Intermountain Journal of Translational Medicine</a></li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Talks ======= -->
	<section class="chapter wrap" id="talks">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Talks</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<div class="group">
						<h3 class="group-head">Invited Talks &amp; Presentations</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://www.linkedin.com/posts/maticinside_m-jordon-brooks-svp-product-solutions-at-activity-7525937950765895681-HbZ8">"Unlocking athenahealth APIs to Power AI-Native Care"</a> <span class="cite-meta">athenahealth Thrive (with M. Jordon Brooks, Catalyst Health Group), 2026</span></li>
							<li><a class="cite-title" href="https://ce.bswhealth.com/2026julianwells#group-tabs-node-course-default2">"AI in Medicine"</a> <span class="cite-meta">Julian Wells Lectureship, Baylor University Medical Center, June 2026</span></li>
							<li><a class="cite-title" href="https://www.facebook.com/MaticInsideAI/photos/alex-sheppert-returned-to-the-noorda-college-of-osteopathic-medicine-campus-foll/863685466742846/">"AI in Medicine"</a> <span class="cite-meta">Monthly Research Lecture Series, <a href="https://noorda.edu/">Noorda College of Osteopathic Medicine</a>, April 2026</span></li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Memberships ======= -->
	<section class="chapter wrap" id="memberships">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Professional Memberships</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<article class="row">
						<p class="row-date">2025 - Present</p>
						<div class="row-main">
							<h3 class="row-title"><a href="https://councils.forbes.com/profile/Alexander-Sheppert-Founder-CTO-Resident-Internal-Medicine-Physician-Matic/7a750b68-cbe0-4865-b09a-84f88eb026cd">Forbes Technology Council</a></h3>
							<p>Invitation-only organization for senior technology executives</p>
						</div>
					</article>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Honors ======= -->
	<section class="chapter wrap" id="honors">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Honors &amp; Activities</h2>
			</div>
			<div class="chapter-body">
				<div class="rows">
					<div class="group">
						<h3 class="group-head">Professional Honors</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://klasresearch.com/report/2026-klas-emerging-solutions-top-20/4057">2026 KLAS Emerging Solutions Top 20</a> <span class="cite-meta">Improve Clinician Experience category — Matic Inside; accepted the award at HLTH USA, November 2026 (<a href="https://maticinside.ai/blog/built-around-the-physician-matic-named-to-the-2026-klas-emerging-solutions-top-20/">announcement</a>)</span></li>
							<li><a class="cite-title" href="https://www.dmagazine.com/business-economy/2026/11/d-ceo-releases-the-2027-dallas-500/">Emerging Leader, D CEO 2027 Dallas 500</a></li>
							<li><a class="cite-title" href="https://www.dmagazine.com/business-economy/2026/10/finalists-announced-d-ceos-innovation-awards-2027/">Finalist, Emerging Leader of the Year, D CEO 2027 Innovation Awards</a></li>
						</ul>
					</div>

					<div class="group">
						<h3 class="group-head">Chess</h3>
						<ul class="cite-list">
							<li><a class="cite-title" href="https://worldchess.com/profile/879467">Recognized chess title — Arena Candidate Master, FIDE Online Arena</a></li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Research Focus ======= -->
	<section class="chapter chapter--wide wrap" id="research">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Current Research Focus</h2>
				<p class="chapter-note">What I'm actively working on and thinking about</p>
			</div>
			<div class="chapter-body">
				<div class="ledger ledger--three">
					<div class="ledger-item">
						<h3 class="ledger-title">ML Generalization</h3>
						<p>My PhD dissertation focused on overfitting in machine learning. I originally worked in the financial sector, publishing in math and economics journals on ML and finance. I'm continuing this work in healthcare, where overfitting on training data and poor generalization to real clinical populations remains a major unsolved problem.</p>
						<ul class="tags">
							<li>Overfitting</li>
							<li>Robustness</li>
							<li>Clinical Validation</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">Clinical Artificial Intelligence</h3>
						<p>How do we best use AI to document medical encounters, speed up the process of seeing patients, and increase physicians' ability to provide care effectively?</p>
						<ul class="tags">
							<li>NLP</li>
							<li>Medical Documentation</li>
							<li>Workflow Integration</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">Machine Learning Optimization</h3>
						<p>I've been doing a lot of work in making machine learning more efficient and benchmarking various artificial intelligence systems. How do we get better performance with fewer resources?</p>
						<ul class="tags">
							<li>Efficiency</li>
							<li>Benchmarking</li>
							<li>Optimization</li>
						</ul>
					</div>
				</div>

				<div class="cta">
					<p>Interested in collaboration? I'm actively looking for research partnerships in healthcare AI.</p>
					<a href="/contact" class="tlink">Get in touch</a>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Skills ======= -->
	<section class="chapter wrap" id="skills">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Skills &amp; Expertise</h2>
				<p class="chapter-note">Technical capabilities and domain expertise</p>
			</div>
			<div class="chapter-body">
				<div class="ledger">
					<div class="ledger-item">
						<h3 class="ledger-title">Clinical NLP &amp; Ambient Documentation</h3>
						<p>Built Matic Inside's ambient documentation platform from prototype to production.</p>
						<ul class="tags">
							<li>Ambient Scribe</li>
							<li>Clinical NLP</li>
							<li>Workflow Integration</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">Model Evaluation &amp; Robustness</h3>
						<p>Peer-reviewed research on ML generalization, temporal contamination, and diagnostic reliability.</p>
						<ul class="tags">
							<li>Generalization</li>
							<li>Benchmarking</li>
							<li>Diagnostic Reliability</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">Full-Stack ML Engineering</h3>
						<p>Python/PyTorch pipelines, cloud deployment, and production clinical integrations.</p>
						<ul class="tags">
							<li>Python / PyTorch</li>
							<li>Cloud Deployment</li>
							<li>Clinical Integration</li>
						</ul>
					</div>

					<div class="ledger-item">
						<h3 class="ledger-title">Product &amp; Company Leadership</h3>
						<p>Founded and scaled a clinical AI company while completing DO + PhD.</p>
						<ul class="tags">
							<li>Founding</li>
							<li>Fundraising</li>
							<li>Team Building</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ======= Languages ======= -->
	<section class="chapter wrap" id="languages">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 class="chapter-title">Languages</h2>
			</div>
			<div class="chapter-body">
				<dl class="kv">
					<div>
						<dt>English</dt>
						<dd>Native</dd>
					</div>
					<div>
						<dt>Spanish</dt>
						<dd>Fluent</dd>
					</div>
					<div>
						<dt>Yucatecan Mayan</dt>
						<dd>Conversational</dd>
					</div>
				</dl>
			</div>
		</div>
	</section>
</main>

<style>
	.resume-head {
		padding-top: clamp(40px, 5vw, 72px);
	}

	/* Title, subtitle and Print share one row and one baseline. */
	.resume-head .page-head__grid {
		align-items: last baseline;
		padding-bottom: clamp(22px, 2.2vw, 32px);
	}

	.resume-head .page-title {
		grid-column: 1 / span 6;
	}

	.resume-head .page-lede {
		grid-column: 7 / span 4;
	}

	.head-actions {
		grid-column: 11 / -1;
		justify-self: end;
	}

	/* Sticky section jump bar */
	.jumpbar {
		position: sticky;
		top: var(--nav-h);
		z-index: 50;
		background: var(--paper);
		border-bottom: 1px solid var(--rule);
	}

	.jumpbar__list {
		display: flex;
		gap: clamp(18px, 2.2vw, 32px);
		min-width: 0;
		overflow-x: auto;
		white-space: nowrap;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}

	.jumpbar__list::-webkit-scrollbar {
		display: none;
	}

	.jumpbar__list a {
		display: inline-block;
		padding-block: 14px 12px;
		color: var(--ink-2);
		font-size: 0.92rem;
		font-weight: 600;
		text-decoration: none;
		border-bottom: 2px solid transparent;
		transition:
			color 180ms ease,
			border-color 180ms ease;
	}

	.jumpbar__list a:hover,
	.jumpbar__list a:active,
	.jumpbar__list a[aria-current='true'] {
		color: var(--ink);
		border-bottom-color: var(--accent);
	}

	/* A tighter chapter rhythm than the other inner pages: this one is long. */
	.chapter {
		padding-block: clamp(28px, 2.9vw, 42px);
	}

	.chapter-grid {
		padding-top: clamp(18px, 1.7vw, 24px);
	}

	.ledger-item {
		padding-block: clamp(20px, 1.9vw, 26px) clamp(22px, 2vw, 28px);
	}

	.chapter + .chapter {
		padding-top: 0;
	}

	.chapter[id] {
		scroll-margin-top: calc(var(--nav-h) + 64px);
	}

	/* The label rides along as its chapter scrolls. The padding (cancelled by the
	   margin at rest) drops the words clear of the jump bar above the stick line. */
	.chapter-aside {
		grid-column: 1 / span 3;
		position: sticky;
		top: 5.5rem;
		margin-top: -2.25rem;
		padding-top: 2.25rem;
	}

	.row {
		grid-template-columns: 14.5rem minmax(0, 1fr);
		column-gap: 2rem;
	}

	.row-date {
		padding-top: 0.4em;
		font-size: 0.82rem;
		white-space: nowrap;
	}

	.chapter-body {
		grid-column: 4 / -1;
		line-height: 1.52;
	}

	.chapter--wide .chapter-aside,
	.chapter--wide .chapter-body {
		grid-column: 1 / -1;
	}

	.chapter--wide .chapter-note {
		max-width: none;
	}

	.rows > :global(* + *) {
		margin-top: clamp(16px, 1.3vw, 18px);
		padding-top: clamp(16px, 1.3vw, 18px);
	}

	/* Dense reference text: links carry a muted hairline, ultramarine on hover. */
	.chapter-body a:not(.tlink) {
		text-decoration-color: var(--rule);
	}

	.chapter-body a:not(.tlink):hover {
		text-decoration-color: var(--accent);
	}

	/* Linked titles rest on a tinted underline: some citations have no link, and
	   the difference has to show without hovering. */
	.chapter-body a.cite-title {
		text-decoration-color: var(--rule-strong);
		text-underline-offset: 0.2em;
	}

	.chapter-body a.cite-title:hover {
		text-decoration-color: var(--accent);
	}

	.row-title a {
		text-decoration-line: none;
	}

	.row-title a:hover {
		text-decoration-line: underline;
	}

	/* Undated groups read straight down: the category name sits directly above
	   its citations, which run the full reading column. */
	.rows > .group + .group {
		margin-top: clamp(26px, 2.4vw, 34px);
		padding-top: clamp(16px, 1.4vw, 20px);
		border-top: 1px solid var(--rule-strong);
	}

	.group-head {
		margin-bottom: 14px;
		font-family: var(--display);
		font-size: 1.25rem;
		font-weight: var(--display-weight);
		letter-spacing: 0;
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		line-height: 1.25;
	}

	.group .cite-list > li {
		padding-block: 13px;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}

	.group .cite-list > li:first-child {
		padding-top: 1px;
	}

	.group .cite-list > li:last-child {
		padding-bottom: 0;
	}

	/* Title in ink, citation in slate on its own line. */
	.cite-title {
		color: var(--ink);
		font-weight: 600;
	}

	.cite-meta {
		display: block;
		margin-top: 4px;
		color: var(--ink-2);
		font-size: 0.96rem;
		line-height: 1.5;
	}

	.cite-meta a {
		color: inherit;
	}

	/* Every language name stays on one line. */
	.kv > div {
		grid-template-columns: 10rem minmax(0, 1fr);
	}

	.kv dt {
		white-space: nowrap;
	}

	.row-main {
		overflow-wrap: anywhere;
	}

	/* Three research threads, three columns: no empty fourth cell. */
	@media (min-width: 1000px) {
		.ledger--three {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.ledger--three .ledger-item {
			padding-inline: 0 clamp(18px, 2.2vw, 32px);
			border-left: 0;
		}

		.ledger--three .ledger-item + .ledger-item {
			padding-left: clamp(18px, 2.2vw, 32px);
			border-left: 1px solid var(--rule);
		}

		.ledger--three .ledger-item:last-child {
			padding-right: 0;
		}
	}

	@media (max-width: 999px) {
		.ledger--three {
			grid-template-columns: minmax(0, 1fr);
		}

		.ledger--three .ledger-item {
			padding-inline: 0;
			border-left: 0;
		}
	}

	.cta {
		margin-top: clamp(24px, 2.6vw, 34px);
	}

	.cta p {
		margin-bottom: 12px;
	}

	@media (max-width: 859px) {
		.resume-head .page-title {
			grid-column: 1 / span 8;
			grid-row: 1;
		}

		.head-actions {
			grid-column: 9 / -1;
			grid-row: 1;
		}

		.resume-head .page-lede {
			grid-column: 1 / -1;
			grid-row: 2;
		}

		.chapter-aside,
		.chapter-body {
			grid-column: 1 / -1;
		}

		.chapter-aside {
			position: static;
			margin-top: 0;
			padding-top: 0;
		}
	}

	@media (max-width: 599px) {
		.row {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media print {
		.jumpbar,
		.head-actions {
			display: none;
		}

		.row,
		.group li,
		.ledger-item {
			break-inside: avoid;
		}
	}
</style>
