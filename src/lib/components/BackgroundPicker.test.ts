import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import BackgroundPicker from './BackgroundPicker.svelte';
import type { BackgroundOption } from '../state.js';

function mountWith(background: BackgroundOption) {
	const onChange = vi.fn();
	const result = render(BackgroundPicker, { props: { background, onChange } });
	return { ...result, onChange };
}

describe('BackgroundPicker', () => {
	it('renders a radiogroup for background kind', () => {
		mountWith({ kind: 'gradient', value: 'sunset' });
		expect(screen.getByRole('radiogroup', { name: /background/i })).toBeInTheDocument();
	});

	it('switches to transparent', async () => {
		const { onChange } = mountWith({ kind: 'solid', value: '#000000' });
		await fireEvent.click(screen.getByRole('radio', { name: /transparent/i }));
		expect(onChange).toHaveBeenCalledWith({ kind: 'transparent' });
	});

	it('switches to solid and picks a color', async () => {
		const { onChange } = mountWith({ kind: 'gradient', value: 'sunset' });
		await fireEvent.click(screen.getByRole('radio', { name: /solid/i }));
		expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ kind: 'solid' }));
	});

	it('shows gradient preset chips when gradient mode active', () => {
		mountWith({ kind: 'gradient', value: 'sunset' });
		expect(screen.getByRole('button', { name: /sunset/i })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /ocean/i })).toBeInTheDocument();
	});

	it('selects a gradient preset', async () => {
		const { onChange } = mountWith({ kind: 'gradient', value: 'sunset' });
		await fireEvent.click(screen.getByRole('button', { name: /ocean/i }));
		expect(onChange).toHaveBeenCalledWith({ kind: 'gradient', value: 'ocean' });
	});
});
