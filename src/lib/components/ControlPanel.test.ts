import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import ControlPanel from './ControlPanel.svelte';
import { DEFAULT_STATE, type QuoteState } from '../state.js';

function mountWith(overrides: Partial<QuoteState> = {}) {
	const state = { ...DEFAULT_STATE, ...overrides };
	const onChange = vi.fn();
	const result = render(ControlPanel, { props: { state, onChange } });
	return { ...result, onChange };
}

describe('ControlPanel', () => {
	it('renders an accessible fieldset for agent selection', () => {
		mountWith();
		expect(screen.getByRole('radiogroup', { name: /agent/i })).toBeInTheDocument();
	});

	it('marks the current agent as checked', () => {
		mountWith({ agent: 'codex' });
		const codex = screen.getByRole('radio', { name: /codex/i }) as HTMLInputElement;
		expect(codex.checked).toBe(true);
	});

	it('calls onChange when switching agent', async () => {
		const { onChange } = mountWith();
		await fireEvent.click(screen.getByRole('radio', { name: /opencode/i }));
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ agent: 'opencode' }));
	});

	it('toggles the prompt line visibility', async () => {
		const { onChange } = mountWith({ showPrompt: false });
		await fireEvent.click(screen.getByRole('switch', { name: /show prompt/i }));
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ showPrompt: true }));
	});

	it('edits the prompt text', async () => {
		const { onChange } = mountWith({ showPrompt: true, prompt: '' });
		const input = screen.getByLabelText(/prompt text/i);
		await fireEvent.input(input, { target: { value: 'fix the bug' } });
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ prompt: 'fix the bug' }));
	});

	it('edits the body text', async () => {
		const { onChange } = mountWith();
		const body = screen.getByLabelText(/agent response/i);
		await fireEvent.input(body, { target: { value: 'new body' } });
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ body: 'new body' }));
	});

	it('switches glyph mode', async () => {
		const { onChange } = mountWith({ glyph: 'star' });
		await fireEvent.click(screen.getByRole('radio', { name: /logo/i }));
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ glyph: 'logo' }));
	});

	it('toggles watermark', async () => {
		const { onChange } = mountWith({ showWatermark: true });
		await fireEvent.click(screen.getByRole('switch', { name: /watermark/i }));
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ showWatermark: false }));
	});
});
