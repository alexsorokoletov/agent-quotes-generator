import { describe, it, expect, beforeEach, vi } from 'vitest';
import { exportPng, exportPngBlob, downloadPng, __setRenderers, __resetRenderers } from './png.js';
import { copyPngToClipboard } from './clipboard.js';

const DATA_URL = 'data:image/png;base64,AAAA';

beforeEach(() => {
	__resetRenderers();
});

describe('exportPng', () => {
	it('invokes domToPng with default scale=4 (2× retina of the logical canvas)', async () => {
		const domToPng = vi.fn().mockResolvedValue(DATA_URL);
		const domToBlob = vi.fn();
		__setRenderers({ domToPng, domToBlob });
		const node = document.createElement('div');
		const url = await exportPng(node);
		expect(url).toBe(DATA_URL);
		expect(domToPng).toHaveBeenCalledWith(node, { scale: 4 });
	});

	it('honors a custom scale', async () => {
		const domToPng = vi.fn().mockResolvedValue(DATA_URL);
		__setRenderers({ domToPng });
		await exportPng(document.createElement('div'), { scale: 3 });
		expect(domToPng).toHaveBeenCalledWith(expect.any(Element), { scale: 3 });
	});
});

describe('downloadPng', () => {
	it('creates a temporary anchor, clicks it, and removes it', () => {
		const click = vi.fn();
		const createEl = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
			if (tag === 'a') {
				const a = Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', 'a'), {
					click
				});
				return a as unknown as HTMLAnchorElement;
			}
			return document.createElementNS('http://www.w3.org/1999/xhtml', tag);
		});
		downloadPng(DATA_URL, 'hi.png');
		expect(createEl).toHaveBeenCalledWith('a');
		expect(click).toHaveBeenCalledOnce();
	});
});

describe('exportPngBlob', () => {
	it('invokes domToBlob and returns the blob', async () => {
		const blob = new Blob(['x'], { type: 'image/png' });
		const domToBlob = vi.fn().mockResolvedValue(blob);
		__setRenderers({ domToBlob });
		const out = await exportPngBlob(document.createElement('div'));
		expect(out).toBe(blob);
	});
});

describe('copyPngToClipboard', () => {
	it('throws when the clipboard API is unavailable', async () => {
		const original = globalThis.ClipboardItem;
		// @ts-expect-error override for test
		globalThis.ClipboardItem = undefined;
		await expect(copyPngToClipboard(document.createElement('div'))).rejects.toThrow(
			/not supported/i
		);
		globalThis.ClipboardItem = original;
	});

	it('writes a ClipboardItem when supported', async () => {
		const blob = new Blob(['x'], { type: 'image/png' });
		__setRenderers({ domToBlob: vi.fn().mockResolvedValue(blob) });
		const write = vi.fn().mockResolvedValue(undefined);
		const originalClipboard = navigator.clipboard;
		const originalCI = globalThis.ClipboardItem;
		// @ts-expect-error install a minimal mock
		globalThis.ClipboardItem = class {
			items: Record<string, Blob>;
			constructor(items: Record<string, Blob>) {
				this.items = items;
			}
		};
		Object.defineProperty(navigator, 'clipboard', {
			value: { write },
			configurable: true
		});
		await copyPngToClipboard(document.createElement('div'));
		expect(write).toHaveBeenCalledOnce();
		const [[items]] = write.mock.calls;
		expect(items[0].items['image/png']).toBe(blob);
		Object.defineProperty(navigator, 'clipboard', {
			value: originalClipboard,
			configurable: true
		});
		globalThis.ClipboardItem = originalCI;
	});
});
