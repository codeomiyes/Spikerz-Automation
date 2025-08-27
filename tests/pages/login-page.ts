import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginForm: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign In")');
    this.loginForm = page.locator('form, .login-form, .auth-form');
  }

  async login(username: string, password: string) {
    console.log('Logging in to Spikerz...');
    
    // Wait for login form to be visible
    await this.usernameInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Fill in credentials
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    
    // Click login button
    await this.loginButton.click();
    
    // Wait for navigation
    await this.page.waitForLoadState('domcontentloaded');
    console.log('Login completed');
  }

  async isLoggedIn(): Promise<boolean> {
    try {
      // Check for common logged-in indicators
      const indicators = [
        'text=Welcome',
        'text=Dashboard',
        'text=Overview',
        '[data-testid="user-menu"]',
        '.user-menu',
        '.profile-menu'
      ];
      
      for (const indicator of indicators) {
        if (await this.page.locator(indicator).isVisible()) {
          return true;
        }
      }
      
      return false;
    } catch {
      return false;
    }
  }
}
