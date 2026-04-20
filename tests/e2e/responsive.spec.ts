import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers.js';

const VIEWPORTS: Array<{ name: string; width: number; height: number }> = [
	{ name: 'mobile portrait', width: 360, height: 640 },
	{ name: 'tablet portrait', width: 768, height: 1024 },
	{ name: 'desktop', width: 1280, height: 800 },
	{ name: 'wide', width: 1920, height: 1080 }
];

for (const vp of VIEWPORTS) {
	test(`layout is clean at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
		await page.setViewportSize({ width: vp.width, height: vp.height });
		await gotoReady(page);

		// No horizontal overflow on the body
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(2);

		// Card + primary CTA both visible
		await expect(page.getByRole('img', { name: /quote card/i })).toBeVisible();
		await expect(page.getByTestId('copy-png')).toBeVisible();
	});
}
