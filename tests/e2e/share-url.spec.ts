import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers.js';

test.describe('shareable URL roundtrip', () => {
	test('changing an agent updates the URL hash', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: /codex/i }).check();
		await expect.poll(() => page.url(), { timeout: 10_000 }).toMatch(/#.+/);
	});

	test('loading a page with a hash restores state', async ({ page }) => {
		await gotoReady(page);
		await page.getByRole('radio', { name: /opencode/i }).check();
		await page.getByRole('switch', { name: /show prompt/i }).check();
		await page.getByLabel(/prompt text/i).fill('Refactor auth');
		await expect.poll(() => new URL(page.url()).hash.length > 2, { timeout: 10_000 }).toBe(true);
		const url = page.url();
		await page.goto(url, { waitUntil: 'networkidle' });
		await expect(page.getByRole('radio', { name: /opencode/i })).toBeChecked();
		await expect(page.getByTestId('prompt-line')).toContainText('Refactor auth');
	});
});
