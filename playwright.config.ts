import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'https://demo.spikerz.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // HTTP Basic Auth for demo site
    httpCredentials: {
      username: 'me',
      password: 'SmipMe123456'
    },
    // Enhanced settings for OAuth handling
    launchOptions: {
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-features=VizDisplayCompositor',
        '--disable-dev-shm-usage',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-web-security',
        '--disable-features=BlockThirdPartyCookies',
        '--disable-site-isolation-trials',
        '--disable-extensions',
        '--disable-plugins',
        '--disable-plugins-discovery',
        '--disable-default-apps',
        '--disable-background-networking',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-renderer-throttling',
        '--disable-ipc-flooding-protection',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-component-extensions-with-background-pages',
        '--disable-breakpad',
        '--disable-logging',
        '--metrics-recording-only',
        '--no-report-upload',
        '--password-store=basic',
        '--use-mock-keychain',
        '--lang=en-US,en;q=0.9',
        '--disable-features=TranslateUI,BlinkGenPropertyTrees,IsolateOrigins,site-per-process',
        '--enable-features=NetworkServiceInProcess',
        '--disable-client-side-phishing-detection',
        '--disable-hang-monitor',
        '--disable-prompt-on-repost',
        '--disable-sync',
        '--disable-domain-reliability',
        '--disable-component-update',
        '--disable-ipc-flooding-protection'
      ]
    },
    // Handle authentication state
    storageState: 'playwright/.auth/user.json',
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Enhanced viewport for better OAuth handling
        viewport: { width: 1280, height: 720 },
        // Handle multiple contexts for OAuth popups
        contextOptions: {
          acceptDownloads: true,
          permissions: ['geolocation'],
          // HTTP Basic Auth for demo site
          httpCredentials: {
            username: 'me',
            password: 'SmipMe123456'
          },
          // Add userAgent to avoid bot detection
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
        }
      },
    },
  ],
  // Global setup for authentication
  globalSetup: require.resolve('./tests/global-setup.ts'),
  // Output directory
  outputDir: 'test-results/',
});
