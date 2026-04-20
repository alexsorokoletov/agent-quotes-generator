import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
	normalizeLineEndings,
	stripAnsi,
	stripZeroWidth,
	normalizeUnicodeSpaces,
	stripBrailleSpinners,
	stripTrailingSpaces,
	collapseBlankLines,
	trimBlankEdges,
	stripGutterMarkers,
	sanitize
} from './sanitize.js';

const fixturesDir = join(
	dirname(fileURLToPath(import.meta.url)),
	'../../tests/fixtures/claude-code'
);
const fixture = (name: string) => readFileSync(join(fixturesDir, name), 'utf8');

const ESC = '\x1b';

describe('normalizeLineEndings', () => {
	it('converts \\r\\n to \\n', () => {
		expect(normalizeLineEndings('a\r\nb\r\nc')).toBe('a\nb\nc');
	});
	it('converts lone \\r to \\n', () => {
		expect(normalizeLineEndings('a\rb\rc')).toBe('a\nb\nc');
	});
	it('preserves existing \\n', () => {
		expect(normalizeLineEndings('a\nb\nc')).toBe('a\nb\nc');
	});
});

describe('stripAnsi', () => {
	it('removes CSI color escapes', () => {
		expect(stripAnsi(`${ESC}[31mred${ESC}[0m`)).toBe('red');
	});
	it('removes cursor escapes (clear line, cursor home)', () => {
		expect(stripAnsi(`${ESC}[2K${ESC}[1Gtext`)).toBe('text');
	});
	it('removes OSC sequences', () => {
		expect(stripAnsi(`${ESC}]0;title${ESC}\\after`)).toBe('after');
		expect(stripAnsi(`${ESC}]0;title\x07after`)).toBe('after');
	});
	it('removes complex multi-param CSI', () => {
		expect(stripAnsi(`${ESC}[1;31;48;5;208mhi${ESC}[0m`)).toBe('hi');
	});
	it('leaves text without escapes alone', () => {
		expect(stripAnsi('plain text')).toBe('plain text');
	});
});

describe('stripZeroWidth', () => {
	it('removes ZWSP, ZWNJ, ZWJ, BOM', () => {
		expect(stripZeroWidth('a\u200Bb\u200Cc\u200Dd\uFEFFe')).toBe('abcde');
	});
	it('removes word-joiner U+2060', () => {
		expect(stripZeroWidth('a\u2060b')).toBe('ab');
	});
	it('removes bidi controls', () => {
		expect(stripZeroWidth('a\u202Eb\u202Cc')).toBe('abc');
	});
	it('preserves regular spaces and newlines', () => {
		expect(stripZeroWidth('a b\nc')).toBe('a b\nc');
	});
});

describe('normalizeUnicodeSpaces', () => {
	it('converts NBSP to regular space', () => {
		expect(normalizeUnicodeSpaces('a\u00A0b')).toBe('a b');
	});
	it('converts thin/hair/figure/ideographic spaces', () => {
		expect(normalizeUnicodeSpaces('a\u2009b\u200Ac\u2007d\u3000e')).toBe('a b c d e');
	});
	it('preserves tabs', () => {
		expect(normalizeUnicodeSpaces('a\tb')).toBe('a\tb');
	});
});

describe('stripBrailleSpinners', () => {
	it('removes lone braille spinner glyph at line start', () => {
		expect(stripBrailleSpinners('⠋ Thinking…\n⠙ Thinking…')).toBe('Thinking…\nThinking…');
	});
	it('keeps braille used as actual content (multiple in a row)', () => {
		const braille = '⠋⠙⠹⠸';
		expect(stripBrailleSpinners(`${braille} is my data`)).toBe(`${braille} is my data`);
	});
});

describe('stripTrailingSpaces', () => {
	it('strips trailing spaces and tabs from each line', () => {
		expect(stripTrailingSpaces('foo   \nbar\t\nbaz')).toBe('foo\nbar\nbaz');
	});
	it('does not collapse interior whitespace', () => {
		expect(stripTrailingSpaces('foo  bar   \nbaz')).toBe('foo  bar\nbaz');
	});
});

describe('collapseBlankLines', () => {
	it('collapses 3+ blank lines to 2', () => {
		expect(collapseBlankLines('a\n\n\n\nb')).toBe('a\n\n\nb');
	});
	it('preserves 1-2 blank lines', () => {
		expect(collapseBlankLines('a\nb')).toBe('a\nb');
		expect(collapseBlankLines('a\n\nb')).toBe('a\n\nb');
		expect(collapseBlankLines('a\n\n\nb')).toBe('a\n\n\nb');
	});
});

describe('trimBlankEdges', () => {
	it('removes leading and trailing blank lines', () => {
		expect(trimBlankEdges('\n\n\nfoo\nbar\n\n\n')).toBe('foo\nbar');
	});
});

describe('stripGutterMarkers', () => {
	it('strips ⏺ prefix when on majority of lines', () => {
		const input = '⏺ first\n⏺ second\n⏺ third';
		expect(stripGutterMarkers(input)).toBe('first\nsecond\nthird');
	});
	it('strips │ prefix when on majority of lines', () => {
		const input = '│ a\n│ b\n│ c';
		expect(stripGutterMarkers(input)).toBe('a\nb\nc');
	});
	it('strips > prompt-style prefix on majority', () => {
		const input = '> a\n> b\n> c';
		expect(stripGutterMarkers(input)).toBe('a\nb\nc');
	});
	it('does not strip when only minority of lines have the prefix', () => {
		const input = '⏺ only one\nplain\nplain\nplain';
		expect(stripGutterMarkers(input)).toBe(input);
	});
});

describe('sanitize (integration)', () => {
	it('strips trailing spaces, NBSP, ANSI, zero-width, BOM, braille spinners in one pass', () => {
		const dirty = `${ESC}[31m⏺\u00A0Hello\u200B world  \n⠋ Thinking…\n${ESC}[0m\uFEFFresult: ok\t\n\n\n\nbye`;
		const out = sanitize(dirty);
		// eslint-disable-next-line no-control-regex
		expect(out).not.toMatch(/\x1b/);
		expect(out).not.toMatch(/[\u200B-\u200F\uFEFF]/);
		expect(out).not.toMatch(/\u00A0/);
		expect(out).not.toMatch(/[ \t]+$/m);
		expect(out).not.toMatch(/\n{4,}/);
		expect(out).toContain('Hello world');
		expect(out).toContain('result: ok');
	});

	it('uses gutter stripping by default', () => {
		const out = sanitize('⏺ a\n⏺ b\n⏺ c');
		expect(out).toBe('a\nb\nc');
	});

	it('can disable gutter stripping via option', () => {
		const out = sanitize('⏺ a\n⏺ b\n⏺ c', { stripGutters: false });
		expect(out).toBe('⏺ a\n⏺ b\n⏺ c');
	});

	it('returns empty string for input with only whitespace and escapes', () => {
		expect(sanitize(`${ESC}[2K\u00A0\u200B\n\n\n`)).toBe('');
	});

	it('processes the realistic-paste fixture into clean output', () => {
		const out = sanitize(fixture('realistic-paste.txt'));
		expect(out).not.toMatch(/[\u200B-\u200F\uFEFF]/);
		expect(out).not.toMatch(/[ \t]+$/m);
		expect(out).not.toMatch(/^\s*$/);
		expect(out).toContain("I'll look at the failing test now.");
		expect(out).toContain('The bug is in `normalize()`');
	});

	it('processes every fixture without throwing and yields non-empty', () => {
		const fixtures = [
			'trailing-spaces.txt',
			'nbsp-padding.txt',
			'braille-spinner.txt',
			'gutter-markers.txt',
			'zero-width.txt',
			'crlf.txt',
			'many-blank-lines.txt',
			'realistic-paste.txt'
		];
		for (const name of fixtures) {
			const out = sanitize(fixture(name));
			expect(out, `fixture ${name} produced empty`).not.toBe('');
		}
	});
});
