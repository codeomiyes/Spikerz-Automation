/**
 * Debug Test for Google Email Typing Issue
 * Isolates the email typing problem in Google OAuth
 */

describe('Debug Google Email Typing', () => {
  it('should type email in Google OAuth form', () => {
    console.log('Starting Google email typing debug test...');
    
    // Navigate directly to Google OAuth page
    cy.visit('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fwww.youtube.com%2F&service=youtube&uilel=3&flowName=GlifWebSignIn&flowEntry=ServiceLogin');
    
    console.log('Navigated to Google OAuth page');
    cy.wait(5000);
    
    // Take screenshot of initial state
    cy.screenshot('debug-google-email-initial');
    
    // Check if email field is visible
    cy.get('body').then(($body) => {
      const hasEmailField = $body.find('input#identifierId, input[type="email"]').length > 0;
      
      if (hasEmailField) {
        console.log('Email input field found, proceeding with email entry...');
        
        // Try to type the email address
        cy.get('input#identifierId, input[type="email"]', { timeout: 10000 })
          .should('be.visible')
          .then(($input) => {
            console.log('Email field is visible, attempting to type email...');
            
            // Clear the field first
            cy.wrap($input).clear();
            console.log('Field cleared');
            
            // Try typing with different approaches
            try {
              // Approach 1: Direct type
              cy.wrap($input).type('segzyboiy1@gmail.com', { delay: 100 });
              console.log('Email typed using direct approach');
            } catch (error) {
              console.log('Direct typing failed, trying alternative approach...');
              
              // Approach 2: Focus then type
              cy.wrap($input).focus().type('segzyboiy1@gmail.com', { delay: 100 });
              console.log('Email typed using focus approach');
            }
            
            // Take screenshot after typing
            cy.screenshot('debug-google-email-after-typing');
            
            // Verify the email was typed
            cy.wrap($input).should('have.value', 'segzyboiy1@gmail.com');
            console.log('Email verification successful');
            
          });
        
        // Try clicking Next button
        cy.get('span[jsname="V67aGc"].VfPpkd-vQzf8d, button:contains("Next"), button[type="submit"]', { timeout: 10000 })
          .first()
          .should('be.visible')
          .click();
        
        console.log('Next button clicked');
        cy.screenshot('debug-google-email-next-clicked');
        
      } else {
        console.log('Email input field not found, checking page state...');
        cy.screenshot('debug-google-email-no-email-field');
        
        // Log the current page content for debugging
        cy.get('body').then(($body) => {
          const bodyText = $body.text();
          console.log(`Current page content: ${bodyText.substring(0, 500)}...`);
        });
      }
    });
    
    console.log('Debug test completed');
  });
});
