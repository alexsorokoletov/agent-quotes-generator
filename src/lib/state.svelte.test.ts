import { describe, it, expect, beforeEach } from 'vitest';
import { createQuoteStore } from './state.svelte.js';

beforeEach(() => {
	localStorage.clear();
});

describe('quoteStore undo', () => {
	it('canUndo is false on a fresh store', () => {
		const store = createQuoteStore();
		expect(store.canUndo).toBe(false);
	});

	it('pushes history on each set and rewinds on undo', () => {
		const store = createQuoteStore();
		store.set({ agent: 'codex' });
		store.set({ agent: 'opencode' });
		expect(store.value.agent).toBe('opencode');
		expect(store.canUndo).toBe(true);
		store.undo();
		expect(store.value.agent).toBe('codex');
		store.undo();
		expect(store.value.agent).toBe('claude-code');
		expect(store.canUndo).toBe(false);
	});

	it('undo on an empty stack is a no-op', () => {
		const store = createQuoteStore();
		store.undo();
		expect(store.value.agent).toBe('claude-code');
	});

	it('persists through set', () => {
		const store = createQuoteStore();
		store.set({ agent: 'codex' });
		expect(localStorage.getItem('agent-quotes.state.v1')).toContain('codex');
	});
});
