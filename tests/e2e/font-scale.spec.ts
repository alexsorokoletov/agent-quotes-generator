import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers.js';

const ROOT_FONT_SIZES = [12, 16, 20, 24];
const ZOOM_LEVELS = [0.75, 1, 1.5, 2];

// Assert that the preview card's terminal body doesn't horizontally overflow
// its own container at any combination of root font size and CSS zoom.
for (const rootSize of ROOT_FONT_SIZES) {
	for (const zoom of ZOOM_LEVELS) {
		test(`no horizontal overflow at root=${rootSize}px, zoom=${zoom}`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 900 });
			await gotoReady(page);
			await page.evaluate(
				({ rs, z }) => {
					document.documentElement.style.fontSize = `${rs}px`;
					document.documentElement.style.zoom = String(z);
				},
				{ rs: rootSize, z: zoom }
			);
			// Allow layout to settle
			await page.waitForTimeout(200);

			const overflow = await page.evaluate(() => {
				const bad: Array<{ sel: string; overflow: number; childTag?: string; childText?: string }> =
					[];
				const els = document.querySelectorAll(
					'main, aside, .preview-pane, .actions-pane, pre, .quote-body'
				);
				els.forEach((el) => {
					const h = el as HTMLElement;
					const diff = h.scrollWidth - h.clientWidth;
					if (diff > 2) {
						// Find the child that's wider than parent to make fixes actionable.
						let worst: HTMLElement | null = null;
						let worstWidth = 0;
						h.querySelectorAll('*').forEach((c) => {
							const ch = c as HTMLElement;
							if (ch.scrollWidth > h.clientWidth && ch.scrollWidth > worstWidth) {
								worst = ch;
								worstWidth = ch.scrollWidth;
							}
						});
						bad.push({
							sel: h.className || h.tagName,
							overflow: diff,
							childTag: worst
								? `${(worst as HTMLElement).tagName}.${(worst as HTMLElement).className.split(' ').slice(0, 2).join('.')}`
								: undefined,
							childText: worst ? ((worst as HTMLElement).textContent ?? '').slice(0, 50) : undefined
						});
					}
				});
				return bad;
			});
			expect(overflow, JSON.stringify(overflow)).toEqual([]);

			// Primary CTAs stay within the viewport
			const copy = page.getByTestId('copy-png');
			await expect(copy).toBeVisible();
			const box = await copy.boundingBox();
			expect(box).not.toBeNull();
			if (box) {
				expect(box.x).toBeGreaterThanOrEqual(0);
				expect(box.x + box.width).toBeLessThanOrEqual(1280 + 4);
			}
		});
	}
}
