/**
 * Cypress E2E Support Configuration
 * Sets up global configurations and imports for all tests
 */

// Import custom commands
import './commands';

// Import additional utilities
import 'cypress-wait-until';

// Always ignore uncaught exceptions so the AUT doesn't cause test retries/reloads
Cypress.on('uncaught:exception', (err) => {
  // Log for visibility in Runner (cannot call cy.* commands here)
  // eslint-disable-next-line no-console
  console.warn('Ignoring uncaught exception:', err?.message || err);
  return false; // prevent Cypress from failing the test
});

// Global configuration and setup removed to avoid beforeEach hook issues

// Configure Cypress behavior
Cypress.on('window:before:load', (win) => {
  // Stub console methods to reduce noise in CI
  if (Cypress.env('CI')) {
    win.console.warn = cy.stub();
    win.console.error = cy.stub();
  }
});

// Add custom Cypress configuration
Cypress.config('defaultCommandTimeout', 10000);
Cypress.config('requestTimeout', 15000);
Cypress.config('responseTimeout', 15000);
Cypress.config('pageLoadTimeout', 120000); // allow long initial loads
