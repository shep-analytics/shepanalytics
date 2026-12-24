<script>
	import { reveal } from '$lib/actions/reveal.js';
</script>

<svelte:head>
	<title>For Patients - Alex Sheppert, DO</title>
	<meta name="description" content="Information for current patients of Dr. Alex Sheppert, DO." />
	<link rel="canonical" href="https://www.alexsheppert.com/patients" />
	<meta property="og:title" content="For Patients - Alex Sheppert, DO" />
	<meta property="og:description" content="Information for current patients of Dr. Alex Sheppert, DO." />
	<meta property="og:url" content="https://www.alexsheppert.com/patients" />
	<meta name="twitter:title" content="For Patients - Alex Sheppert, DO" />
	<meta name="twitter:description" content="Information for current patients of Dr. Alex Sheppert, DO." />
</svelte:head>

<main id="main">
	<div class="wrap page-head">
		<div class="page-head__grid">
			<h1 class="page-title rv-rise" use:reveal>For Current Patients</h1>
			<p class="page-lede">For patients under my care at the Vancouver Clinic.</p>
		</div>
		<hr class="rule rule--ink rv-rule" use:reveal />
	</div>

	<section class="wrap intro">
		<picture class="intro__photo">
			<source type="image/webp" srcset="/assets/img/headshot-clinical-480.webp 480w, /assets/img/headshot-clinical-640.webp 640w, /assets/img/headshot-clinical-933.webp 933w" sizes="(max-width: 599px) 58vw, (max-width: 859px) 43vw, min(29vw, 480px)" />
			<img src="/assets/img/headshot-clinical.jpg" alt="Dr. Alex Sheppert in a white coat at the clinic" width="933" height="1400" fetchpriority="high" decoding="async" />
		</picture>
		<div class="intro__text">
			<p class="welcome">Welcome. This page has the information current patients need most: where I practice, how to reach my care team, and how to use your patient portal.</p>
			<div class="emergency" role="note" aria-labelledby="emergency-title">
				<h2 id="emergency-title" class="emergency__title">Medical Emergency?</h2>
				<p>If you are experiencing a medical emergency, <strong>call 911 immediately</strong>. Do not use this website or MyChart for emergencies.</p>
			</div>
		</div>
	</section>

	<section class="chapter wrap" aria-labelledby="where-i-practice">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 id="where-i-practice" class="chapter-title">Where I Practice</h2>
			</div>
			<div class="chapter-body ledger">
				<div class="ledger-item">
					<h3 class="ledger-title">Legacy Salmon Creek Medical Center</h3>
					<p>Inpatient hospital care</p>
					<p class="addr">2211 NE 139th St, Vancouver, WA 98686</p>
				</div>
				<div class="ledger-item">
					<h3 class="ledger-title">The Vancouver Clinic</h3>
					<p>Outpatient clinic</p>
					<p class="addr">Multiple locations in Vancouver, WA</p>
				</div>
			</div>
		</div>
	</section>

	<section class="chapter wrap" aria-labelledby="contact-care">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 id="contact-care" class="chapter-title">Contact for Patient Care</h2>
			</div>
			<div class="chapter-body">
				<p>For questions about your care, appointments, prescriptions, or medical concerns:</p>
				<h3 class="call-title">Call The Vancouver Clinic</h3>
				<a class="phone" href="tel:+13608822778">(360) 882-2778</a>
				<p class="hours">Patient Service Center: Monday - Friday, 7am - 5:30pm<br />Nurse Advice Line: Available 24/7</p>
			</div>
		</div>
	</section>

	<section class="chapter wrap" aria-labelledby="patient-portals">
		<hr class="rule rv-rule" use:reveal />
		<div class="chapter-grid">
			<div class="chapter-aside">
				<h2 id="patient-portals" class="chapter-title">Patient Portals</h2>
			</div>
			<div class="chapter-body">
				<p>For non-urgent communication, you can message through the appropriate patient portal:</p>
				<ul class="dash-list">
					<li>Send non-urgent messages to your care team</li>
					<li>View test results and medical records</li>
					<li>Request prescription refills</li>
					<li>Schedule appointments</li>
				</ul>
				<div class="btn-row portals">
					<a class="btn btn--solid" href="https://mychart.tvc.org/" target="_blank" rel="noopener noreferrer">Vancouver Clinic MyChart</a>
					<a class="btn" href="https://myhealth.lhs.org/" target="_blank" rel="noopener noreferrer">Legacy MyHealth</a>
				</div>
			</div>
		</div>
	</section>

	<section class="wrap note">
		<p class="note__text"><strong>Note:</strong> This personal website is for informational purposes only. For all medical questions and concerns, please contact The Vancouver Clinic directly or use MyChart.</p>
		<hr class="rule" />
	</section>
</main>

<style>
	.intro {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: clamp(16px, 2vw, 32px);
		row-gap: 32px;
		align-items: end;
		padding-block: clamp(32px, 4.4vw, 64px) clamp(48px, 6.5vw, 96px);
	}

	.intro__photo {
		grid-column: 1 / span 4;
		width: 100%;
	}

	/* The source ratio, so every rendition lays out to the same sub-pixel height. */
	.intro__photo img {
		aspect-ratio: 933 / 1400;
	}

	.intro__text {
		grid-column: 6 / -1;
		min-width: 0;
	}

	.welcome {
		max-width: 38ch;
		margin-bottom: clamp(28px, 3.4vw, 48px);
		color: var(--ink);
		font-family: var(--body);
		font-size: clamp(1.15rem, 1.7vw, 1.45rem);
		font-weight: 400;
		letter-spacing: -0.01em;
		line-height: 1.45;
	}

	.emergency {
		max-width: 52ch;
		padding-left: clamp(16px, 1.8vw, 24px);
		border-left: 3px solid var(--ink);
	}

	.emergency__title {
		margin-bottom: 8px;
		color: var(--ink);
		font-size: clamp(1.15rem, 1.5vw, 1.3rem);
		font-weight: 600;
	}

	.emergency p {
		color: var(--ink);
	}

	.addr {
		color: var(--ink-2);
		font-size: 0.94rem;
	}

	.call-title {
		margin-top: clamp(20px, 2.4vw, 30px);
		font-size: clamp(1.05rem, 1.4vw, 1.2rem);
		letter-spacing: -0.01em;
	}

	.phone {
		display: inline-block;
		margin-block: 6px 14px;
		font-family: var(--display);
		font-size: clamp(2rem, 4.5vw, 3.3rem);
		font-weight: var(--display-weight);
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.015em;
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		line-height: 1.05;
		white-space: nowrap;
	}

	.hours {
		color: var(--ink-2);
	}

	.portals {
		margin-top: clamp(22px, 2.6vw, 32px);
	}

	.note {
		padding-bottom: clamp(56px, 7vw, 104px);
	}

	.note__text {
		max-width: 72ch;
		margin-bottom: 18px;
		color: var(--ink-2);
		font-size: 0.94rem;
	}

	.note__text strong {
		color: var(--ink-2);
	}

	@media (max-width: 859px) {
		.intro__photo {
			grid-column: 1 / span 6;
		}

		.intro__text {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 599px) {
		.intro__photo {
			grid-column: 1 / span 8;
		}
	}
</style>
