/**
 * Login Page Object Model
 * Handles authentication flow for Spikerz platform
 */

import { BasePage } from './BasePage';
import { PageElements, LoginCredentials } from '@/types';
import { logger } from '@/utils/logger';

/**
 * Login page implementation with robust authentication handling
 */
export class LoginPage extends BasePage {
  protected readonly url = '/';
  
  protected readonly elements: PageElements = {
    usernameField: {
      selector: 'input[placeholder*="Username"], input[type="text"], input[name="username"]',
      description: 'Username input field in modal',
      timeout: 10000,
    },
    passwordField: {
      selector: 'input[placeholder*="Password"], input[type="password"], input[name="password"]',
      description: 'Password input field in modal',
      timeout: 10000,
    },
    loginButton: {
      selector: 'button:contains("Sign In"), button[type="submit"], .btn-primary',
      description: 'Sign In button in modal',
      timeout: 10000,
    },
    loginModal: {
      selector: '.modal, [role="dialog"], .login-modal, .sign-in-modal',
      description: 'Login modal dialog',
      timeout: 15000,
    },
    signInTitle: {
      selector: 'h1:contains("Sign in"), h2:contains("Sign in"), .modal-title:contains("Sign in")',
      description: 'Sign in modal title',
      timeout: 10000,
    },
    errorMessage: {
      selector: '.error, .alert-danger, [data-testid="error-message"]',
      description: 'Error message display',
      timeout: 5000,
    },
    loadingIndicator: {
      selector: '.loading, .spinner, [data-testid="loading"]',
      description: 'Loading indicator',
      timeout: 5000,
    },
  };

  /**
   * Perform login with provided credentials
   * @param credentials - Login credentials
   */
  public login(credentials: LoginCredentials): void {
    logger.info('Starting login process', { username: credentials.username });
    
    this.waitForLoginForm();
    this.enterCredentials(credentials);
    this.submitLogin();
    this.waitForLoginCompletion();
    
    logger.info('Login process completed successfully');
  }

  /**
   * Wait for login form to be ready
   */
  private waitForLoginForm(): void {
    logger.debug('Waiting for login modal to load');

    // Wait for the modal to appear and form elements to be visible
    this.waitForElement('loginModal');
    this.waitForElement('signInTitle');
    this.waitForElement('usernameField');
    this.waitForElement('passwordField');
    this.waitForElement('loginButton');
    
    // Handle any loading states
    cy.get('body').then($body => {
      if ($body.find(this.elements.loadingIndicator.selector).length > 0) {
        cy.get(this.elements.loadingIndicator.selector).should('not.exist');
      }
    });
  }

  /**
   * Enter login credentials
   * @param credentials - Login credentials
   */
  private enterCredentials(credentials: LoginCredentials): void {
    logger.debug('Entering login credentials');
    
    // Clear any existing values and enter username
    this.typeIntoElement('usernameField', credentials.username, { clear: true });
    
    // Verify username was entered correctly
    this.getElement('usernameField').should('have.value', credentials.username);
    
    // Enter password
    this.typeIntoElement('passwordField', credentials.password, { clear: true });
    
    // Verify password field has content (without logging the actual password)
    this.getElement('passwordField').should('not.have.value', '');
  }

  /**
   * Submit the login form
   */
  private submitLogin(): void {
    logger.debug('Submitting login form');
    
    // Take screenshot before login attempt
    this.takeScreenshot('before-login-submit');
    
    // Click login button
    this.clickElement('loginButton');
    
    // Handle any immediate loading states
    cy.get('body').then($body => {
      if ($body.find(this.elements.loadingIndicator.selector).length > 0) {
        logger.debug('Login loading indicator detected');
        cy.get(this.elements.loadingIndicator.selector, { timeout: 30000 })
          .should('not.exist');
      }
    });
  }

  /**
   * Wait for login completion and verify success
   */
  private waitForLoginCompletion(): void {
    logger.debug('Waiting for login completion');
    
    // Wait for URL change or dashboard elements to appear
    cy.url({ timeout: 30000 }).should('not.include', '/login');
    
    // Check for error messages
    cy.get('body').then($body => {
      if ($body.find(this.elements.errorMessage.selector).length > 0) {
        cy.get(this.elements.errorMessage.selector).then($error => {
          const errorText = $error.text();
          logger.error('Login failed with error', { error: errorText });
          throw new Error(`Login failed: ${errorText}`);
        });
      }
    });
    
    // Take screenshot after successful login
    this.takeScreenshot('after-login-success');
  }

  /**
   * Verify user is logged in
   */
  public verifyLoggedIn(): void {
    logger.info('Verifying user is logged in');
    
    // Check URL doesn't contain login path
    cy.url().should('not.include', '/login');
    
    // Look for common logged-in indicators
    cy.get('body').should('be.visible');
    
    // Additional verification can be added based on the actual UI
    // For example: user menu, dashboard elements, etc.
  }

  /**
   * Handle logout if needed
   */
  public logout(): void {
    logger.info('Performing logout');
    
    // Look for logout button/link
    cy.get('body').then($body => {
      const logoutSelectors = [
        '[data-testid="logout"]',
        '.logout',
        'a[href*="logout"]',
        'button:contains("Logout")',
        'a:contains("Sign Out")',
      ];
      
      for (const selector of logoutSelectors) {
        if ($body.find(selector).length > 0) {
          cy.get(selector).first().click();
          break;
        }
      }
    });
  }
}
