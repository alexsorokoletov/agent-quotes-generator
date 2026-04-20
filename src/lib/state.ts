export const AGENT_IDS = ['claude-code', 'codex', 'opencode'] as const;
export type AgentId = (typeof AGENT_IDS)[number];

export const GLYPH_MODES = ['star', 'logo'] as const;
export type GlyphMode = (typeof GLYPH_MODES)[number];

export const BACKGROUND_KINDS = ['solid', 'gradient', 'transparent'] as const;
export type BackgroundKind = (typeof BACKGROUND_KINDS)[number];

export const ASPECT_RATIOS = ['threads', 'square', 'story', 'auto'] as const;
export type AspectRatioId = (typeof ASPECT_RATIOS)[number];

export const ASPECT_PRESETS: Record<
	AspectRatioId,
	{ label: string; ratio: number | null; shortLabel: string }
> = {
	threads: { label: 'Threads (1.91:1)', shortLabel: 'Threads', ratio: 1.91 },
	square: { label: 'Square (1:1)', shortLabel: 'Square', ratio: 1 },
	story: { label: 'Story (9:16)', shortLabel: 'Story', ratio: 9 / 16 },
	auto: { label: 'Auto (fit content)', shortLabel: 'Auto', ratio: null }
};

export interface BackgroundOption {
	kind: BackgroundKind;
	value?: string;
}

export interface QuoteState {
	agent: AgentId;
	prompt: string;
	showPrompt: boolean;
	body: string;
	glyph: GlyphMode;
	background: BackgroundOption;
	showWatermark: boolean;
	aspectRatio: AspectRatioId;
}

const DEFAULT_BODY = `I'll start by reading the failing test, then trace the code path it exercises.

The bug is in \`normalize()\` — it trims the wrong edge. Switching to \`.trim()\` makes the assertion pass without changing any other call sites.`;

export const DEFAULT_STATE: QuoteState = {
	agent: 'claude-code',
	prompt: '',
	showPrompt: false,
	body: DEFAULT_BODY,
	glyph: 'star',
	background: { kind: 'gradient', value: 'sunset' },
	showWatermark: true,
	aspectRatio: 'threads'
};

const isString = (v: unknown): v is string => typeof v === 'string';
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';

function normalizeBackground(input: unknown): BackgroundOption {
	if (!input || typeof input !== 'object') return DEFAULT_STATE.background;
	const obj = input as Partial<BackgroundOption>;
	const kind = (BACKGROUND_KINDS as readonly string[]).includes(obj.kind as string)
		? (obj.kind as BackgroundKind)
		: DEFAULT_STATE.background.kind;
	const value = isString(obj.value) ? obj.value : undefined;
	return kind === 'transparent'
		? { kind }
		: { kind, value: value ?? DEFAULT_STATE.background.value };
}

export function normalizeState(input: Partial<QuoteState> | unknown): QuoteState {
	if (!input || typeof input !== 'object') return { ...DEFAULT_STATE };
	const obj = input as Partial<QuoteState>;
	return {
		agent: (AGENT_IDS as readonly string[]).includes(obj.agent as string)
			? (obj.agent as AgentId)
			: DEFAULT_STATE.agent,
		prompt: isString(obj.prompt) ? obj.prompt : DEFAULT_STATE.prompt,
		showPrompt: isBool(obj.showPrompt) ? obj.showPrompt : DEFAULT_STATE.showPrompt,
		body: isString(obj.body) ? obj.body : DEFAULT_STATE.body,
		glyph: (GLYPH_MODES as readonly string[]).includes(obj.glyph as string)
			? (obj.glyph as GlyphMode)
			: DEFAULT_STATE.glyph,
		background: normalizeBackground(obj.background),
		showWatermark: isBool(obj.showWatermark) ? obj.showWatermark : DEFAULT_STATE.showWatermark,
		aspectRatio: (ASPECT_RATIOS as readonly string[]).includes(obj.aspectRatio as string)
			? (obj.aspectRatio as AspectRatioId)
			: DEFAULT_STATE.aspectRatio
	};
}
