import { test, expect } from '@playwright/test';
import LZString from 'lz-string';

// /share?s=<lz> loads the encoded state into the editor — used by the gallery
// and by the "Copy share link" action.
test('/share?s= loads encoded state', async ({ page }) => {
	const payload = {
		v: 1,
		s: {
			agent: 'opencode',
			prompt: 'deep link test',
			showPrompt: true,
			body: 'Look mum, no hands.',
			glyph: 'logo',
			background: { kind: 'gradient', value: 'ocean' },
			showWatermark: true,
			aspectRatio: 'square'
		}
	};
	const s = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
	await page.goto(`/share?s=${s}`, { waitUntil: 'networkidle' });
	await expect(page.getByRole('radio', { name: /opencode/i })).toBeChecked();
	await expect(page.getByTestId('prompt-line')).toContainText('deep link test');
	await expect(page.getByTestId('traffic-dot').first()).toBeVisible();
});

test('/share preserves pathname on edits (writes ?s=, not #hash)', async ({ page }) => {
	await page.goto('/share', { waitUntil: 'networkidle' });
	await page.getByRole('radio', { name: /codex/i }).check();
	await expect.poll(() => new URL(page.url()).searchParams.get('s') !== null).toBe(true);
	expect(new URL(page.url()).pathname).toMatch(/\/share\/?$/);
	expect(new URL(page.url()).hash).toBe('');
});
