import { Page, Locator } from '@playwright/test';

export class SocialConnectPage {
  readonly page: Page;
  readonly youtubeIcon: Locator;
  readonly youtubeBranding: Locator;
  readonly connectButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Updated selectors: YouTube icon (first step) and YouTube branding (second step)
    this.youtubeIcon = page.locator('img[src*="youtube"], img[alt*="YouTube"]');
    // More specific selector for YouTube connect button that triggers OAuth flow
    this.youtubeBranding = page.locator('button[appanalytics][nz-button][nz-dropdown] img[src="assets/youtube-branding/yt_logo_rgb_light.png"], button:has(img[src*="youtube-branding/yt_logo_rgb_light.png"]), button:has-text("YouTube"), button:has-text("Connect Account"), [data-testid*="youtube-connect"]');
    this.connectButton = page.locator('button:has-text("Connect"), button:has-text("Connect Account"), .connect-btn');
  }

  async navigateToSocialConnect() {
    console.log('Navigating to Social Connect page...');
    
    // Navigate to the social connect page
    await this.page.goto('/social-connect/', { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Wait for the page to be interactive (more reliable than networkidle)
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    
    // Additional wait for any dynamic content
    await this.page.waitForTimeout(2000);
    
    console.log('Social Connect page loaded');
  }

  async clickYouTubeIcon() {
    console.log('Clicking YouTube icon...');
    
    // Wait for YouTube icon to be visible
    await this.youtubeIcon.first().waitFor({ state: 'visible', timeout: 10000 });
    await this.youtubeIcon.first().click();
    console.log('YouTube icon clicked');
  }

  async clickYouTubeBranding() {
    console.log('Clicking YouTube branding dropdown button...');
    
    // Wait for YouTube branding to be visible
    await this.youtubeBranding.first().waitFor({ state: 'visible', timeout: 10000 });
    
    // Log what we found
    const brandingCount = await this.youtubeBranding.count();
    console.log(`Found ${brandingCount} YouTube branding elements`);
    
    // Get the src attribute to confirm we have the right element
    const src = await this.youtubeBranding.first().getAttribute('src');
    console.log(`YouTube branding src: ${src}`);
    
    // Take screenshot before clicking
    await this.page.screenshot({ path: 'test-results/before-youtube-branding-click.png' });
    
    // Find the parent button (the dropdown trigger) - go up 3 levels: img -> span -> span -> button
    const parentButton = this.youtubeBranding.first().locator('xpath=..').locator('xpath=..').locator('xpath=..');
    
    // Click the dropdown button to open the dropdown
    console.log('Clicking YouTube branding dropdown button...');
    await parentButton.click();
    console.log('YouTube branding dropdown button clicked');
    
    // Wait for dropdown to open and look for OAuth options
    await this.page.waitForTimeout(1000);
    
    // Look for dropdown menu items that might contain OAuth options
    const dropdownItems = await this.page.locator('.ant-dropdown-menu-item, .dropdown-item, [role="menuitem"], button:has-text("Connect"), button:has-text("Sign in"), button:has-text("Google"), button:has-text("OAuth"), button:has-text("YouTube")').count();
    console.log(`Found ${dropdownItems} dropdown menu items`);
    
    if (dropdownItems > 0) {
      console.log('Clicking OAuth option from dropdown...');
      await this.page.locator('.ant-dropdown-menu-item, .dropdown-item, [role="menuitem"], button:has-text("Connect"), button:has-text("Sign in"), button:has-text("Google"), button:has-text("OAuth"), button:has-text("YouTube")').first().click();
      await this.page.waitForTimeout(2000);
    }
    
    // Wait a moment and check if we're still on the same page
    await this.page.waitForTimeout(2000);
    const currentUrl = this.page.url();
    console.log(`Current URL after clicking: ${currentUrl}`);
    
    // Check if we're now on Google OAuth page
    if (currentUrl.includes('accounts.google.com') || currentUrl.includes('oauth')) {
      console.log('Successfully redirected to Google OAuth!');
    } else if (currentUrl.includes('social-connect')) {
      console.log('Still on social-connect page after clicking YouTube branding dropdown');
      console.log('This suggests the dropdown didn\'t trigger OAuth flow');
    } else if (currentUrl.includes('overview')) {
      console.log('Redirected to overview page - this means the button is not configured for OAuth');
    }
  }

  async waitForOAuthPopup() {
    console.log('Waiting for OAuth popup...');
    // Wait for a new page to open (OAuth popup)
    const popupPromise = this.page.context().waitForEvent('page');
    const popup = await popupPromise;
    console.log('OAuth popup opened');
    return popup;
  }
}
