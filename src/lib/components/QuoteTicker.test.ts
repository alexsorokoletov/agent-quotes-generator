import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import QuoteTicker from './QuoteTicker.svelte';
import { CURATED_QUOTES } from '../quotes.js';

describe('QuoteTicker', () => {
	it('renders all curated quotes as tap-able chips', () => {
		render(QuoteTicker, { props: { onApply: vi.fn() } });
		const chips = screen.getAllByTestId('ticker-chip');
		expect(chips.length).toBe(CURATED_QUOTES.length);
	});

	it('applies a quote on click', async () => {
		const onApply = vi.fn();
		render(QuoteTicker, { props: { onApply } });
		const firstChip = screen.getAllByTestId('ticker-chip')[0];
		await fireEvent.click(firstChip);
		expect(onApply).toHaveBeenCalledOnce();
		const applied = onApply.mock.calls[0][0];
		const matching = CURATED_QUOTES.find((q) => q.state.body === applied.body);
		expect(matching).toBeDefined();
	});

	it('links to the /gallery page', () => {
		render(QuoteTicker, { props: { onApply: vi.fn() } });
		const link = screen.getByRole('link', { name: /view all/i });
		expect(link).toHaveAttribute('href', '/gallery');
	});
});
