<script>
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>Not Found</title>
</svelte:head>

<main id="main">
	<div class="wrap err">
		<p class="err__code">{$page.status}</p>
		<hr class="rule rule--ink" />
		<h1 class="err__title">Page not found</h1>
		<a class="btn" href="/">Go back home</a>
	</div>
</main>

<style>
	.err {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: flex-start;
		min-height: 62svh;
		padding-block: clamp(56px, 9vw, 132px) clamp(48px, 6vw, 88px);
	}

	.err__code {
		margin: 0 0 clamp(16px, 2vw, 28px);
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(5rem, 19vw, 14rem);
		font-weight: var(--display-weight);
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.03em;
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		line-height: 0.85;
	}

	.err .rule {
		width: 100%;
	}

	.err__title {
		margin-block: clamp(20px, 2.4vw, 32px) 24px;
		font-family: var(--display);
		font-size: clamp(1.7rem, 3.2vw, 2.5rem);
		font-weight: var(--display-weight);
		font-stretch: var(--display-width);
		font-variation-settings: var(--display-axes);
		letter-spacing: -0.015em;
		line-height: 1.1;
	}
</style>
