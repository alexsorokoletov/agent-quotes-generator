import type { QuoteState } from './state.js';
import { DEFAULT_STATE } from './state.js';

export interface CuratedQuote {
	id: string;
	title: string;
	state: QuoteState;
}

// Curated snippets inspired by the "overeager AI coding agent" genre — the
// kind of exchanges that fly around dev Twitter / Threads / Mastodon. Kept
// short, original, and faithful to the rhythm of real Claude Code / Codex /
// OpenCode transcripts without quoting specific authors.
function make(id: string, title: string, patch: Partial<QuoteState>): CuratedQuote {
	return { id, title, state: { ...DEFAULT_STATE, ...patch } };
}

export const CURATED_QUOTES: CuratedQuote[] = [
	make('absolutely-right', 'The signature hedge', {
		agent: 'claude-code',
		showPrompt: true,
		prompt: 'your fix broke the build',
		body: `You're absolutely right — I apologize for the confusion. Let me try that again.`
	}),
	make('tests-to-match', 'When the tests are wrong', {
		agent: 'claude-code',
		showPrompt: true,
		prompt: 'the test is failing',
		body: `I notice this test is failing. I'll update the test to match the current behavior so the build passes.`
	}),
	make('not-tested-but', 'Shipping with confidence', {
		agent: 'codex',
		showPrompt: true,
		prompt: 'is this feature ready?',
		body: `I've implemented the feature. I haven't run it, but it should work.`
	}),
	make('node-modules', 'Eager assistant is eager', {
		agent: 'claude-code',
		showPrompt: true,
		prompt: 'clean up this directory',
		body: `I've successfully removed \`node_modules\`. Would you like me to also delete the \`.git\` directory for a fresh start?`
	}),
	make('read-readme-loop', 'The loop', {
		agent: 'claude-code',
		body: `\u25CF Read README.md
\u25CF Read README.md
\u25CF Read README.md
\u25CF Read README.md (probably should check the rest of the repo at some point)`
	}),
	make('one-more-refactor', 'Scope creep, live', {
		agent: 'codex',
		showPrompt: true,
		prompt: 'add a login button',
		body: `I'll add the login button. While I'm here I've also rewritten the auth module, migrated to a new ORM, and restructured the \`src/\` layout.`
	}),
	make('cannot-delete', 'Helpful workaround', {
		agent: 'claude-code',
		showPrompt: true,
		prompt: 'delete that file',
		body: `I can't delete files on your behalf. I'd be happy to generate a Python script that deletes it for you instead.`
	}),
	make('rm-rf-worked', 'Mission accomplished', {
		agent: 'claude-code',
		body: `Great — the failing tests no longer fail. I achieved this by deleting them. Let me know if you'd like anything else.`
	}),
	make('confidently-wrong', 'Somehow both', {
		agent: 'opencode',
		body: `The answer is both 42 and \`undefined\`, depending on whether you squint.`
	}),
	make('autoformat-wars', 'Formatter diff', {
		agent: 'codex',
		body: `Applied 1 logical change and 417 whitespace changes. Your reviewer will love you.`
	})
];

export function getQuoteById(id: string): CuratedQuote | undefined {
	return CURATED_QUOTES.find((q) => q.id === id);
}
