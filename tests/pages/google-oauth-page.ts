import { Page, Locator } from '@playwright/test';

export class GoogleOAuthPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly nextButton: Locator;
  readonly continueButton: Locator;
  readonly allowButton: Locator;
  readonly accountSelector: Locator;
  readonly permissionsCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('input#identifierId, input[type="email"], input[name="identifier"]');
    this.passwordInput = page.locator('input[name="Passwd"], input[name="password"], input[type="password"]');
    this.nextButton = page.locator('span[jsname="V67aGc"].VfPpkd-vQzf8d, button:has-text("Next"), button[type="submit"]');
    this.continueButton = page.locator('button:has-text("Continue"), button:has-text("Allow"), span[jsname="V67aGc"].VfPpkd-vQzf8d');
    this.allowButton = page.locator('button:has-text("Allow"), button:has-text("Continue")');
    this.accountSelector = page.locator('div[jsname="V1ur5d"].pGzURd, .account-selector, [data-account]');
    this.permissionsCheckbox = page.locator('input[type="checkbox"], .permissions-checkbox');
  }

  async waitForPageLoad() {
    console.log('Waiting for Google OAuth page to load...');
    
    // Wait for the page to be interactive (more reliable than networkidle)
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    await this.page.waitForTimeout(2000); // Additional wait for stability
    console.log('Google OAuth page loaded');
  }

  async enterEmail(email: string) {
    console.log('Entering email address...');
    
    // Wait for email input to be visible
    await this.emailInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Clear and fill email
    await this.emailInput.clear();
    await this.emailInput.fill(email);
    console.log('Email entered');
  }

  async clickNextAfterEmail() {
    console.log('Clicking Next after email...');
    
    // Wait for next button to be visible
    await this.nextButton.waitFor({ state: 'visible', timeout: 10000 });
    
    // Click next button
    await this.nextButton.click();
    console.log('Next button clicked after email');
  }

  async enterPassword(password: string) {
    console.log('Entering password...');
    
    // Wait for password input to be visible
    await this.passwordInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Clear and fill password
    await this.passwordInput.clear();
    await this.passwordInput.fill(password);
    console.log('Password entered');
  }

  async clickNextAfterPassword() {
    console.log('Clicking Next after password...');
    
    // Wait for next button to be visible
    await this.nextButton.waitFor({ state: 'visible', timeout: 10000 });
    
    // Click next button
    await this.nextButton.click();
    console.log('Next button clicked after password');
  }

  async selectYouTubeAccount() {
    console.log('Selecting YouTube account...');
    
    // Look for account selection elements
    const accountElements = await this.page.locator('[data-email], [data-identifier], .account-option, .account-selector').count();
    
    if (accountElements > 0) {
      console.log(`Found ${accountElements} account options`);
      // Click the first account option
      await this.page.locator('[data-email], [data-identifier], .account-option, .account-selector').first().click();
      console.log('YouTube account selected');
    } else {
      console.log('No account selection required or found');
    }
  }

  async handlePermissions() {
    console.log('Handling permissions...');
    
    // Look for permission-related elements
    const permissionElements = await this.page.locator('button:has-text("Allow"), button:has-text("Accept"), button:has-text("Continue"), .permission-button').count();
    
    if (permissionElements > 0) {
      console.log(`Found ${permissionElements} permission elements`);
      // Click the first permission button
      await this.page.locator('button:has-text("Allow"), button:has-text("Accept"), button:has-text("Continue"), .permission-button').first().click();
      console.log('Permissions handled');
    } else {
      console.log('No permission handling required or found');
    }
  }

  async clickContinue() {
    console.log('Clicking Continue...');
    
    // Look for continue/allow buttons
    const continueElements = await this.page.locator('button:has-text("Continue"), button:has-text("Allow"), button:has-text("Accept"), .continue-button').count();
    
    if (continueElements > 0) {
      console.log(`Found ${continueElements} continue elements`);
      // Click the first continue button
      await this.page.locator('button:has-text("Continue"), button:has-text("Allow"), button:has-text("Accept"), .continue-button').first().click();
      console.log('Continue button clicked');
    } else {
      console.log('No continue button found');
    }
  }

  async waitForOAuthCompletion() {
    console.log('Waiting for OAuth completion...');
    
    // Wait for either success indicators or redirect
    try {
      await this.page.waitForURL(url => 
        url.toString().includes('demo.spikerz.com') || 
        url.toString().includes('social-connect') || 
        url.toString().includes('overview'), 
        { timeout: 30000 }
      );
      console.log('OAuth flow completed, redirected back to Spikerz');
    } catch (error: any) {
      console.log('OAuth completion timeout or error:', error.message);
    }
  }

  async isOAuthComplete(): Promise<boolean> {
    console.log('Checking OAuth completion status...');
    
    const currentUrl = this.page.url();
    console.log(`Current URL: ${currentUrl}`);
    
    // Check if we're back on Spikerz
    if (currentUrl.includes('demo.spikerz.com')) {
      console.log('Successfully returned to Spikerz');
      return true;
    }
    
    // Check for success indicators on current page
    const successIndicators = await this.page.locator('text=Success, text=Connected, text=Account linked, .success-message').count();
    
    if (successIndicators > 0) {
      console.log('Found success indicators');
      return true;
    }
    
    console.log('OAuth completion status unclear');
    return false;
  }
}
