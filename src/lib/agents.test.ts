import { describe, it, expect } from 'vitest';
import { AGENTS, STAR_GLYPH, glyphSvg } from './agents.js';
import { AGENT_IDS } from './state.js';

describe('AGENTS registry', () => {
	it('has an entry for every declared agent id', () => {
		for (const id of AGENT_IDS) {
			expect(AGENTS[id], `missing entry for ${id}`).toBeDefined();
			expect(AGENTS[id].id).toBe(id);
			expect(AGENTS[id].label.length).toBeGreaterThan(0);
			// Every logo is either an inline <svg> or a direct <img>.
			expect(AGENTS[id].logoSvg).toMatch(/^<(svg|img)\b/);
			expect(AGENTS[id].brandColor).toMatch(/^#/);
			expect(['star', 'logo']).toContain(AGENTS[id].defaultGlyph);
		}
	});
	it('claude-code points at the vendor-supplied PNG (kept untouched in static/vendor/)', () => {
		expect(AGENTS['claude-code'].logoSvg).toMatch(/^<img\b/);
		expect(AGENTS['claude-code'].logoSvg).toMatch(/src="\/vendor\/claude-code\.png"/);
	});
	it('defaults Claude Code and Codex to the dot glyph, OpenCode to its logo', () => {
		expect(AGENTS['claude-code'].defaultGlyph).toBe('star');
		expect(AGENTS.codex.defaultGlyph).toBe('star');
		expect(AGENTS.opencode.defaultGlyph).toBe('logo');
	});
});

describe('STAR_GLYPH', () => {
	it('is a valid SVG string', () => {
		expect(STAR_GLYPH).toMatch(/^<svg/);
		expect(STAR_GLYPH).toMatch(/<\/svg>$/);
	});
});

describe('glyphSvg', () => {
	it('returns the star glyph in star mode regardless of agent', () => {
		for (const id of AGENT_IDS) {
			expect(glyphSvg(id, 'star')).toBe(STAR_GLYPH);
		}
	});
	it('returns the agent logo in logo mode', () => {
		for (const id of AGENT_IDS) {
			expect(glyphSvg(id, 'logo')).toBe(AGENTS[id].logoSvg);
		}
	});
});
