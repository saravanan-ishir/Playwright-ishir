const { devices } = require('@playwright/test');

/**
 * Playwright Configuration
 * Configures Playwright for running tests on multiple browsers: Chromium and Firefox.
 */
module.exports = {
  testDir: './tests',  // Directory where tests are located
  timeout: 70 * 1000,  // Test timeout
  expect: {
    timeout: 5000, // Maximum time expect() should wait for the condition to be metuu.
  },
  forbidOnly: !!process.env.CI, // Fail the build if test.only is left in the code (for CI)
  retries: process.env.CI ? 2 : 0, // Retry tests on CI if they fail
  workers: process.env.CI ? 1 : undefined, // Opt out of parallel tests on CI (use 1 worker)
  
  use: {
    actionTimeout: 0, // No timeout for actions like click(), etc.
    trace: 'on-first-retry', // Collect trace when retrying a failed test
    headless: true,  // Run browsers in headless mode by default
  },

  projects: [
    // Chromium Configuration
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'], // Use default device settings for Desktop Chrome
      },
    },

    // Firefox Configuration
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'], // Use default device settings for Desktop Firefox
      },
    },
  ],
};
