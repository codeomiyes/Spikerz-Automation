/**
 * Debug Test for Email Typing Issue
 * Tests email typing functionality in isolation
 */

describe('Debug Email Typing Issue', () => {
  it('should type email in input field', () => {
    console.log('Starting email typing debug test...');
    
    // Navigate to a simple page with input fields
    cy.visit('https://example.com');
    
    // Create a simple input field for testing
    cy.get('body').then(($body) => {
      $body.append('<input type="email" id="test-email" placeholder="Enter email">');
    });
    
    // Wait for the input to be available
    cy.get('#test-email').should('be.visible');
    
    // Try typing in the email field
    const testEmail = 'test@example.com';
    
    console.log('Attempting to type email:', testEmail);
    
    // Method 1: Direct typing
    cy.get('#test-email')
      .clear()
      .type(testEmail, { delay: 100 });
    
    // Verify the email was typed
    cy.get('#test-email').should('have.value', testEmail);
    console.log('Email typing successful using direct method');
    
    // Take screenshot
    cy.screenshot('debug-email-typing-success');
    
    // Method 2: Focus then type
    cy.get('#test-email')
      .clear()
      .focus()
      .type(testEmail, { delay: 100 });
    
    // Verify again
    cy.get('#test-email').should('have.value', testEmail);
    console.log('Email typing successful using focus method');
    
    // Method 3: DOM manipulation as fallback
    cy.get('#test-email').then(($input) => {
      const input = $input[0] as HTMLInputElement;
      input.value = testEmail;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      
      console.log('Email set using DOM manipulation');
    });
    
    // Final verification
    cy.get('#test-email').should('have.value', testEmail);
    console.log('Final email verification successful');
    
    console.log('Email typing debug test completed');
  });
  
  it('should handle special characters in email', () => {
    console.log('Testing email with special characters...');
    
    // Navigate to test page
    cy.visit('https://example.com');
    
    // Create test input
    cy.get('body').then(($body) => {
      $body.append('<input type="email" id="special-email" placeholder="Enter email">');
    });
    
    // Test email with special characters
    const specialEmail = 'test.user+tag@example-domain.co.uk';
    
    cy.get('#special-email')
      .clear()
      .type(specialEmail, { delay: 100 });
    
    cy.get('#special-email').should('have.value', specialEmail);
    console.log('Special character email typing successful');
    
    cy.screenshot('debug-special-email-typing');
  });
});
