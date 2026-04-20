<script lang="ts">
	import type { BackgroundOption, BackgroundKind } from '../state.js';

	interface Props {
		background: BackgroundOption;
		onChange: (next: BackgroundOption) => void;
	}
	let { background, onChange }: Props = $props();

	const GRADIENT_PRESETS = [
		{ id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg,#ff7e5f 0%,#feb47b 100%)' },
		{ id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg,#2e3192 0%,#1bffff 100%)' },
		{ id: 'forest', label: 'Forest', css: 'linear-gradient(135deg,#134e5e 0%,#71b280 100%)' },
		{ id: 'violet', label: 'Violet', css: 'linear-gradient(135deg,#654ea3 0%,#eaafc8 100%)' },
		{ id: 'mono', label: 'Mono', css: 'linear-gradient(135deg,#232526 0%,#414345 100%)' }
	] as const;

	function setKind(kind: BackgroundKind) {
		if (kind === 'transparent') return onChange({ kind });
		if (kind === 'solid') return onChange({ kind, value: background.value ?? '#111827' });
		return onChange({ kind, value: background.value ?? 'sunset' });
	}

	function setSolid(value: string) {
		onChange({ kind: 'solid', value });
	}
	function setGradient(value: string) {
		onChange({ kind: 'gradient', value });
	}
</script>

<fieldset class="picker" aria-label="Background">
	<legend>Background</legend>
	<div class="kinds" role="radiogroup" aria-label="Background kind">
		{#each ['gradient', 'solid', 'transparent'] as const as kind (kind)}
			<label class="kind">
				<input
					type="radio"
					name="bg-kind"
					value={kind}
					checked={background.kind === kind}
					onchange={() => setKind(kind)}
				/>
				<span>{kind[0].toUpperCase() + kind.slice(1)}</span>
			</label>
		{/each}
	</div>

	{#if background.kind === 'gradient'}
		<div class="presets" aria-label="Gradient preset">
			{#each GRADIENT_PRESETS as preset (preset.id)}
				<button
					type="button"
					class="chip"
					class:active={background.value === preset.id}
					aria-pressed={background.value === preset.id}
					aria-label={preset.label}
					style:background={preset.css}
					onclick={() => setGradient(preset.id)}
				></button>
			{/each}
		</div>
	{/if}

	{#if background.kind === 'solid'}
		<label class="solid-input">
			<span>Color</span>
			<input
				type="color"
				value={background.value ?? '#111827'}
				oninput={(e) => setSolid((e.currentTarget as HTMLInputElement).value)}
			/>
		</label>
	{/if}
</fieldset>

<style>
	.picker {
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 0.7rem 0.9rem 0.85rem;
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		min-inline-size: 0;
		background: rgba(255, 255, 255, 0.015);
	}
	legend {
		padding: 0 0.4rem;
		font-size: 0.6875rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-weight: 500;
		color: var(--dim);
	}
	.kinds {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
	}
	.kind {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-block-size: 2.5rem;
		padding: 0.3rem 0.75rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--surface);
		color: var(--fg-subtle);
		cursor: pointer;
		font-size: 0.85rem;
		transition: border-color 0.15s, color 0.15s, background 0.15s;
	}
	.kind:hover {
		color: var(--fg);
		border-color: var(--line-strong);
	}
	.kind:has(input:checked) {
		background: var(--accent-soft);
		color: var(--accent-hi);
		border-color: var(--accent-line);
	}
	.kind:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.kind input[type='radio'] {
		accent-color: var(--accent);
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
	.chip {
		inline-size: 2.5rem;
		block-size: 2.5rem;
		border-radius: var(--radius-sm);
		border: 2px solid transparent;
		outline: 1px solid var(--line);
		outline-offset: -1px;
		cursor: pointer;
		padding: 0;
		transition: transform 0.15s, outline-color 0.15s;
	}
	.chip:hover {
		transform: translateY(-1px);
		outline-color: var(--line-strong);
	}
	.chip.active {
		border-color: var(--accent);
		outline: none;
	}
	.chip:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.solid-input {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-block-size: 2.5rem;
		font-size: 0.85rem;
		color: var(--fg-subtle);
	}
	.solid-input input[type='color'] {
		min-inline-size: 3rem;
		min-block-size: 2.25rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface);
	}
	@media (prefers-reduced-motion: reduce) {
		.chip,
		.kind {
			transition: none;
		}
		.chip:hover {
			transform: none;
		}
	}
</style>
