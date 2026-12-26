const { defineConfig, devices } = require('@playwright/test');

// I test con @phone girano solo sul telefono, quelli con @both su entrambi, gli altri solo sul computer
module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { locale: 'it-IT', screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    {
      name: 'desktop',
      grepInvert: /@phone/,
      use: { browserName: 'chromium', viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'phone',
      grep: /@phone|@both/,
      use: { ...devices['iPhone 13'], browserName: 'chromium' },
    },
  ],
});
