import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers.js';

// Regression coverage for the logo-mode glyph. Prior iterations landed two
// silent failures that passed unit tests:
//   1) `<svg><image href>` produced a 0×0 element via innerHTML in some paths
//   2) `<img src=…claude-code.png>` loaded, but the PNG alpha was all zeros
// So we need BOTH a DOM-size check AND a pixel-sample check.
const agents = [
	{ id: 'claude-code', name: /claude code/i },
	{ id: 'codex', name: /codex/i },
	{ id: 'opencode', name: /opencode/i }
] as const;

for (const agent of agents) {
	test(`logo glyph renders visibly for ${agent.id}`, async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: agent.name }).check();
		await page.getByRole('radio', { name: /^logo$/i }).check();
		await page.waitForTimeout(300);

		const glyph = page.getByTestId('row-glyph');
		const box = await glyph.boundingBox();
		expect(box).not.toBeNull();
		expect(box!.width).toBeGreaterThan(6);
		expect(box!.height).toBeGreaterThan(6);

		// Paint the glyph's first child (either an <svg> or an <img>) into an
		// offscreen canvas and count non-transparent pixels. Catches "element
		// sized right, renders nothing" — which is how the transparent-PNG
		// regression slipped past earlier DOM-only assertions.
		const opaque = await page.evaluate(async () => {
			const el = document.querySelector('[data-testid="row-glyph"]') as HTMLElement | null;
			if (!el) return 0;
			const child = el.firstElementChild as HTMLElement | null;
			if (!child) return 0;
			let source: HTMLImageElement;
			if (child instanceof HTMLImageElement) {
				source = new Image();
				source.crossOrigin = 'anonymous';
				source.src = child.src;
				await source.decode();
			} else {
				const serialized = new XMLSerializer().serializeToString(child);
				const color = getComputedStyle(el).color;
				const themed = serialized.replace(/currentColor/g, color);
				const blob = new Blob([themed], { type: 'image/svg+xml;charset=utf-8' });
				const url = URL.createObjectURL(blob);
				source = new Image();
				source.src = url;
				await source.decode();
			}
			const c = document.createElement('canvas');
			c.width = 64;
			c.height = 64;
			const ctx = c.getContext('2d')!;
			ctx.drawImage(source, 0, 0, 64, 64);
			const data = ctx.getImageData(0, 0, 64, 64).data;
			let count = 0;
			for (let i = 3; i < data.length; i += 4) if (data[i] > 10) count++;
			return count;
		});
		expect(opaque, `expected visible pixels in ${agent.id} logo`).toBeGreaterThan(30);
	});
}
