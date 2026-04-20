import { describe, it, expect } from 'vitest';
import { renderMarkdown } from './markdown.js';

describe('renderMarkdown', () => {
	it('renders plain text as a paragraph', async () => {
		const html = await renderMarkdown('Hello, world!');
		expect(html).toContain('<p>Hello, world!</p>');
	});

	it('renders bold and italic', async () => {
		const html = await renderMarkdown('**bold** and *italic*');
		expect(html).toMatch(/<strong>bold<\/strong>/);
		expect(html).toMatch(/<em>italic<\/em>/);
	});

	it('renders inline code', async () => {
		const html = await renderMarkdown('try `foo.bar()` please');
		expect(html).toContain('<code>foo.bar()</code>');
	});

	it('syntax-highlights fenced TypeScript blocks', async () => {
		const html = await renderMarkdown('```ts\nconst x: number = 1;\n```');
		expect(html).toContain('class="shiki');
		expect(html).toMatch(/<span[^>]*style="[^"]*color/);
	});

	it('renders unknown lang as plain code block without throwing', async () => {
		const html = await renderMarkdown('```klingon\nqapla\n```');
		expect(html).toContain('qapla');
	});

	it('escapes HTML in input to prevent XSS', async () => {
		const html = await renderMarkdown('<script>alert(1)</script>');
		expect(html).not.toMatch(/<script[^>]*>alert/);
	});

	it('renders lists', async () => {
		const html = await renderMarkdown('- a\n- b\n- c');
		expect(html).toMatch(/<ul>[\s\S]*<li>a<\/li>[\s\S]*<li>c<\/li>[\s\S]*<\/ul>/);
	});

	it('preserves newlines inside fenced blocks', async () => {
		const html = await renderMarkdown('```bash\necho one\necho two\n```');
		// shiki wraps each line in its own <span class="line">, so count lines
		const lineSpans = html.match(/class="line"/g) ?? [];
		expect(lineSpans.length).toBe(2);
		expect(html).toContain('one');
		expect(html).toContain('two');
	});
});
