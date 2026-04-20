import { test } from '@playwright/test';
import { gotoReady } from './helpers.js';

test('demo: capture app screenshots', async ({ page }) => {
	await page.setViewportSize({ width: 1400, height: 900 });
	await gotoReady(page);
	await page.screenshot({ path: 'tests/preview-landing.png', fullPage: true });

	// Logo glyph mode on Claude — shows the user-supplied Claude asterisk
	await page.getByRole('radio', { name: /logo/i }).check();
	await page.waitForTimeout(250);
	await page.screenshot({ path: 'tests/preview-claude-logo.png', fullPage: true });

	// Square aspect on OpenCode
	await page.getByRole('radio', { name: /opencode/i }).check();
	await page.getByRole('radio', { name: /square/i }).check();
	await page.waitForTimeout(250);
	await page.screenshot({ path: 'tests/preview-opencode-square.png', fullPage: true });

	// Gallery page
	await page.goto('/gallery', { waitUntil: 'networkidle' });
	await page.screenshot({ path: 'tests/preview-gallery.png', fullPage: true });

	// Mobile
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.waitForTimeout(250);
	await page.screenshot({ path: 'tests/preview-mobile.png', fullPage: true });
});
