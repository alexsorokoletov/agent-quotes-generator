import { describe, it, expect } from 'vitest';
import { DEFAULT_STATE, normalizeState, type QuoteState } from './state.js';

describe('DEFAULT_STATE', () => {
	it('has Claude Code as default agent', () => {
		expect(DEFAULT_STATE.agent).toBe('claude-code');
	});
	it('defaults to star glyph', () => {
		expect(DEFAULT_STATE.glyph).toBe('star');
	});
	it('has watermark on by default', () => {
		expect(DEFAULT_STATE.showWatermark).toBe(true);
	});
	it('hides prompt line by default', () => {
		expect(DEFAULT_STATE.showPrompt).toBe(false);
	});
	it('has non-empty body so preview is screenshot-ready on load', () => {
		expect(DEFAULT_STATE.body.trim().length).toBeGreaterThan(0);
	});
	it('defaults to a gradient background', () => {
		expect(DEFAULT_STATE.background.kind).toBe('gradient');
		expect(typeof DEFAULT_STATE.background.value).toBe('string');
	});
	it('defaults aspect ratio to Threads (landscape)', () => {
		expect(DEFAULT_STATE.aspectRatio).toBe('threads');
	});
});

describe('normalizeState', () => {
	it('passes through a valid state unchanged in shape', () => {
		const out = normalizeState(DEFAULT_STATE);
		expect(out).toEqual(DEFAULT_STATE);
	});
	it('coerces unknown agent id to default', () => {
		const out = normalizeState({
			...DEFAULT_STATE,
			agent: 'rogue' as unknown as QuoteState['agent']
		});
		expect(out.agent).toBe('claude-code');
	});
	it('coerces unknown glyph to default', () => {
		const out = normalizeState({
			...DEFAULT_STATE,
			glyph: 'rainbow' as unknown as QuoteState['glyph']
		});
		expect(out.glyph).toBe('star');
	});
	it('fills missing fields from defaults when given partial', () => {
		const out = normalizeState({ agent: 'codex' } as Partial<QuoteState>);
		expect(out.agent).toBe('codex');
		expect(out.showWatermark).toBe(DEFAULT_STATE.showWatermark);
		expect(out.body).toBe(DEFAULT_STATE.body);
	});
	it('rejects non-object input and returns defaults', () => {
		expect(normalizeState(null as unknown as Partial<QuoteState>)).toEqual(DEFAULT_STATE);
		expect(normalizeState('nope' as unknown as Partial<QuoteState>)).toEqual(DEFAULT_STATE);
	});
	it('coerces unknown background kind to default', () => {
		const out = normalizeState({
			...DEFAULT_STATE,
			background: { kind: 'video' as unknown as 'solid', value: 'x' }
		});
		expect(out.background.kind).toBe(DEFAULT_STATE.background.kind);
	});
	it('preserves transparent background', () => {
		const out = normalizeState({ ...DEFAULT_STATE, background: { kind: 'transparent' } });
		expect(out.background.kind).toBe('transparent');
	});
	it('coerces unknown aspectRatio to default', () => {
		const out = normalizeState({
			...DEFAULT_STATE,
			aspectRatio: 'cinemascope' as unknown as QuoteState['aspectRatio']
		});
		expect(out.aspectRatio).toBe(DEFAULT_STATE.aspectRatio);
	});
	it('keeps valid aspect ratios', () => {
		for (const id of ['threads', 'square', 'story', 'auto'] as const) {
			const out = normalizeState({ ...DEFAULT_STATE, aspectRatio: id });
			expect(out.aspectRatio).toBe(id);
		}
	});
});
