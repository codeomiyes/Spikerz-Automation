/**
 * OAuth Page Object Model
 * Handles OAuth authentication flows for social providers
 */

import { BasePage } from './BasePage';
import { PageElements, SocialProvider } from '@/types';
import { logger } from '@/utils/logger';

/**
 * OAuth page implementation with cross-origin support
 */
export class OAuthPage extends BasePage {
  protected readonly url = ''; // OAuth URLs are dynamic
  
  protected readonly elements: PageElements = {
    // Google OAuth elements
    googleEmailField: {
      selector: 'input[type="email"], #identifierId, [data-testid="email-input"]',
      description: 'Google email input field',
      timeout: 15000,
    },
    googlePasswordField: {
      selector: 'input[type="password"], [data-testid="password-input"]',
      description: 'Google password input field',
      timeout: 15000,
    },
    googleNextButton: {
      selector: '#identifierNext, [data-testid="next-button"], button:contains("Next")',
      description: 'Google Next button',
      timeout: 10000,
    },
    googlePasswordNextButton: {
      selector: '#passwordNext, [data-testid="password-next"], button:contains("Next")',
      description: 'Google password Next button',
      timeout: 10000,
    },
    googleSignInButton: {
      selector: 'button:contains("Sign in"), [data-testid="sign-in-button"]',
      description: 'Google Sign In button',
      timeout: 10000,
    },
    continueButton: {
      selector: 'button:contains("Continue"), [data-testid="continue-button"], .continue-btn',
      description: 'Continue button after OAuth',
      timeout: 15000,
    },
    allowButton: {
      selector: 'button:contains("Allow"), button:contains("Accept"), [data-testid="allow-button"]',
      description: 'Allow permissions button',
      timeout: 15000,
    },
    permissionCheckboxes: {
      selector: 'input[type="checkbox"], [data-testid="permission-checkbox"]',
      description: 'Permission checkboxes',
      timeout: 10000,
    },
    selectAllPermissions: {
      selector: 'button:contains("Select all"), [data-testid="select-all"]',
      description: 'Select all permissions button',
      timeout: 10000,
    },
    oauthError: {
      selector: '.error, [data-testid="oauth-error"], .alert-danger',
      description: 'OAuth error message',
      timeout: 5000,
    },
    loadingIndicator: {
      selector: '.loading, .spinner, [data-testid="loading"]',
      description: 'OAuth loading indicator',
      timeout: 5000,
    },
  };

  /**
   * Handle OAuth flow for specified provider
   * @param provider - Social provider for OAuth
   */
  public handleOAuthFlow(provider: SocialProvider): void {
    logger.info(`Starting OAuth flow for ${provider}`);
    
    switch (provider) {
      case 'youtube':
        this.handleGoogleOAuth();
        break;
      default:
        throw new Error(`OAuth flow not implemented for provider: ${provider}`);
    }
  }

  /**
   * Handle Google OAuth flow (used for YouTube)
   */
  private handleGoogleOAuth(): void {
    logger.info('Handling Google OAuth flow');
    
    // Use cy.origin for cross-origin OAuth handling
    cy.origin('https://accounts.google.com', { args: { elements: this.elements } }, ({ elements }) => {
      // Wait for Google OAuth page to load
      cy.url({ timeout: 30000 }).should('include', 'accounts.google.com');
      
      // Take screenshot of OAuth page
      cy.screenshot('google-oauth-page');
      
      // Handle email input if present
      cy.get('body').then($body => {
        if ($body.find(elements.googleEmailField.selector).length > 0) {
          // Enter email - in real scenario, this would come from environment variables
          // For demo purposes, using a placeholder
          cy.get(elements.googleEmailField.selector)
            .should('be.visible')
            .type('your-test-email@gmail.com', { delay: 100 });
          
          // Click Next button
          cy.get(elements.googleNextButton.selector)
            .should('be.visible')
            .click();
        }
      });
      
      // Handle password input if present
      cy.get('body').then($body => {
        if ($body.find(elements.googlePasswordField.selector).length > 0) {
          // Enter password - in real scenario, this would come from secure storage
          cy.get(elements.googlePasswordField.selector)
            .should('be.visible')
            .type('your-test-password', { delay: 100 });
          
          // Click Next/Sign In button
          cy.get(elements.googlePasswordNextButton.selector)
            .should('be.visible')
            .click();
        }
      });
      
      // Wait for authentication to complete
      cy.url({ timeout: 45000 }).should('not.include', 'accounts.google.com/signin');
    });
    
    // Handle permissions page (might be on different origin)
    this.handlePermissions();
  }

  /**
   * Handle permissions selection
   */
  private handlePermissions(): void {
    logger.info('Handling OAuth permissions');
    
    // Wait for permissions page or redirect back to Spikerz
    cy.url({ timeout: 30000 }).then(url => {
      if (url.includes('oauth') || url.includes('consent') || url.includes('permissions')) {
        logger.debug('Permissions page detected');
        
        // Take screenshot of permissions page
        this.takeScreenshot('oauth-permissions-page');
        
        // Select all permissions if option is available
        cy.get('body').then($body => {
          if ($body.find(this.elements.selectAllPermissions.selector).length > 0) {
            this.clickElement('selectAllPermissions');
          } else {
            // Select individual permission checkboxes
            this.selectAllPermissionCheckboxes();
          }
        });
        
        // Click Continue/Allow button
        this.clickContinueButton();
      } else {
        logger.debug('No permissions page detected, OAuth flow may be complete');
      }
    });
  }

  /**
   * Select all permission checkboxes
   */
  private selectAllPermissionCheckboxes(): void {
    logger.debug('Selecting all permission checkboxes');
    
    cy.get(this.elements.permissionCheckboxes.selector).then($checkboxes => {
      if ($checkboxes.length > 0) {
        // Check all unchecked checkboxes
        cy.wrap($checkboxes).each($checkbox => {
          if (!$checkbox.prop('checked')) {
            cy.wrap($checkbox).check({ force: true });
          }
        });
        
        logger.info(`Selected ${$checkboxes.length} permissions`);
      }
    });
  }

  /**
   * Click the Continue button
   */
  private clickContinueButton(): void {
    logger.debug('Clicking Continue button');
    
    // Look for various Continue button patterns
    const continueSelectors = [
      'button:contains("Continue")',
      'button:contains("Allow")',
      'button:contains("Accept")',
      '[data-testid="continue-button"]',
      '[data-testid="allow-button"]',
      '.continue-btn',
      '.allow-btn',
    ];
    
    cy.get('body').then($body => {
      for (const selector of continueSelectors) {
        if ($body.find(selector).length > 0) {
          cy.get(selector).first().click();
          logger.debug(`Clicked continue button with selector: ${selector}`);
          break;
        }
      }
    });
  }

  /**
   * Wait for OAuth completion and return to Spikerz
   */
  public waitForOAuthCompletion(): void {
    logger.info('Waiting for OAuth completion');
    
    // Wait for redirect back to Spikerz domain
    cy.url({ timeout: 60000 }).should('include', 'spikerz.com');
    
    // Wait for any loading states to complete
    cy.get('body').then($body => {
      if ($body.find(this.elements.loadingIndicator.selector).length > 0) {
        cy.get(this.elements.loadingIndicator.selector, { timeout: 30000 })
          .should('not.exist');
      }
    });
    
    // Check for OAuth errors
    this.checkForOAuthErrors();
    
    // Take screenshot of completed OAuth
    this.takeScreenshot('oauth-completed');
    
    logger.info('OAuth flow completed successfully');
  }

  /**
   * Check for OAuth errors
   */
  private checkForOAuthErrors(): void {
    cy.get('body').then($body => {
      if ($body.find(this.elements.oauthError.selector).length > 0) {
        cy.get(this.elements.oauthError.selector).then($error => {
          const errorText = $error.text();
          logger.error('OAuth error detected', { error: errorText });
          
          this.takeScreenshot('oauth-error');
          throw new Error(`OAuth failed: ${errorText}`);
        });
      }
    });
  }

  /**
   * Handle OAuth cancellation
   */
  public handleOAuthCancellation(): void {
    logger.warn('Handling OAuth cancellation');
    
    // Look for cancel/deny buttons
    const cancelSelectors = [
      'button:contains("Cancel")',
      'button:contains("Deny")',
      'button:contains("No")',
      '[data-testid="cancel-button"]',
    ];
    
    cy.get('body').then($body => {
      for (const selector of cancelSelectors) {
        if ($body.find(selector).length > 0) {
          cy.get(selector).first().click();
          break;
        }
      }
    });
  }
}
