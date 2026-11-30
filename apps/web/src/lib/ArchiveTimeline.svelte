<script lang="ts">
	import type { RetroOS } from '#lib/os.ts';

	let { machines }: { machines: RetroOS[] } = $props();

	const decades = $derived(
		machines.reduce<Array<{ decade: number; machines: RetroOS[] }>>((groups, machine) => {
			const decade = Math.floor(machine.year / 10) * 10;
			const current = groups.at(-1);
			if (current?.decade === decade) current.machines.push(machine);
			else groups.push({ decade, machines: [machine] });
			return groups;
		}, [])
	);
</script>

<div class="shelves">
	{#each decades as group (group.decade)}
		<section class="shelf" aria-labelledby="decade-{group.decade}">
			<h3 id="decade-{group.decade}">{group.decade}s</h3>
			<ol>
				{#each group.machines as machine (machine.slug)}
					<li>
						<a href="/os/{machine.slug}">
							<span class="year mono">{machine.year}</span>
							<span class="name">{machine.name}</span>
							<span class="kind">{machine.kind === 'cli' ? 'CLI' : 'Desktop'}</span>
						</a>
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</div>

<style>
	.shelves { display: grid; gap: 44px; }
	.shelf { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 24px; }
	h3 { align-self: start; padding-top: 4px; color: var(--amber-ink); font-family: var(--font-mono); font-size: 26px; font-variant-numeric: tabular-nums; }
	ol { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 0; padding: 0; border-top: 2px solid var(--text); list-style: none; }
	li { min-width: 0; border-bottom: 1px solid var(--line); }
	li:nth-child(odd) { border-right: 1px solid var(--line); }
	a { display: grid; grid-template-columns: 48px minmax(0, 1fr); grid-template-areas: 'year name' 'year kind'; gap: 1px 12px; min-width: 0; min-height: 70px; padding: 13px 14px; text-decoration: none; transition: background-color var(--fast) var(--ease), transform var(--fast) var(--ease); }
	.year { grid-area: year; align-self: center; color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
	.name { grid-area: name; min-width: 0; overflow-wrap: anywhere; font-family: var(--font-serif); font-size: 18px; font-weight: 700; }
	.kind { grid-area: kind; color: var(--muted); font-size: 11px; }
	@media (hover: hover) and (pointer: fine) { a:hover { position: relative; background: var(--surface); transform: translateY(-2px); } }
	a:active { transform: translateY(1px); }
	@media (max-width: 720px) {
		.shelf { grid-template-columns: 1fr; gap: 10px; }
		ol { grid-template-columns: 1fr; }
		li:nth-child(odd) { border-right: 0; }
	}
</style>
