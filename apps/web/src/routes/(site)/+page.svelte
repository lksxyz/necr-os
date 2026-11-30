<script lang="ts">
	import ArchiveTimeline from '#lib/ArchiveTimeline.svelte';
	import CollectionLabel from '#lib/CollectionLabel.svelte';
	import { osList } from '#lib/os.ts';

	const byYear = [...osList].sort((a, b) => a.year - b.year);
	const featured = byYear[0];
</script>

<svelte:head>
	<title>NecrOS: old operating systems that still boot</title>
	<meta
		name="description"
		content="A catalog of old operating systems, command-line and desktop, that boot in a browser tab."
	/>
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
	<div class="intro">
		<h1 id="hero-title">Dead operating systems, switched back on.</h1>
		<p class="keeper">
			NecrOS keeps the operating systems the world buried. Pick one, and it wakes in this tab, with
			its own screen, sound and serial console.
		</p>
		{#if byYear.length > 0}
			<a class="all" href="/os">Browse the full catalog</a>
		{/if}
	</div>

	{#if featured}
		<div class="plinth">
			<p class="kicker keeper">The oldest grave in the archive</p>
			<CollectionLabel os={featured} heading="h2">
				{#snippet footer()}
					<a class="btn btn-primary" href="/os/{featured.slug}?boot=1">Boot {featured.name}</a>
				{/snippet}
			</CollectionLabel>
		</div>
	{/if}
</section>

{#if byYear.length > 0}
	<section class="timeline" aria-labelledby="timeline-title">
		<header class="timeline-head">
			<h2 id="timeline-title">The collection by decade</h2>
			<p>Every system boots on its own page.</p>
		</header>
		<ArchiveTimeline machines={byYear} />
	</section>
{:else}
	<section class="empty" role="status">
		<p>The archive is empty. Add a machine to <code class="mono">src/lib/os.ts</code> and it rests here.</p>
	</section>
{/if}

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		gap: 40px 72px;
		align-items: center;
		padding-block: 24px 96px;
	}

	.intro {
		display: grid;
		gap: 24px;
		justify-items: start;
	}

	h1 {
		font-size: clamp(2.5rem, 6vw, 4.25rem);
		font-weight: 700;
		line-height: 1.02;
		max-width: 12ch;
	}

	.intro p {
		max-width: 40ch;
		color: var(--muted);
		font-size: 18px;
		line-height: 1.5;
	}

	.all {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
	}

	.plinth {
		display: grid;
		gap: 12px;
	}

	.kicker {
		color: var(--muted);
		font-size: 16px;
	}

	.timeline {
		padding-block: 24px;
	}

	.timeline-head {
		max-width: 620px;
		margin-bottom: 40px;
	}

	.timeline-head h2 {
		font-size: clamp(2rem, 5vw, 3.25rem);
	}

	.timeline-head p {
		max-width: 42ch;
		margin-top: 12px;
		color: var(--muted);
		font-size: 17px;
	}

	.empty {
		padding: 32px;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--r-label);
	}

	code {
		font-size: 0.9em;
	}

	@media (max-width: 900px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 8px 64px;
		}
	}

</style>
