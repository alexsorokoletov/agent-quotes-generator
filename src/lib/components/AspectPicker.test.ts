import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import AspectPicker from './AspectPicker.svelte';
import type { AspectRatioId } from '../state.js';

function mountWith(value: AspectRatioId) {
	const onChange = vi.fn();
	const result = render(AspectPicker, { props: { value, onChange } });
	return { ...result, onChange };
}

describe('AspectPicker', () => {
	it('renders a radiogroup for aspect', () => {
		mountWith('threads');
		expect(screen.getByRole('radiogroup', { name: /aspect/i })).toBeInTheDocument();
	});

	it('marks the current value as checked', () => {
		mountWith('square');
		const square = screen.getByRole('radio', { name: /square/i }) as HTMLInputElement;
		expect(square.checked).toBe(true);
	});

	it('emits onChange with the chosen preset', async () => {
		const { onChange } = mountWith('threads');
		await fireEvent.click(screen.getByRole('radio', { name: /story/i }));
		expect(onChange).toHaveBeenCalledWith('story');
	});
});
