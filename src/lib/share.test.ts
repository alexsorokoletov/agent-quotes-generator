import { describe, it, expect } from 'vitest';
import { encodeState, decodeState } from './share.js';
import { DEFAULT_STATE, type QuoteState } from './state.js';

describe('encode / decode roundtrip', () => {
	it('encodes default state to a non-empty, URL-safe string', () => {
		const hash = encodeState(DEFAULT_STATE);
		expect(hash.length).toBeGreaterThan(0);
		expect(hash).not.toMatch(/[#%&=]/);
	});

	it('round-trips a customized state', () => {
		const custom: QuoteState = {
			...DEFAULT_STATE,
			agent: 'codex',
			prompt: 'fix my bug',
			showPrompt: true,
			body: 'console.log("hi")',
			glyph: 'logo',
			background: { kind: 'solid', value: '#112233' },
			showWatermark: false
		};
		const decoded = decodeState(encodeState(custom));
		expect(decoded).toEqual(custom);
	});
});

describe('decodeState failure modes', () => {
	it('returns defaults on empty string', () => {
		expect(decodeState('')).toEqual(DEFAULT_STATE);
	});
	it('returns defaults on malformed input', () => {
		expect(decodeState('not-a-valid-lz-string')).toEqual(DEFAULT_STATE);
	});
	it('returns defaults when payload version is unknown', async () => {
		const LZString = (await import('lz-string')).default;
		const bogus = LZString.compressToEncodedURIComponent(
			JSON.stringify({ v: 999, s: DEFAULT_STATE })
		);
		expect(decodeState(bogus)).toEqual(DEFAULT_STATE);
	});
});
