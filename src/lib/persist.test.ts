import { describe, it, expect, beforeEach } from 'vitest';
import { saveToStorage, loadFromStorage, clearStorage, STORAGE_KEY } from './persist.js';
import { DEFAULT_STATE, type QuoteState } from './state.js';

beforeEach(() => {
	localStorage.clear();
});

describe('persist', () => {
	it('returns null when nothing stored', () => {
		expect(loadFromStorage()).toBeNull();
	});

	it('round-trips a state through localStorage', () => {
		const custom: QuoteState = { ...DEFAULT_STATE, agent: 'codex', prompt: 'hi' };
		saveToStorage(custom);
		expect(loadFromStorage()).toEqual(custom);
	});

	it('normalizes malformed stored JSON to defaults', () => {
		localStorage.setItem(STORAGE_KEY, '{not-json');
		expect(loadFromStorage()).toBeNull();
	});

	it('normalizes partial state from storage using defaults', () => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ agent: 'opencode' }));
		const loaded = loadFromStorage();
		expect(loaded?.agent).toBe('opencode');
		expect(loaded?.body).toBe(DEFAULT_STATE.body);
	});

	it('clearStorage removes the key', () => {
		saveToStorage(DEFAULT_STATE);
		clearStorage();
		expect(loadFromStorage()).toBeNull();
	});
});
