// Cleans the junk that shows up when users copy-paste from Claude Code's TUI.
// The TUI renders via ANSI escapes, unicode spinners, box-drawing gutters, and
// pads rows with spaces to the terminal width — all of which end up in the
// clipboard and then ruin a quote screenshot. Each step below is pure and
// independently tested so the pipeline's behavior is agent-verifiable.

// eslint-disable-next-line no-control-regex
const ANSI_CSI = /\x1b\[[\d;?]*[A-Za-z]/g;
// eslint-disable-next-line no-control-regex
const ANSI_OSC = /\x1b\][^\x07]*?(\x07|\x1b\\)/g;
// eslint-disable-next-line no-control-regex
const ANSI_DEC = /\x1b[PX^_][\s\S]*?\x1b\\/g;

const ZERO_WIDTH = /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g;

// Unicode space chars to normalize to regular space. Tabs deliberately excluded.
const UNICODE_SPACES = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;

const BRAILLE_CHAR = /[\u2800-\u28FF]/;

const GUTTER_PREFIXES = ['⏺ ', '│ ', '> '] as const;

export function normalizeLineEndings(s: string): string {
	return s.replace(/\r\n?/g, '\n');
}

export function stripAnsi(s: string): string {
	return s.replace(ANSI_DEC, '').replace(ANSI_OSC, '').replace(ANSI_CSI, '');
}

export function stripZeroWidth(s: string): string {
	return s.replace(ZERO_WIDTH, '');
}

export function normalizeUnicodeSpaces(s: string): string {
	return s.replace(UNICODE_SPACES, ' ');
}

// Claude Code's spinner is a single braille code point followed by ` Thinking…`
// or similar. Strip the spinner glyph only when it's isolated (single char
// followed by whitespace), so real braille content survives.
export function stripBrailleSpinners(s: string): string {
	return s
		.split('\n')
		.map((line) => {
			const m = line.match(/^([\u2800-\u28FF])(\s+)(.*)$/);
			if (m && !BRAILLE_CHAR.test(m[3])) return m[3];
			return line;
		})
		.join('\n');
}

export function stripTrailingSpaces(s: string): string {
	return s.replace(/[ \t]+(?=\n|$)/g, '');
}

export function collapseBlankLines(s: string): string {
	return s.replace(/\n{4,}/g, '\n\n\n');
}

export function trimBlankEdges(s: string): string {
	return s.replace(/^\s*\n/, '').replace(/\n\s*$/, '');
}

// Heuristic gutter strip: only removes a prefix if the majority of non-blank
// lines start with it. Prevents collapsing code where only one line has `>`.
export function stripGutterMarkers(s: string): string {
	const lines = s.split('\n');
	const nonBlank = lines.filter((l) => l.trim().length > 0);
	if (nonBlank.length === 0) return s;
	for (const prefix of GUTTER_PREFIXES) {
		const hits = nonBlank.filter((l) => l.startsWith(prefix)).length;
		if (hits / nonBlank.length > 0.5) {
			return lines.map((l) => (l.startsWith(prefix) ? l.slice(prefix.length) : l)).join('\n');
		}
	}
	return s;
}

export interface SanitizeOptions {
	stripGutters?: boolean;
}

export function sanitize(input: string, opts: SanitizeOptions = {}): string {
	const { stripGutters = true } = opts;
	let out = input;
	out = normalizeLineEndings(out);
	out = stripAnsi(out);
	out = stripZeroWidth(out);
	out = normalizeUnicodeSpaces(out);
	out = stripBrailleSpinners(out);
	if (stripGutters) out = stripGutterMarkers(out);
	out = stripTrailingSpaces(out);
	out = collapseBlankLines(out);
	out = trimBlankEdges(out);
	return out;
}
