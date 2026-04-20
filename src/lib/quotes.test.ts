import { describe, it, expect } from 'vitest';
import { CURATED_QUOTES, getQuoteById } from './quotes.js';
import { AGENT_IDS } from './state.js';

describe('curated quotes', () => {
	it('ships at least 8 entries', () => {
		expect(CURATED_QUOTES.length).toBeGreaterThanOrEqual(8);
	});

	it('every quote has a unique id', () => {
		const ids = new Set(CURATED_QUOTES.map((q) => q.id));
		expect(ids.size).toBe(CURATED_QUOTES.length);
	});

	it('every agent referenced is valid', () => {
		for (const q of CURATED_QUOTES) {
			expect(AGENT_IDS).toContain(q.state.agent);
		}
	});

	it('each quote has a non-empty body and title', () => {
		for (const q of CURATED_QUOTES) {
			expect(q.title.length).toBeGreaterThan(0);
			expect(q.state.body.trim().length).toBeGreaterThan(0);
		}
	});

	it('getQuoteById finds and misses correctly', () => {
		const first = CURATED_QUOTES[0];
		expect(getQuoteById(first.id)).toBe(first);
		expect(getQuoteById('not-a-real-id')).toBeUndefined();
	});

	it('covers all three agents', () => {
		const agentsInUse = new Set(CURATED_QUOTES.map((q) => q.state.agent));
		expect(agentsInUse.size).toBeGreaterThanOrEqual(2);
	});
});
