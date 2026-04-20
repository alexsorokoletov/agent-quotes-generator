import type { Page } from '@playwright/test';

// Waits for SvelteKit client hydration — conservative: networkidle + a DOM probe
// confirming the interactive handler has been wired. Tests that skip this
// often miss clicks fired before hydration completes.
export async function gotoReady(page: Page, path = '/'): Promise<void> {
	await page.goto(path, { waitUntil: 'networkidle' });
	// After networkidle, hydration should be done; wait for a button that holds
	// a bound onclick to be rendered.
	await page.getByTestId('copy-png').waitFor({ state: 'visible' });
}
