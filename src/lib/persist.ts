import { normalizeState, type QuoteState } from './state.js';

export const STORAGE_KEY = 'agent-quotes.state.v1';

export function saveToStorage(state: QuoteState): void {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// quota exceeded, private-browsing mode — silent
	}
}

export function loadFromStorage(): QuoteState | null {
	if (typeof localStorage === 'undefined') return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		return normalizeState(JSON.parse(raw));
	} catch {
		return null;
	}
}

export function clearStorage(): void {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		// noop
	}
}
