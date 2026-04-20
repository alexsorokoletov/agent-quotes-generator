import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers.js';

test.describe('smoke: zero-click screenshot', () => {
	test('landing renders a complete, ready-to-export preview', async ({ page }) => {
		await gotoReady(page);
		const card = page.getByRole('img', { name: /Claude Code quote card/i });
		await expect(card).toBeVisible();
		const text = (await card.textContent()) ?? '';
		expect(text.trim().length).toBeGreaterThan(20);
		await expect(page.getByTestId('copy-png')).toBeEnabled();
	});

	test('clicking Copy as PNG writes an image to the clipboard in ≤1 interaction', async ({
		page,
		browserName
	}) => {
		test.skip(browserName === 'webkit', 'WebKit clipboard image support is flaky in headless');
		await gotoReady(page);
		await page.getByTestId('copy-png').click();
		await expect(page.getByTestId('status')).toContainText(/copied png/i, { timeout: 15_000 });
		const hasImage = await page.evaluate(async () => {
			const items = await navigator.clipboard.read();
			return items.some((i) => i.types.includes('image/png'));
		});
		expect(hasImage).toBe(true);
	});

	test('clicking Download PNG triggers a file download', async ({ page }) => {
		await gotoReady(page);
		const [download] = await Promise.all([
			page.waitForEvent('download', { timeout: 20_000 }),
			page.getByTestId('download-png').click()
		]);
		expect(download.suggestedFilename()).toMatch(/\.png$/);
	});
});
