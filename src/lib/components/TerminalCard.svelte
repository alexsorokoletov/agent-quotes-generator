<script lang="ts">
	import { ASPECT_PRESETS, type QuoteState } from '../state.js';
	import { AGENTS, glyphSvg } from '../agents.js';
	import QuoteBody from './QuoteBody.svelte';

	interface Props {
		state: QuoteState;
	}

	let { state }: Props = $props();

	const agent = $derived(AGENTS[state.agent]);
	const glyphHtml = $derived(glyphSvg(state.agent, state.glyph));
	const backgroundStyle = $derived(computeBackground(state));
	const aspectValue = $derived(ASPECT_PRESETS[state.aspectRatio].ratio);

	function computeBackground(s: QuoteState): string {
		if (s.background.kind === 'transparent') return 'transparent';
		if (s.background.kind === 'solid') return s.background.value ?? '#0d1117';
		const preset = s.background.value ?? 'sunset';
		return (
			{
				sunset: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
				ocean: 'linear-gradient(135deg, #2e3192 0%, #1bffff 100%)',
				forest: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
				violet: 'linear-gradient(135deg, #654ea3 0%, #eaafc8 100%)',
				mono: 'linear-gradient(135deg, #232526 0%, #414345 100%)'
			}[preset] ?? 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)'
		);
	}
</script>

<div
	class="card-frame"
	data-background={state.background.kind}
	data-aspect={state.aspectRatio}
	style:background={backgroundStyle}
	style:aspect-ratio={aspectValue ?? 'auto'}
	role="img"
	aria-label={`${agent.label} quote card`}
>
	<div class="window">
		<div class="titlebar">
			<div class="dots" aria-hidden="true">
				<span class="dot dot-close" data-testid="traffic-dot"></span>
				<span class="dot dot-min" data-testid="traffic-dot"></span>
				<span class="dot dot-max" data-testid="traffic-dot"></span>
			</div>
			<div class="title">{agent.label}</div>
			<div class="spacer" aria-hidden="true"></div>
		</div>

		<div class="body">
			{#if state.showPrompt && state.prompt.trim().length > 0}
				<div class="row prompt-row" data-testid="prompt-line">
					<span class="gutter sigil" aria-hidden="true">&gt;</span>
					<span class="prompt-text">{state.prompt}</span>
				</div>
			{/if}

			<div class="row quote-row">
				<span
					class="gutter glyph"
					data-testid="row-glyph"
					style:color={state.glyph === 'logo' ? agent.brandColor : '#ffffff'}
				>
					<!-- svg strings are authored in src/lib/agents.ts and are static -->
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html glyphHtml}
				</span>
				<div class="quote-body">
					<QuoteBody body={state.body} />
				</div>
			</div>
		</div>

		{#if state.showWatermark}
			<div class="watermark" data-testid="watermark">
				<span class="wm-mark" aria-hidden="true">✦</span>
				<span class="wm-host">agent-quotes.pages.dev</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.card-frame {
		container-type: inline-size;
		inline-size: 100%;
		min-inline-size: 0;
		max-inline-size: min(34rem, 100%);
		margin-inline: auto;
		padding: clamp(0.75rem, 5cqi, 1.75rem);
		border-radius: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}
	/* Aspect presets change how wide the terminal sits within its canvas —
	   NOT how tall it stretches. Real social posts put a compact card on a
	   padded backdrop, not one line of text stretched across 1920px of height.
	   Height stays content-driven; padding absorbs the remainder. */
	.card-frame:not([data-aspect='auto']) .window {
		max-block-size: 100%;
	}
	/* Per-aspect preview caps at the "logical" canvas size the user edits at.
	   Export runs at scale=4, yielding 2× retina output relative to the
	   on-screen pixels. Story stays narrower than square/threads to preserve
	   a clearly-vertical composition (tall is the point). */
	.card-frame[data-aspect='auto'] {
		max-inline-size: min(34rem, 100%);
	}
	.card-frame[data-aspect='threads'] {
		max-inline-size: min(38rem, 100%);
		padding: clamp(0.5rem, 3.5cqi, 1.2rem);
	}
	.card-frame[data-aspect='square'] {
		max-inline-size: min(34rem, 100%);
		padding: clamp(0.75rem, 6cqi, 1.75rem);
	}
	.card-frame[data-aspect='story'] {
		max-inline-size: min(20rem, 100%);
		padding-inline: clamp(0.5rem, 5cqi, 1.1rem);
		padding-block: clamp(0.85rem, 7cqi, 1.75rem);
	}
	.card-frame[data-aspect='story'] .window {
		font-size: 0.78rem;
	}
	.card-frame[data-background='transparent'] {
		background: transparent !important;
		/* keep the padding so the exported image still has breathing room around
		   the terminal window when the user picks transparent */
	}

	.window {
		position: relative;
		inline-size: 100%;
		min-inline-size: 0;
		max-inline-size: 56rem;
		background: #0b0c0f;
		color: #ececf0;
		border: 1px solid rgba(255, 255, 255, 0.06);
		border-radius: 0.75rem;
		box-shadow:
			0 1px 0 rgba(255, 255, 255, 0.04) inset,
			0 24px 60px -12px rgba(0, 0, 0, 0.75),
			0 8px 24px -8px rgba(0, 0, 0, 0.55);
		overflow: hidden;
		font-family: var(--font-mono);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.titlebar {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		padding: 0.55rem 0.85rem;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.035), rgba(255, 255, 255, 0));
		border-block-end: 1px solid rgba(255, 255, 255, 0.05);
	}
	.dots {
		display: flex;
		gap: 0.45rem;
	}
	.dot {
		inline-size: 0.72rem;
		block-size: 0.72rem;
		border-radius: 50%;
		display: inline-block;
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
	}
	.dot-close {
		background: #ff5f57;
	}
	.dot-min {
		background: #febc2e;
	}
	.dot-max {
		background: #28c840;
	}
	.title {
		text-align: center;
		font-family: var(--font-sans);
		font-size: 0.75rem;
		color: var(--dim);
		letter-spacing: 0.04em;
	}
	.spacer {
		inline-size: 3rem;
	}

	.body {
		padding: 1.35rem 1.4rem 1.8rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		min-block-size: 0;
	}

	/* Both the prompt line and the response line share the same gutter column
	   width so the `>` sigil and the ● / logo glyph align vertically. */
	.row {
		display: grid;
		grid-template-columns: 1.75em minmax(0, 1fr);
		gap: 0.6rem;
		align-items: start;
	}
	.gutter {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		inline-size: 1.75em;
		block-size: 1.75em;
		flex: none;
	}
	.sigil {
		color: #6b7280;
		font-weight: 500;
		font-size: 1.05em;
	}
	.glyph :global(svg),
	.glyph :global(img) {
		inline-size: 100%;
		block-size: 100%;
		object-fit: contain;
		overflow: visible;
	}
	.prompt-text {
		color: #ffffff;
		overflow-wrap: anywhere;
		min-inline-size: 0;
		align-self: center;
	}
	.quote-body {
		margin: 0;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		min-inline-size: 0;
	}

	/* Watermark: terminal-native attribution à la `/stats` — dim mono,
	   bottom-right, brand mark as a leader glyph so it survives recompression
	   and reads as a signature rather than a URL. */
	.watermark {
		position: absolute;
		inset-inline-end: 0.85rem;
		inset-block-end: 0.55rem;
		display: inline-flex;
		align-items: baseline;
		gap: 0.35em;
		font-family: var(--font-mono);
		font-size: 0.66rem;
		color: var(--dim, #6b7280);
		opacity: 0.6;
		pointer-events: none;
		letter-spacing: 0.02em;
	}
	.wm-mark {
		color: #cc785c;
		opacity: 0.95;
	}
	.wm-host {
		color: inherit;
	}
</style>
