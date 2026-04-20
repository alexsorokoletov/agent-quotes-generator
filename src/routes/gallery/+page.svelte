<script lang="ts">
	import TerminalCard from '$lib/components/TerminalCard.svelte';
	import { CURATED_QUOTES } from '$lib/quotes.js';
	import { AGENTS } from '$lib/agents.js';
	import { encodeState } from '$lib/share.js';

	function hashFor(id: string, state: Parameters<typeof encodeState>[0]): string {
		const params = new URLSearchParams();
		params.set('s', encodeState(state));
		params.set('q', id);
		return `/share?${params.toString()}`;
	}

	const total = CURATED_QUOTES.length;
</script>

<svelte:head>
	<title>agent-quotes — gallery</title>
</svelte:head>

<header class="topstrip rise">
	<h1 class="brand-wrap">
		<a class="brand" href="/" aria-label="agent-quotes home">
			<span class="mark" aria-hidden="true">✦</span>
			<span class="brand-name">agent-quotes</span>
		</a>
	</h1>
	<span class="rule" aria-hidden="true"></span>
	<span class="location label-mono" aria-hidden="true">/ gallery</span>
</header>

<main class="gallery-wrap rise">
	<div class="ledger" aria-hidden="true">
		<span class="label-mono">collected</span>
		<span class="count">{total}</span>
		<span class="label-mono">moments of agentic overconfidence</span>
	</div>

	<section class="sheet" aria-label="Curated quotes">
		{#each CURATED_QUOTES as quote, i (quote.id)}
			<a
				class="card rise"
				style:animation-delay={`${(i + 1) * 40}ms`}
				href={hashFor(quote.id, quote.state)}
				data-testid="gallery-card"
				data-id={quote.id}
			>
				<div class="card-head">
					<span class="idx">{String(i + 1).padStart(2, '0')}</span>
					<span class="sep" aria-hidden="true">/</span>
					<span class="of">{String(total).padStart(2, '0')}</span>
					<span class="agent" style:color={AGENTS[quote.state.agent].brandColor}>
						{AGENTS[quote.state.agent].label}
					</span>
				</div>
				<h2>{quote.title}</h2>
				<div class="mini">
					<TerminalCard state={quote.state} />
				</div>
				<div class="card-foot">
					<span class="label-mono">open</span>
					<span class="arrow" aria-hidden="true">→</span>
				</div>
			</a>
		{/each}
	</section>
</main>

<style>
	.topstrip {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 1.25rem clamp(1.25rem, 4vw, 3rem);
		max-inline-size: 88rem;
		margin-inline: auto;
	}
	.brand-wrap {
		margin: 0;
		font: inherit;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		text-decoration: none;
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		font-weight: 400;
	}
	.brand:hover {
		color: var(--accent);
	}
	.mark {
		color: var(--accent);
	}
	.brand-name {
		font-weight: 500;
	}
	.rule {
		display: block;
		block-size: 1px;
		background: var(--line);
	}
	.location {
		color: var(--muted);
	}

	.gallery-wrap {
		max-inline-size: 88rem;
		margin-inline: auto;
		padding: 0.25rem clamp(1.25rem, 4vw, 3rem) 4rem;
		border-block-start: 1px solid var(--line);
	}
	.ledger {
		display: inline-flex;
		align-items: baseline;
		gap: 0.6rem;
		padding-block: 1.5rem 1.75rem;
	}
	.count {
		font-family: var(--font-display);
		font-optical-sizing: auto;
		font-weight: 400;
		font-size: clamp(2.5rem, 6vw, 4rem);
		line-height: 0.9;
		letter-spacing: -0.04em;
		font-variation-settings: 'SOFT' 60, 'opsz' 96;
		color: var(--fg);
	}

	.sheet {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		gap: 1rem;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		padding: 0.9rem 0.95rem 0.8rem;
		border-radius: var(--radius);
		border: 1px solid var(--line);
		background: var(--surface);
		color: inherit;
		text-decoration: none;
		position: relative;
		transition: border-color 0.18s, transform 0.18s, background 0.18s;
	}
	.card:hover {
		border-color: var(--accent-line);
		transform: translateY(-2px);
		background: var(--surface-2);
	}
	.card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.card-head {
		display: grid;
		grid-template-columns: auto auto auto 1fr;
		align-items: baseline;
		gap: 0.35rem;
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--dim);
		text-transform: uppercase;
	}
	.idx {
		color: var(--accent);
		font-weight: 500;
	}
	.sep {
		color: var(--dimmer);
	}
	.of {
		color: var(--dimmer);
	}
	.agent {
		margin-inline-start: auto;
		font-weight: 500;
		opacity: 0.9;
	}

	/* Gallery uses h2 for each card title since the brand takes h1 on the page. */
	h2 {
		margin: 0 0.15rem 0.15rem;
		font-family: var(--font-display);
		font-optical-sizing: auto;
		font-weight: 400;
		font-size: 1.35rem;
		line-height: 1.05;
		letter-spacing: -0.02em;
		font-variation-settings: 'SOFT' 70, 'opsz' 24;
		color: var(--fg);
	}
	.card:hover h2 {
		color: var(--accent);
	}

	.mini {
		container-type: inline-size;
	}

	.card-foot {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding-inline: 0.15rem;
		padding-block-start: 0.25rem;
		color: var(--dim);
	}
	.arrow {
		color: var(--dimmer);
		transition: transform 0.18s, color 0.18s;
	}
	.card:hover .arrow {
		color: var(--accent);
		transform: translateX(4px);
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.arrow {
			transition: none;
		}
		.card:hover {
			transform: none;
		}
	}
</style>
