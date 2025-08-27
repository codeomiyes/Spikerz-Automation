/**
 * Custom Cypress Commands for Spikerz Automation
 * Demonstrates senior-level command patterns with proper typing
 */

import { LoginCredentials, SocialProvider, LogLevel } from '../../src/types';
import { LoginPage } from '../../src/pages/LoginPage';
import { SocialConnectPage } from '../../src/pages/SocialConnectPage';
import { OAuthPage } from '../../src/pages/OAuthPage';
import { logger } from '../../src/utils/logger';
import { getConfig } from '../../src/utils/config';

/**
 * Custom command to login to Spikerz platform
 */
Cypress.Commands.add('loginToSpikerz', (credentials?: LoginCredentials) => {
  const config = getConfig();
  const loginCredentials = credentials || {
    username: config.username,
    password: config.password,
  };

  logger.info('Executing custom command: loginToSpikerz');
  
  const loginPage = new LoginPage();
  loginPage.visit();
  loginPage.login(loginCredentials);
  loginPage.verifyLoggedIn();
});

/**
 * Custom command to navigate to social connect page
 */
Cypress.Commands.add('navigateToSocialConnect', () => {
  logger.info('Executing custom command: navigateToSocialConnect');
  
  const socialConnectPage = new SocialConnectPage();
  socialConnectPage.navigateToSocialConnect();
});

/**
 * Custom command to connect YouTube account
 */
Cypress.Commands.add('connectYouTube', (options = { selectAllPermissions: true }) => {
  logger.info('Executing custom command: connectYouTube', { options });
  
  const socialConnectPage = new SocialConnectPage();
  const oauthPage = new OAuthPage();
  
  // Initiate YouTube connection
  socialConnectPage.connectToProvider('youtube');
  
  // Handle OAuth flow
  oauthPage.handleOAuthFlow('youtube');
  
  // Wait for OAuth completion
  oauthPage.waitForOAuthCompletion();
  
  // Verify connection back on Spikerz
  socialConnectPage.verifyConnection('youtube');
});

/**
 * Custom command to verify social connection
 */
Cypress.Commands.add('verifySocialConnection', (provider: SocialProvider) => {
  logger.info('Executing custom command: verifySocialConnection', { provider });
  
  const socialConnectPage = new SocialConnectPage();
  socialConnectPage.verifyConnection(provider);
});

/**
 * Custom command to handle OAuth flow
 */
Cypress.Commands.add('handleOAuthFlow', (provider: SocialProvider) => {
  logger.info('Executing custom command: handleOAuthFlow', { provider });
  
  const oauthPage = new OAuthPage();
  oauthPage.handleOAuthFlow(provider);
  oauthPage.waitForOAuthCompletion();
});

/**
 * Custom command for enhanced logging
 */
Cypress.Commands.add('logMessage', (message: string, level: LogLevel = 'info') => {
  logger.log(level, `[Cypress] ${message}`);
  
  // Also log to Cypress task for visibility in CI
  cy.task('log', `[${level.toUpperCase()}] ${message}`);
});

/**
 * Custom command to wait for element with retry logic
 */
Cypress.Commands.add('waitForElementWithRetry', (selector: string, options = {}) => {
  const defaultOptions = {
    timeout: 30000,
    retries: 3,
    retryDelay: 1000,
    ...options,
  };

  logger.debug('Waiting for element with retry logic', { selector, options: defaultOptions });

  const attemptToFind = (attempt: number): Cypress.Chainable<JQuery<HTMLElement>> => {
    return cy.get('body').then($body => {
      if ($body.find(selector).length > 0) {
        return cy.get(selector, { timeout: defaultOptions.timeout });
      } else if (attempt < defaultOptions.retries) {
        cy.wait(defaultOptions.retryDelay);
        return attemptToFind(attempt + 1);
      } else {
        throw new Error(`Element not found after ${defaultOptions.retries} retries: ${selector}`);
      }
    });
  };

  return attemptToFind(1);
});

/**
 * Custom command to handle cross-origin navigation
 */
Cypress.Commands.add('navigateCrossOrigin', (url: string, callback?: () => void) => {
  logger.info('Navigating cross-origin', { url });
  
  cy.origin(url, { args: { callback } }, ({ callback }) => {
    if (callback) {
      callback();
    }
  });
});

/**
 * Custom command to take screenshot with timestamp
 */
Cypress.Commands.add('takeTimestampedScreenshot', (name: string) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const screenshotName = `${name}-${timestamp}`;
  
  logger.debug('Taking timestamped screenshot', { name: screenshotName });
  cy.screenshot(screenshotName);
});

/**
 * Custom command to handle unexpected popups
 */
Cypress.Commands.add('handlePopups', () => {
  logger.debug('Handling unexpected popups');
  
  cy.get('body').then($body => {
    // Handle common popup patterns
    const popupSelectors = [
      '[data-testid="popup-close"]',
      '.modal-close',
      '.close-button',
      'button:contains("Close")',
      'button:contains("Dismiss")',
      '.popup-overlay',
    ];
    
    popupSelectors.forEach(selector => {
      if ($body.find(selector).length > 0) {
        cy.get(selector).first().click();
        logger.debug(`Closed popup with selector: ${selector}`);
      }
    });
  });
});

/**
 * Custom command to wait for network idle
 */
Cypress.Commands.add('waitForNetworkIdle', (timeout = 2000) => {
  logger.debug('Waiting for network idle', { timeout });
  
  let requestCount = 0;
  
  cy.intercept('**', (req) => {
    requestCount++;
    req.continue((res) => {
      requestCount--;
    });
  });
  
  // Wait for all requests to complete
  cy.waitUntil(() => requestCount === 0, {
    timeout,
    interval: 100,
  });
});

/**
 * Custom command to retry action on failure
 */
Cypress.Commands.add('retryAction', (action: () => void, maxRetries = 3) => {
  logger.debug('Executing action with retry logic', { maxRetries });
  
  const executeWithRetry = (attempt: number): void => {
    try {
      action();
    } catch (error) {
      if (attempt < maxRetries) {
        logger.warn(`Action failed, retrying (${attempt}/${maxRetries})`, { error });
        cy.wait(1000);
        executeWithRetry(attempt + 1);
      } else {
        logger.error('Action failed after all retries', { error, maxRetries });
        throw error;
      }
    }
  };
  
  executeWithRetry(1);
});

// Extend Cypress namespace for TypeScript support
declare global {
  namespace Cypress {
    interface Chainable {
      waitForElementWithRetry(
        selector: string, 
        options?: { timeout?: number; retries?: number; retryDelay?: number }
      ): Chainable<JQuery<HTMLElement>>;
      
      navigateCrossOrigin(url: string, callback?: () => void): Chainable<void>;
      
      takeTimestampedScreenshot(name: string): Chainable<void>;
      
      handlePopups(): Chainable<void>;
      
      waitForNetworkIdle(timeout?: number): Chainable<void>;
      
      retryAction(action: () => void, maxRetries?: number): Chainable<void>;
      
      injectSavedAuth(): Chainable<void>;
    }
  }
}

// Custom command to inject saved authentication data
Cypress.Commands.add('injectSavedAuth', () => {
  cy.log('Injecting saved authentication...');
  
  // First navigate to the target domain to avoid cross-origin issues
  cy.visit('https://demo.spikerz.com');
  cy.wait(2000);
  
  // Now set localStorage on the correct origin
  cy.window().then((win) => {
    try {
      // Set the profile data
      win.localStorage.setItem('profile', JSON.stringify({
        "id": "fbc5c6d3-9dd2-4159-8535-3d4bf8c60f2b",
        "idToken": "abcd",
        "isPaid": true,
        "username": "Ellesse",
        "name": "Ellesse",
        "email": "info@ellesse.com",
        "photoUrl": "https://static-assets.spikerz.com/demo/e1.jpg",
        "phoneNumber": "544588123",
        "phonePrefix": "972",
        "refreshToken": "abcd",
        "timestamp": 1831987475000,
        "creationTime": 1831987475000,
        "lastSignInTime": 1831987475000
      }));
      
      // Set other necessary localStorage items
      win.localStorage.setItem('demo_profile_id', 'fbc5c6d3-9dd2-4159-8535-3d4bf8c60f2b');
      win.localStorage.setItem('app-version', '2.2.366');
      
      cy.log('Authentication data injected successfully');
    } catch (error: any) {
      cy.log('localStorage access failed, trying alternative approach...');
      cy.log(`Error: ${error.message}`);
    }
  });
  
  // Set cookies for the domain
  cy.setCookie('demo_profile_id', 'fbc5c6d3-9dd2-4159-8535-3d4bf8c60f2b', {
    domain: 'demo.spikerz.com',
    path: '/',
    secure: true,
    sameSite: 'no_restriction'
  });
  
  // Set additional cookies that might be needed
  cy.setCookie('profile', JSON.stringify({
    "id": "fbc5c6d3-9dd2-4159-8535-3d4bf8c60f2b",
    "idToken": "abcd",
    "isPaid": true,
    "username": "Ellesse",
    "name": "Ellesse",
    "email": "info@ellesse.com"
  }), {
    domain: 'demo.spikerz.com',
    path: '/',
    secure: true,
    sameSite: 'no_restriction'
  });
  
  cy.log('Cookies set successfully');
});
