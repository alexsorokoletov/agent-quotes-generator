<script lang="ts">
	import type { QuoteState, AgentId, GlyphMode, BackgroundOption } from '../state.js';
	import { AGENTS } from '../agents.js';
	import BackgroundPicker from './BackgroundPicker.svelte';

	interface Props {
		state: QuoteState;
		onChange: (patch: Partial<QuoteState>) => void;
	}
	let { state, onChange }: Props = $props();

	function setAgent(id: AgentId) {
		// Switching agents resets glyph to that agent's preferred default — some
		// terminals (Claude Code, Codex) ship their responses with a dot prefix;
		// others (OpenCode) look better with the brand mark.
		onChange({ agent: id, glyph: AGENTS[id].defaultGlyph });
	}
	function setGlyph(mode: GlyphMode) {
		onChange({ glyph: mode });
	}
	function setBackground(bg: BackgroundOption) {
		onChange({ background: bg });
	}
</script>

<div class="panel">
	<fieldset>
		<legend>Agent</legend>
		<div class="chips" role="radiogroup" aria-label="Agent">
			{#each Object.values(AGENTS) as meta (meta.id)}
				<label class="chip">
					<input
						type="radio"
						name="agent"
						value={meta.id}
						checked={state.agent === meta.id}
						onchange={() => setAgent(meta.id)}
					/>
					<span>{meta.label}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<fieldset>
		<legend>Glyph</legend>
		<div class="chips" role="radiogroup" aria-label="Glyph">
			<label class="chip">
				<input
					type="radio"
					name="glyph"
					value="star"
					checked={state.glyph === 'star'}
					onchange={() => setGlyph('star')}
				/>
				<span>Dot</span>
			</label>
			<label class="chip">
				<input
					type="radio"
					name="glyph"
					value="logo"
					checked={state.glyph === 'logo'}
					onchange={() => setGlyph('logo')}
				/>
				<span>Logo</span>
			</label>
		</div>
	</fieldset>

	<div class="row">
		<label class="switch">
			<input
				type="checkbox"
				role="switch"
				aria-label="Show prompt line"
				checked={state.showPrompt}
				onchange={(e) => onChange({ showPrompt: (e.currentTarget as HTMLInputElement).checked })}
			/>
			<span>Show prompt</span>
		</label>
		<label class="switch">
			<input
				type="checkbox"
				role="switch"
				aria-label="Show watermark"
				checked={state.showWatermark}
				onchange={(e) => onChange({ showWatermark: (e.currentTarget as HTMLInputElement).checked })}
			/>
			<span>Watermark</span>
		</label>
	</div>

	{#if state.showPrompt}
		<label class="field">
			<span>Prompt text</span>
			<input
				type="text"
				value={state.prompt}
				oninput={(e) => onChange({ prompt: (e.currentTarget as HTMLInputElement).value })}
			/>
		</label>
	{/if}

	<label class="field">
		<span>Agent response</span>
		<textarea
			rows="8"
			value={state.body}
			oninput={(e) => onChange({ body: (e.currentTarget as HTMLTextAreaElement).value })}
		></textarea>
	</label>

	<BackgroundPicker background={state.background} onChange={setBackground} />
</div>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-inline-size: 0;
	}
	fieldset {
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 0.7rem 0.9rem 0.85rem;
		margin: 0;
		min-inline-size: 0;
		background: rgba(255, 255, 255, 0.015);
	}
	legend {
		padding: 0 0.4rem;
		margin-inline-start: -0.1rem;
		font-size: 0.6875rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-weight: 500;
		color: var(--dim);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		min-inline-size: 0;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-block-size: 2.5rem;
		padding: 0.35rem 0.8rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg-subtle);
		cursor: pointer;
		max-inline-size: 100%;
		font-size: 0.85rem;
		transition: background 0.15s, border-color 0.15s, color 0.15s;
	}
	.chip:hover {
		border-color: var(--line-strong);
		color: var(--fg);
	}
	.chip:has(input:checked) {
		background: var(--accent-soft);
		color: var(--accent-hi);
		border-color: var(--accent-line);
	}
	.chip:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 1.25rem;
		padding-inline-start: 0.1rem;
	}
	.switch {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		min-block-size: 2.5rem;
		cursor: pointer;
		font-size: 0.875rem;
		color: var(--fg-subtle);
	}
	.switch:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: var(--radius-sm);
	}
	.switch input[type='checkbox'] {
		inline-size: 1rem;
		block-size: 1rem;
		accent-color: var(--accent);
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.field > span {
		font-size: 0.6875rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--dim);
		font-weight: 500;
	}
	.field input[type='text'],
	.field textarea {
		inline-size: 100%;
		min-inline-size: 0;
		padding: 0.625rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg);
		font: inherit;
		min-block-size: 2.5rem;
		box-sizing: border-box;
		transition: border-color 0.15s, background 0.15s;
	}
	.field input[type='text']:hover,
	.field textarea:hover {
		border-color: var(--line-strong);
	}
	.field textarea {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		line-height: 1.55;
		resize: vertical;
		min-block-size: 9rem;
	}
	.field input:focus-visible,
	.field textarea:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-color: transparent;
	}
</style>
