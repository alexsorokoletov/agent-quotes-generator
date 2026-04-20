import LZString from 'lz-string';
import { DEFAULT_STATE, normalizeState, type QuoteState } from './state.js';

const SHARE_VERSION = 1;

interface SharePayload {
	v: number;
	s: QuoteState;
}

export function encodeState(state: QuoteState): string {
	const payload: SharePayload = { v: SHARE_VERSION, s: state };
	return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeState(encoded: string | null | undefined): QuoteState {
	if (!encoded) return { ...DEFAULT_STATE };
	try {
		const json = LZString.decompressFromEncodedURIComponent(encoded);
		if (!json) return { ...DEFAULT_STATE };
		const parsed = JSON.parse(json) as SharePayload | unknown;
		if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_STATE };
		const payload = parsed as SharePayload;
		if (payload.v !== SHARE_VERSION) return { ...DEFAULT_STATE };
		return normalizeState(payload.s);
	} catch {
		return { ...DEFAULT_STATE };
	}
}
