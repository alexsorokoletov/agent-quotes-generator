<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { CURATED_QUOTES, type CuratedQuote } from '../quotes.js';
	import type { QuoteState } from '../state.js';
	import { AGENTS } from '../agents.js';

	interface Props {
		onApply: (state: QuoteState) => void;
	}
	let { onApply }: Props = $props();

	// Shuffle once per mount for a pleasant variety; keep the list stable after.
	function shuffle<T>(arr: T[]): T[] {
		const out = arr.slice();
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		return out;
	}

	const items: CuratedQuote[] = $state(shuffle(CURATED_QUOTES));
	let activeIdx = $state(0);
	let timer: ReturnType<typeof setInterval> | undefined;
	let reducedMotion = $state(false);

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const onChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mq.addEventListener('change', onChange);
		if (!reducedMotion) {
			timer = setInterval(() => {
				activeIdx = (activeIdx + 1) % items.length;
			}, 3500);
		}
		return () => mq.removeEventListener('change', onChange);
	});

	onDestroy(() => {
		if (timer) clearInterval(timer);
	});

	function preview(q: CuratedQuote) {
		onApply(q.state);
	}

	function preview$(q: CuratedQuote) {
		return () => preview(q);
	}
</script>

<section class="ticker" aria-label="Try a curated quote">
	<div class="header">
		<span class="eyebrow" aria-hidden="true">
			<span class="bracket">[</span>
			also&nbsp;try
			<span class="bracket">]</span>
		</span>
		<a class="gallery-link" href="/gallery">
			<span>View all</span>
			<span class="arr" aria-hidden="true">→</span>
		</a>
	</div>
	<ul class="rail" role="list">
		{#each items as q, i (q.id)}
			<li class="cell" class:active={i === activeIdx}>
				<button type="button" class="chip" data-testid="ticker-chip" data-id={q.id} onclick={preview$(q)}>
					<span class="agent" style:color={AGENTS[q.state.agent].brandColor}>●</span>
					<span class="title">{q.title}</span>
					<span class="snippet">{q.state.body.split('\n')[0].slice(0, 72)}</span>
				</button>
			</li>
		{/each}
	</ul>
	<p class="hint">Tap to apply. <kbd>⌘Z</kbd> / <kbd>Ctrl-Z</kbd> rewinds.</p>
</section>

<style>
	.ticker {
		margin-block-start: 1.5rem;
		padding: 1rem 1.1rem 1.1rem;
		border-block-start: 1px solid var(--line);
	}
	.header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-block-end: 0.8rem;
		padding-inline-start: 0.2rem;
	}
	.eyebrow {
		font-family: var(--font-mono);
		color: var(--dim);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		font-size: 0.68rem;
		font-weight: 500;
	}
	.bracket {
		color: var(--accent);
	}
	.gallery-link {
		display: inline-flex;
		align-items: baseline;
		gap: 0.35rem;
		color: var(--muted);
		text-decoration: none;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		border-block-end: 1px solid transparent;
		padding-block-end: 0.15rem;
		transition: color 0.15s, border-color 0.15s;
	}
	.gallery-link .arr {
		color: var(--accent);
		transition: transform 0.15s;
	}
	.gallery-link:hover {
		color: var(--fg);
		border-block-end-color: var(--accent);
	}
	.gallery-link:hover .arr {
		transform: translateX(2px);
	}
	@media (prefers-reduced-motion: reduce) {
		.gallery-link,
		.gallery-link .arr {
			transition: none;
		}
	}
	.rail {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: 0.5rem;
		list-style: none;
		margin: 0;
		padding: 0;
		min-inline-size: 0;
	}
	.cell {
		min-inline-size: 0;
		opacity: 0.55;
		transition: opacity 0.7s ease, transform 0.7s ease;
	}
	.cell.active {
		opacity: 1;
		transform: translateY(-1px);
	}
	.chip {
		inline-size: 100%;
		min-inline-size: 0;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas:
			'agent title'
			'snippet snippet';
		gap: 0.15rem 0.6rem;
		padding: 0.6rem 0.85rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface);
		color: inherit;
		text-align: start;
		cursor: pointer;
		min-block-size: 2.75rem;
		font: inherit;
		transition: border-color 0.15s, background 0.15s, transform 0.15s;
	}
	.chip:hover {
		border-color: var(--accent-line);
		background: var(--surface-2);
		transform: translateY(-1px);
	}
	.chip:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.agent {
		grid-area: agent;
		font-size: 1rem;
		line-height: 1;
	}
	.title {
		grid-area: title;
		font-family: var(--font-display);
		font-optical-sizing: auto;
		font-variation-settings: 'SOFT' 60, 'opsz' 14;
		font-weight: 500;
		font-size: 0.95rem;
		min-inline-size: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		letter-spacing: -0.01em;
	}
	.snippet {
		grid-area: snippet;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--dim);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-inline-size: 0;
		letter-spacing: 0;
	}
	.hint {
		margin: 0.75rem 0 0;
		font-size: 0.75rem;
		color: var(--dimmer);
		padding-inline-start: 0.2rem;
	}
	.hint :global(kbd) {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		padding: 0.05rem 0.3rem;
		border-radius: 0.25rem;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--muted);
	}
	@media (prefers-reduced-motion: reduce) {
		.cell,
		.chip {
			opacity: 1;
			transition: none;
		}
		.chip:hover {
			transform: none;
		}
	}
</style>
