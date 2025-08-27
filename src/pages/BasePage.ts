/**
 * Base Page Object Model class
 * Provides common functionality for all page objects
 */

import { PageElements, PageElement } from '@/types';
import { logger } from '@/utils/logger';

/**
 * Abstract base class for all page objects
 * Implements common patterns and utilities
 */
export abstract class BasePage {
  protected abstract readonly elements: PageElements;
  protected abstract readonly url: string;

  /**
   * Navigate to the page
   * @param options - Navigation options
   */
  public visit(options?: { timeout?: number; failOnStatusCode?: boolean }): void {
    logger.info(`Navigating to ${this.constructor.name}`, { url: this.url });
    cy.visit(this.url, {
      timeout: options?.timeout,
      failOnStatusCode: options?.failOnStatusCode ?? false
    });
    this.waitForPageLoad();
  }

  /**
   * Wait for page to load completely
   */
  protected waitForPageLoad(): void {
    cy.url().should('include', this.url);
    logger.debug(`${this.constructor.name} loaded successfully`);
  }

  /**
   * Get element by key with enhanced error handling
   * @param elementKey - Key of the element in elements object
   * @returns Cypress chainable element
   */
  protected getElement(elementKey: string): Cypress.Chainable<JQuery<HTMLElement>> {
    const element = this.elements[elementKey];
    
    if (!element) {
      const error = `Element '${elementKey}' not found in ${this.constructor.name}`;
      logger.error(error);
      throw new Error(error);
    }

    logger.debug(`Getting element: ${element.description}`, { 
      selector: element.selector,
      timeout: element.timeout 
    });

    return cy.get(element.selector, { timeout: element.timeout });
  }

  /**
   * Click element with retry logic
   * @param elementKey - Key of the element to click
   * @param options - Click options
   */
  protected clickElement(
    elementKey: string, 
    options?: { force?: boolean; timeout?: number }
  ): void {
    const element = this.elements[elementKey];
    logger.info(`Clicking element: ${element.description}`);
    
    this.getElement(elementKey)
      .should('be.visible')
      .and('not.be.disabled')
      .click(options);
  }

  /**
   * Type text into element with validation
   * @param elementKey - Key of the element to type into
   * @param text - Text to type
   * @param options - Type options
   */
  protected typeIntoElement(
    elementKey: string, 
    text: string, 
    options?: { clear?: boolean; delay?: number }
  ): void {
    const element = this.elements[elementKey];
    logger.info(`Typing into element: ${element.description}`, { textLength: text.length });
    
    const elementChain = this.getElement(elementKey)
      .should('be.visible')
      .and('not.be.disabled');

    if (options?.clear !== false) {
      elementChain.clear();
    }

    elementChain.type(text, { delay: options?.delay });
  }

  /**
   * Wait for element to be visible
   * @param elementKey - Key of the element to wait for
   * @param timeout - Custom timeout
   */
  protected waitForElement(elementKey: string, timeout?: number): void {
    const element = this.elements[elementKey];
    logger.debug(`Waiting for element: ${element.description}`);
    
    this.getElement(elementKey)
      .should('be.visible', { timeout: timeout || element.timeout });
  }

  /**
   * Verify element contains text
   * @param elementKey - Key of the element to verify
   * @param expectedText - Expected text content
   */
  protected verifyElementText(elementKey: string, expectedText: string): void {
    const element = this.elements[elementKey];
    logger.info(`Verifying element text: ${element.description}`, { expectedText });
    
    this.getElement(elementKey)
      .should('be.visible')
      .and('contain.text', expectedText);
  }

  /**
   * Verify element exists
   * @param elementKey - Key of the element to verify
   */
  protected verifyElementExists(elementKey: string): void {
    const element = this.elements[elementKey];
    logger.info(`Verifying element exists: ${element.description}`);
    
    this.getElement(elementKey).should('exist');
  }

  /**
   * Take screenshot with descriptive name
   * @param screenshotName - Name for the screenshot
   */
  protected takeScreenshot(screenshotName?: string): void {
    const name = screenshotName || `${this.constructor.name}-${Date.now()}`;
    logger.info(`Taking screenshot: ${name}`);
    cy.screenshot(name);
  }

  /**
   * Handle unexpected popups or modals
   */
  protected handleUnexpectedPopups(): void {
    // Handle common popup patterns
    cy.get('body').then($body => {
      if ($body.find('[data-testid="popup-close"]').length > 0) {
        cy.get('[data-testid="popup-close"]').click();
      }
      if ($body.find('.modal-close, .close-button').length > 0) {
        cy.get('.modal-close, .close-button').first().click();
      }
    });
  }
}
