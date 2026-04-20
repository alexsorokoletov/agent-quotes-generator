import { Marked } from 'marked';
import { createHighlighter, type Highlighter } from 'shiki';

const LANGS = ['bash', 'typescript', 'javascript', 'json', 'markdown', 'python', 'go'] as const;
const LANG_ALIASES: Record<string, (typeof LANGS)[number]> = {
	ts: 'typescript',
	tsx: 'typescript',
	js: 'javascript',
	jsx: 'javascript',
	sh: 'bash',
	shell: 'bash',
	md: 'markdown',
	py: 'python'
};
const THEME = 'github-dark';

let highlighterPromise: Promise<Highlighter> | null = null;
function getHighlighter() {
	if (!highlighterPromise) {
		highlighterPromise = createHighlighter({ themes: [THEME], langs: [...LANGS] });
	}
	return highlighterPromise;
}

function escapeHtml(s: string): string {
	return s.replace(
		/[&<>"']/g,
		(ch) =>
			({
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;'
			})[ch] ?? ch
	);
}

function resolveLang(lang: string | undefined): (typeof LANGS)[number] | null {
	if (!lang) return null;
	const normalized = LANG_ALIASES[lang] ?? lang;
	return (LANGS as readonly string[]).includes(normalized)
		? (normalized as (typeof LANGS)[number])
		: null;
}

export async function renderMarkdown(source: string): Promise<string> {
	const hl = await getHighlighter();
	const marked = new Marked({
		gfm: true,
		breaks: true,
		renderer: {
			code({ text, lang }) {
				const resolved = resolveLang(lang);
				if (!resolved) {
					return `<pre><code>${escapeHtml(text)}</code></pre>`;
				}
				try {
					return hl.codeToHtml(text, { lang: resolved, theme: THEME });
				} catch {
					return `<pre><code>${escapeHtml(text)}</code></pre>`;
				}
			},
			html({ text }) {
				return escapeHtml(text);
			}
		}
	});
	const out = await marked.parse(source);
	return typeof out === 'string' ? out : String(out);
}
