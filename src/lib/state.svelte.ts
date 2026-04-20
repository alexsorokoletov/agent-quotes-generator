import { DEFAULT_STATE, normalizeState, type QuoteState } from './state.js';
import { encodeState, decodeState } from './share.js';
import { saveToStorage, loadFromStorage } from './persist.js';

const HISTORY_LIMIT = 50;

export function createQuoteStore() {
	let state = $state<QuoteState>({ ...DEFAULT_STATE });
	const history: QuoteState[] = [];

	function pushHistory(prev: QuoteState) {
		history.push(prev);
		if (history.length > HISTORY_LIMIT) history.shift();
	}

	function persist() {
		saveToStorage(state);
	}

	return {
		get value() {
			return state;
		},
		get canUndo() {
			return history.length > 0;
		},
		set(next: Partial<QuoteState>) {
			pushHistory(state);
			state = normalizeState({ ...state, ...next });
			persist();
		},
		replace(next: QuoteState) {
			pushHistory(state);
			state = normalizeState(next);
			persist();
		},
		reset() {
			pushHistory(state);
			state = { ...DEFAULT_STATE };
			persist();
		},
		undo() {
			const prev = history.pop();
			if (prev) {
				state = prev;
				persist();
			}
		},
		loadFromHash(hash: string) {
			const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
			const next = decodeState(cleaned);
			// Only push history if the hash decoded to something meaningful different
			if (JSON.stringify(next) !== JSON.stringify(state)) pushHistory(state);
			state = next;
			persist();
		},
		loadFromStorage() {
			const stored = loadFromStorage();
			if (stored) state = stored;
		},
		toHash(): string {
			return encodeState(state);
		},
		// Test helper — drops history and restores defaults without persisting.
		__reset() {
			state = { ...DEFAULT_STATE };
			history.length = 0;
		}
	};
}

export const quoteStore = createQuoteStore();
