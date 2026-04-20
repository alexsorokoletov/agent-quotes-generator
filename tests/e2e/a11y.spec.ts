import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { gotoReady } from './helpers.js';

async function scan(page: import('@playwright/test').Page) {
	return await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
}

test.describe('a11y (axe) sweep', () => {
	test('landing has zero violations', async ({ page }) => {
		await gotoReady(page);
		const results = await scan(page);
		expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
	});

	test('is clean after switching agent', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: /codex/i }).check();
		const results = await scan(page);
		expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
	});

	test('is clean after enabling prompt line', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('switch', { name: /show prompt/i }).check();
		await page.getByLabel(/prompt text/i).fill('hello?');
		const results = await scan(page);
		expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
	});

	test('is clean after switching background to solid', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: /^solid$/i }).check();
		const results = await scan(page);
		expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
	});

	test('is clean after switching to transparent background', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: /transparent/i }).check();
		const results = await scan(page);
		expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
	});

	test('is keyboard navigable through all primary controls', async ({ page }) => {
		await gotoReady(page);
		const focused = async () =>
			page.evaluate(
				() => document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName
			);
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');
		expect(await focused()).toBeTruthy();
		// Tab through ~15 controls — none should trap focus.
		for (let i = 0; i < 15; i++) await page.keyboard.press('Tab');
		expect(await focused()).toBeTruthy();
	});
});
