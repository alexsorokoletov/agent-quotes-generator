import { defineConfig, devices } from '@playwright/test';

const isProd = !!process.env.PLAYWRIGHT_PROD;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: isProd ? 'http://localhost:4173' : 'http://localhost:5173',
		trace: 'on-first-retry'
	},
	webServer: {
		command: isProd ? 'npm run build && npm run preview' : 'npm run dev',
		url: isProd ? 'http://localhost:4173' : 'http://localhost:5173',
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	},
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				// chromium 'headless shell' distribution used by default
				channel: undefined,
				permissions: ['clipboard-read', 'clipboard-write']
			}
		}
	]
});
