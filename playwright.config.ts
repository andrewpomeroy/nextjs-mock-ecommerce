import { defineConfig, devices } from '@playwright/test';

/**
 * Performance testing configuration for ShopNext e-commerce app
 * This configuration is optimized for collecting performance metrics
 */
export default defineConfig({
  testDir: './tests/performance',
  fullyParallel: false, // Sequential for consistent performance measurement
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Single worker for consistent performance measurement
  reporter: [
    ['html'],
    ['json', { outputFile: 'performance-results.json' }]
  ],
  use: {
    baseURL: 'http://localhost:3001',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium-performance',
      use: {
        ...devices['Desktop Chrome'],
        // Performance testing optimizations
        launchOptions: {
          args: [
            '--disable-web-security',
            '--disable-features=TranslateUI',
            '--disable-ipc-flooding-protection',
            '--disable-backgrounding-occluded-windows',
            '--disable-background-timer-throttling',
            '--disable-renderer-backgrounding',
            '--disable-features=VizDisplayCompositor',
          ],
        },
      },
    },
    {
      name: 'mobile-performance',
      use: {
        ...devices['Pixel 5'],
        launchOptions: {
          args: [
            '--disable-web-security',
            '--disable-features=TranslateUI',
            '--disable-ipc-flooding-protection',
          ],
        },
      },
    },
  ],

  webServer: {
    command: 'npm run dev -- --port 3001',
    port: 3001,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});