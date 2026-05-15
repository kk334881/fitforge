import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for FitForge integration tests.
 *
 * These tests run against the React Native web build (via react-native-web).
 * The agent workflow is:
 *   1. Make code changes
 *   2. Build web export: npx expo export --platform web
 *   3. Run tests: npx playwright test
 *   4. Iterate until green
 */
export default defineConfig({
  testDir: './tests/specs',
  outputDir: './tests/output',
  fullyParallel: false, // SQLite on web uses shared storage; run sequentially
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: './tests/report' }],
    ['json', { outputFile: './tests/report/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Mobile viewport to approximate a phone screen
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    userAgent: devices['iPhone 14'].userAgent,
  },
  projects: [
    {
      name: 'chromium-mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npx expo export --platform web && npx serve dist -l 8080 --no-request-logging',
    url: 'http://localhost:8080',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
