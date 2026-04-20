import { domToPng, domToBlob } from 'modern-screenshot';

export interface ExportOptions {
	scale?: number;
}

// The on-screen preview is intentionally small (~half the final social-canvas
// size). Exporting at scale=4 recovers 2× retina resolution relative to the
// logical canvas — square ≈ 2048², threads ≈ 2400×1256, story ≈ 1080×1920.
const DEFAULT_EXPORT_SCALE = 4;

// Test seam: swap these with mocks via setRenderers().
let renderers = { domToPng, domToBlob };
export function __setRenderers(next: Partial<typeof renderers>) {
	renderers = { ...renderers, ...next };
}
export function __resetRenderers() {
	renderers = { domToPng, domToBlob };
}

export async function exportPng(node: HTMLElement, opts: ExportOptions = {}): Promise<string> {
	return renderers.domToPng(node, { scale: opts.scale ?? DEFAULT_EXPORT_SCALE });
}

export function downloadPng(dataUrl: string, filename = 'agent-quote.png') {
	const a = document.createElement('a');
	a.href = dataUrl;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
}

export async function exportPngBlob(node: HTMLElement, opts: ExportOptions = {}): Promise<Blob> {
	return renderers.domToBlob(node, { scale: opts.scale ?? DEFAULT_EXPORT_SCALE });
}
