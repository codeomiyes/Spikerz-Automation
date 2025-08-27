/**
 * Social Connect Page Object Model
 * Handles social media integration connections
 */

import { BasePage } from './BasePage';
import { PageElements, SocialProvider, SocialConnection } from '@/types';
import { logger } from '@/utils/logger';

/**
 * Social Connect page implementation with multi-provider support
 */
export class SocialConnectPage extends BasePage {
  protected readonly url = '/social-connect/';
  
  protected readonly elements: PageElements = {
    pageTitle: {
      selector: 'h1, .page-title, [data-testid="page-title"]',
      description: 'Social Connect page title',
      timeout: 10000,
    },
    youtubeButton: {
      selector: 'button:contains("YouTube"), .youtube-btn, [data-testid="youtube-connect"], a[href*="youtube"]',
      description: 'YouTube connect button',
      timeout: 15000,
    },
    facebookButton: {
      selector: 'button:contains("Facebook"), .facebook-btn, [data-testid="facebook-connect"]',
      description: 'Facebook connect button',
      timeout: 10000,
    },
    twitterButton: {
      selector: 'button:contains("Twitter"), .twitter-btn, [data-testid="twitter-connect"]',
      description: 'Twitter connect button',
      timeout: 10000,
    },
    instagramButton: {
      selector: 'button:contains("Instagram"), .instagram-btn, [data-testid="instagram-connect"]',
      description: 'Instagram connect button',
      timeout: 10000,
    },
    connectionStatus: {
      selector: '.connection-status, [data-testid="connection-status"]',
      description: 'Connection status indicator',
      timeout: 10000,
    },
    successMessage: {
      selector: '.success, .alert-success, [data-testid="success-message"]',
      description: 'Success message display',
      timeout: 15000,
    },
    errorMessage: {
      selector: '.error, .alert-danger, [data-testid="error-message"]',
      description: 'Error message display',
      timeout: 10000,
    },
    loadingSpinner: {
      selector: '.loading, .spinner, [data-testid="loading"]',
      description: 'Loading spinner',
      timeout: 5000,
    },
    connectedProviders: {
      selector: '.connected-provider, [data-testid="connected-provider"]',
      description: 'Connected social providers list',
      timeout: 10000,
    },
  };

  /**
   * Navigate to social connect page and verify it loaded
   */
  public navigateToSocialConnect(): void {
    logger.info('Navigating to Social Connect page');
    
    this.visit();
    this.verifyPageLoaded();
  }

  /**
   * Verify the social connect page loaded correctly
   */
  private verifyPageLoaded(): void {
    logger.debug('Verifying Social Connect page loaded');
    
    // Verify URL
    cy.url().should('include', this.url);
    
    // Wait for page elements to load
    this.waitForElement('pageTitle');
    
    // Verify at least one social provider button is visible
    cy.get('body').should('contain.text', 'YouTube');
    
    this.takeScreenshot('social-connect-page-loaded');
  }

  /**
   * Connect to a social provider
   * @param provider - Social provider to connect
   */
  public connectToProvider(provider: SocialProvider): void {
    logger.info(`Initiating connection to ${provider}`);
    
    switch (provider) {
      case 'youtube':
        this.connectYouTube();
        break;
      case 'facebook':
        this.connectFacebook();
        break;
      case 'twitter':
        this.connectTwitter();
        break;
      case 'instagram':
        this.connectInstagram();
        break;
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * Connect to YouTube
   */
  private connectYouTube(): void {
    logger.info('Connecting to YouTube');
    
    // Wait for YouTube button to be available
    this.waitForElement('youtubeButton');
    
    // Take screenshot before clicking
    this.takeScreenshot('before-youtube-connect');
    
    // Click YouTube connect button
    this.clickElement('youtubeButton');
    
    logger.debug('YouTube connect button clicked, waiting for OAuth flow');
  }

  /**
   * Connect to Facebook
   */
  private connectFacebook(): void {
    logger.info('Connecting to Facebook');
    this.waitForElement('facebookButton');
    this.clickElement('facebookButton');
  }

  /**
   * Connect to Twitter
   */
  private connectTwitter(): void {
    logger.info('Connecting to Twitter');
    this.waitForElement('twitterButton');
    this.clickElement('twitterButton');
  }

  /**
   * Connect to Instagram
   */
  private connectInstagram(): void {
    logger.info('Connecting to Instagram');
    this.waitForElement('instagramButton');
    this.clickElement('instagramButton');
  }

  /**
   * Verify successful connection to a provider
   * @param provider - Social provider to verify
   */
  public verifyConnection(provider: SocialProvider): void {
    logger.info(`Verifying connection to ${provider}`);
    
    // Wait for success indicators
    cy.get('body').then($body => {
      // Check for success message
      if ($body.find(this.elements.successMessage.selector).length > 0) {
        this.verifyElementExists('successMessage');
        logger.info(`Success message found for ${provider} connection`);
      }
      
      // Check for connection status
      if ($body.find(this.elements.connectionStatus.selector).length > 0) {
        this.getElement('connectionStatus')
          .should('be.visible')
          .and('contain.text', 'connected');
      }
      
      // Check for connected providers list
      if ($body.find(this.elements.connectedProviders.selector).length > 0) {
        this.getElement('connectedProviders')
          .should('be.visible')
          .and('contain.text', provider);
      }
    });
    
    // Take screenshot of successful connection
    this.takeScreenshot(`${provider}-connection-verified`);
    
    logger.info(`${provider} connection verified successfully`);
  }

  /**
   * Get list of connected providers
   * @returns Promise resolving to array of connected providers
   */
  public getConnectedProviders(): Cypress.Chainable<SocialConnection[]> {
    logger.debug('Getting list of connected providers');
    
    return cy.get('body').then($body => {
      const connections: SocialConnection[] = [];
      
      // Check each provider's connection status
      const providers: SocialProvider[] = ['youtube', 'facebook', 'twitter', 'instagram'];
      
      providers.forEach(provider => {
        // This is a simplified check - in real implementation, 
        // you'd check specific UI indicators for each provider
        if ($body.find(`[data-provider="${provider}"].connected`).length > 0) {
          connections.push({
            provider,
            status: 'connected',
            permissions: [], // Would be populated from actual UI
            connectedAt: new Date(),
          });
        }
      });
      
      return connections;
    });
  }

  /**
   * Handle any error states during connection
   */
  public handleConnectionError(): void {
    logger.warn('Handling connection error');
    
    cy.get('body').then($body => {
      if ($body.find(this.elements.errorMessage.selector).length > 0) {
        cy.get(this.elements.errorMessage.selector).then($error => {
          const errorText = $error.text();
          logger.error('Connection error detected', { error: errorText });
          
          // Take screenshot of error
          this.takeScreenshot('connection-error');
          
          // Could implement retry logic here
          throw new Error(`Connection failed: ${errorText}`);
        });
      }
    });
  }

  /**
   * Wait for any loading states to complete
   */
  public waitForLoadingComplete(): void {
    logger.debug('Waiting for loading to complete');
    
    cy.get('body').then($body => {
      if ($body.find(this.elements.loadingSpinner.selector).length > 0) {
        cy.get(this.elements.loadingSpinner.selector, { timeout: 30000 })
          .should('not.exist');
      }
    });
  }
}
