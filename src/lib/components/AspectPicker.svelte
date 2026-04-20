<script lang="ts">
	import { ASPECT_PRESETS, ASPECT_RATIOS, type AspectRatioId } from '../state.js';

	interface Props {
		value: AspectRatioId;
		onChange: (next: AspectRatioId) => void;
	}
	let { value, onChange }: Props = $props();
</script>

<div class="picker" role="radiogroup" aria-label="Aspect ratio">
	{#each ASPECT_RATIOS as id (id)}
		<label class="chip" data-active={value === id}>
			<input
				type="radio"
				name="aspect"
				value={id}
				checked={value === id}
				onchange={() => onChange(id)}
			/>
			<span class="icon" aria-hidden="true" data-aspect={id}></span>
			<span class="label">{ASPECT_PRESETS[id].shortLabel}</span>
		</label>
	{/each}
</div>

<style>
	.picker {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-block-end: 0.9rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-block-size: 2.25rem;
		padding: 0.35rem 0.75rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg-subtle);
		cursor: pointer;
		font-size: 0.8125rem;
		letter-spacing: 0.01em;
		transition: background 0.15s, border-color 0.15s, color 0.15s;
	}
	.chip:hover {
		border-color: var(--line-strong);
		color: var(--fg);
	}
	.chip[data-active='true'] {
		background: var(--accent-soft);
		color: var(--accent-hi);
		border-color: var(--accent-line);
	}
	.chip[data-active='true'] .icon {
		color: var(--accent);
		opacity: 1;
	}
	.chip:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.chip {
		position: relative;
	}
	.chip input {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		opacity: 0;
		margin: 0;
		cursor: pointer;
	}
	.icon {
		display: inline-block;
		border: 1.5px solid currentColor;
		opacity: 0.85;
		pointer-events: none;
	}
	.label {
		pointer-events: none;
	}
	.icon[data-aspect='threads'] {
		inline-size: 1.1rem;
		block-size: 0.58rem;
		border-radius: 0.12rem;
	}
	.icon[data-aspect='square'] {
		inline-size: 0.8rem;
		block-size: 0.8rem;
		border-radius: 0.12rem;
	}
	.icon[data-aspect='story'] {
		inline-size: 0.55rem;
		block-size: 1rem;
		border-radius: 0.12rem;
	}
	.icon[data-aspect='auto'] {
		inline-size: 0.8rem;
		block-size: 0.8rem;
		border: none;
		background:
			linear-gradient(currentColor, currentColor) center/100% 2px no-repeat,
			linear-gradient(currentColor, currentColor) center/2px 100% no-repeat;
		opacity: 0.6;
	}
</style>
