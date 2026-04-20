import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import TerminalCard from './TerminalCard.svelte';
import { DEFAULT_STATE, type QuoteState } from '../state.js';
import { AGENTS } from '../agents.js';

const withState = (overrides: Partial<QuoteState> = {}): QuoteState => ({
	...DEFAULT_STATE,
	...overrides
});

describe('TerminalCard', () => {
	it('renders as an image-role region labelled by the agent', () => {
		render(TerminalCard, { props: { state: withState() } });
		const card = screen.getByRole('img', { name: /Claude Code/i });
		expect(card).toBeInTheDocument();
	});

	it('shows the agent label in the title bar', () => {
		render(TerminalCard, { props: { state: withState({ agent: 'codex' }) } });
		expect(screen.getByText(AGENTS.codex.label)).toBeInTheDocument();
	});

	it('renders three traffic-light dots in the title bar', () => {
		const { container } = render(TerminalCard, { props: { state: withState() } });
		const dots = container.querySelectorAll('[data-testid="traffic-dot"]');
		expect(dots.length).toBe(3);
	});

	it('hides the prompt line by default', () => {
		render(TerminalCard, { props: { state: withState({ showPrompt: false, prompt: 'hi' }) } });
		expect(screen.queryByTestId('prompt-line')).toBeNull();
	});

	it('shows the prompt line when enabled and prompt non-empty', () => {
		render(TerminalCard, {
			props: { state: withState({ showPrompt: true, prompt: 'fix the bug' }) }
		});
		expect(screen.getByTestId('prompt-line')).toHaveTextContent('fix the bug');
	});

	it('shows the watermark when enabled', () => {
		render(TerminalCard, { props: { state: withState({ showWatermark: true }) } });
		expect(screen.getByTestId('watermark')).toBeInTheDocument();
	});

	it('hides the watermark when disabled', () => {
		render(TerminalCard, { props: { state: withState({ showWatermark: false }) } });
		expect(screen.queryByTestId('watermark')).toBeNull();
	});

	it('renders a dot glyph in star (default) mode', () => {
		const { container } = render(TerminalCard, { props: { state: withState({ glyph: 'star' }) } });
		expect(container.querySelector('[data-testid="row-glyph"] svg circle')).toBeTruthy();
	});

	it('renders an agent logo when glyph=logo', () => {
		const { container } = render(TerminalCard, {
			props: { state: withState({ glyph: 'logo', agent: 'codex' }) }
		});
		// Codex placeholder logo starts with `<path d="M10 2a8 8 0 108 8 8 8 0 00-8-8z`
		expect(
			container.querySelector('[data-testid="row-glyph"] svg path[d^="M10 2a8"]')
		).toBeTruthy();
	});

	it('shows the body text', () => {
		render(TerminalCard, { props: { state: withState({ body: 'Hello, world!' }) } });
		expect(screen.getByText('Hello, world!')).toBeInTheDocument();
	});

	it('marks card as transparent when background kind = transparent', () => {
		const { container } = render(TerminalCard, {
			props: { state: withState({ background: { kind: 'transparent' } }) }
		});
		expect(container.querySelector('[data-background="transparent"]')).toBeTruthy();
	});
});
