/**
 * Basic Login Test for Spikerz Platform
 */

describe('Login Test', () => {
  it('should login successfully', () => {
    console.log('Starting login test...');
    
    // Navigate to login page
    cy.visit('/login');
    
    // Fill login form
    cy.get('input[name="username"]').type('ellesse');
    cy.get('input[name="password"]').type('ellesse123');
    
    // Submit form
    cy.get('button[type="submit"]').click();
    
    // Verify successful login
    cy.url().should('include', '/overview');
    console.log('Login test completed successfully');
  });
});
