import type { AgentId, GlyphMode } from './state.js';

export interface AgentMeta {
	id: AgentId;
	label: string;
	brandColor: string;
	logoSvg: string;
	defaultGlyph: GlyphMode;
}

// Default row glyph — a filled "dot" that mirrors how Claude Code prefixes each
// response line in its own terminal UI. Uses currentColor so callers decide the
// fill (white for agent-response rows, brand color for logo mode).
export const STAR_GLYPH = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="4.5" fill="currentColor"/></svg>`;

// Claude Code mark — user-supplied PNG kept untouched in static/vendor/.
// Served as a direct <img> (not <svg><image>) because the SVG <image> path
// can silently collapse to 0×0 when injected via innerHTML in some browsers.
const CLAUDE_LOGO_SVG = `<img src="/vendor/claude-code.png" alt="" width="128" height="128" draggable="false" />`;
const CODEX_LOGO_SVG = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M10 2a8 8 0 108 8 8 8 0 00-8-8zm0 3.2a4.8 4.8 0 11-4.8 4.8A4.8 4.8 0 0110 5.2z" fill="currentColor"/></svg>`;
const OPENCODE_LOGO_SVG = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M4 6l-3 4 3 4 1.4-1.4L3.8 10l1.6-2.6L4 6zm12 0l-1.4 1.4L16.2 10l-1.6 2.6L16 14l3-4-3-4zM12 3l-4 14 1.8.4 4-14L12 3z" fill="currentColor"/></svg>`;

export const AGENTS: Readonly<Record<AgentId, AgentMeta>> = {
	'claude-code': {
		id: 'claude-code',
		label: 'Claude Code',
		brandColor: '#cc785c',
		logoSvg: CLAUDE_LOGO_SVG,
		defaultGlyph: 'star'
	},
	codex: {
		id: 'codex',
		label: 'Codex',
		brandColor: '#10a37f',
		logoSvg: CODEX_LOGO_SVG,
		defaultGlyph: 'star'
	},
	opencode: {
		id: 'opencode',
		label: 'OpenCode',
		brandColor: '#6366f1',
		logoSvg: OPENCODE_LOGO_SVG,
		defaultGlyph: 'logo'
	}
};

export function glyphSvg(agentId: AgentId, mode: 'star' | 'logo'): string {
	return mode === 'logo' ? AGENTS[agentId].logoSvg : STAR_GLYPH;
}
