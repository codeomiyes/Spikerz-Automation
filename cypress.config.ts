import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'https://demo.spikerz.com',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 120000, // Increase to 2 minutes
    // experimentalSessionAndOrigin: true, // Deprecated in Cypress 13+
    chromeWebSecurity: false,
    modifyObstructiveCode: false,
    setupNodeEvents(on, config) {
      // implement node event listeners here
      // File logging tasks
      const fs = require('fs');
      const path = require('path');

      on('task', {
        log(message: string) {
          console.log(message);
          return null;
        },
        appendNetworkLog(payload: string) {
          try {
            const dir = path.join(process.cwd(), 'cypress', 'logs');
            const file = path.join(dir, 'network-errors.log');
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.appendFileSync(file, payload + '\n', 'utf8');
          } catch (e) {
            console.error('Failed writing network log:', e);
          }
          return null;
        },
        appendDebugLog(payload: string) {
          try {
            const dir = path.join(process.cwd(), 'cypress', 'logs');
            const file = path.join(dir, 'debug.log');
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.appendFileSync(file, payload + '\n', 'utf8');
            console.log('[DEBUG]', payload);
          } catch (e) {
            console.error('Failed writing debug log:', e);
          }
          return null;
        },
        GoogleSocialLogin: require('cypress-social-logins').plugins.GoogleSocialLogin,
      });

      // Relax Chrome security flags to better support OAuth popups and 3P cookies
      on('before:browser:launch', (browser: any = {}, launchOptions: any) => {
        if (browser.family === 'chromium') {
          launchOptions.args.push(
            '--disable-features=BlockThirdPartyCookies,SameSiteByDefaultCookies,CookiesWithoutSameSiteMustBeSecure'
          );
          launchOptions.args.push('--disable-site-isolation-trials');
          launchOptions.args.push('--disable-web-security');
        }
        return launchOptions;
      });

      // Environment-specific configuration
      const environment = config.env['ENVIRONMENT'] || 'demo';
      
      if (environment === 'demo') {
        config.baseUrl = 'https://demo.spikerz.com';
      }

      return config;
    },
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
  },
  env: {
    SPIKERZ_USERNAME: 'me',
    SPIKERZ_PASSWORD: 'SmipMe123456',
    SOCIAL_CONNECT_URL: '/social-connect/',
    ENVIRONMENT: 'demo',
  },
  retries: {
    runMode: 2,
    openMode: 0,
  },
});
