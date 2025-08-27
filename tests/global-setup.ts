import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  const { storageState } = config.projects[0].use;
  
  // Launch browser and create new context
  const browser = await chromium.launch({ 
    headless: false, // Show browser for manual intervention if needed
    args: [
      '--disable-blink-features=AutomationControlled',
      '--disable-web-security',
      '--disable-features=BlockThirdPartyCookies'
    ]
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    acceptDownloads: true,
    permissions: ['geolocation'],
    // Add HTTP Basic Auth
    httpCredentials: {
      username: 'me',
      password: 'SmipMe123456'
    }
  });
  
  const page = await context.newPage();
  
  try {
    console.log('Navigating to Spikerz demo site...');
    
    // Navigate to login page with HTTP Basic Auth
    await page.goto('https://demo.spikerz.com/', { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    
    console.log('Page loaded, waiting for content...');
    
    // Wait for page to be interactive
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    
    // Take a screenshot to see what we're working with
    await page.screenshot({ path: 'test-results/global-setup-page-loaded.png' });
    
    console.log('Screenshot taken, checking page content...');
    
    // Check if we're on a login page or already authenticated
    const pageContent = await page.content();
    const pageTitle = await page.title();
    const pageUrl = page.url();
    console.log(`Page title: ${pageTitle}`);
    console.log(`Page URL: ${pageUrl}`);
    
    // Look for common elements to determine page state
    const hasLoginForm = await page.locator('input[name="username"], input[name="password"], form').count() > 0;
    const hasWelcomeText = await page.locator('text=Welcome, text=Dashboard, text=Overview').count() > 0;
    
    if (hasLoginForm) {
      console.log('Login form detected, proceeding with authentication...');
      
      // Find and fill username
      const usernameInput = page.locator('input[name="username"], input[type="text"]').first();
      if (await usernameInput.isVisible()) {
        await usernameInput.fill('me');
        console.log('Username filled');
      }
      
      // Find and fill password
      const passwordInput = page.locator('input[name="password"], input[type="password"]').first();
      if (await passwordInput.isVisible()) {
        await passwordInput.fill('SmipMe123456');
        console.log('Password filled');
      }
      
      // Find and click login button
      const loginButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign In")').first();
      if (await loginButton.isVisible()) {
        await loginButton.click();
        console.log('Login button clicked');
        
        // Wait for navigation
        await page.waitForTimeout(5000);
      }
    } else if (hasWelcomeText) {
      console.log('Already authenticated, no login needed');
    } else {
      console.log('Unknown page state, taking screenshot for analysis');
      await page.screenshot({ path: 'test-results/global-setup-unknown-state.png' });
    }
    
    // Wait a bit more for any redirects
    await page.waitForTimeout(3000);
    
    // Take final screenshot
    await page.screenshot({ path: 'test-results/global-setup-final-state.png' });
    
    // Save authentication state
    await page.context().storageState({ path: storageState as string });
    console.log('Authentication state saved!');
    
  } catch (error) {
    console.error('Error during global setup:', error);
    
    // Take error screenshot
    try {
      await page.screenshot({ path: 'test-results/global-setup-error.png' });
      console.log('Error screenshot saved');
    } catch (screenshotError) {
      console.log('Could not save error screenshot:', screenshotError);
    }
    
    throw error;
  } finally {
    await browser.close();
  }
}

export default globalSetup;
