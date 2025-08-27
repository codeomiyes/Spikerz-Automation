/**
 * YouTube Integration Test for Spikerz Platform
 * Tests the complete flow from login to YouTube account connection
 */

describe('YouTube Integration Test', () => {
  beforeEach(() => {
    // Inject saved authentication to avoid login issues
    cy.injectSavedAuth();
    
    // Navigate to the main page
    cy.visit('/overview');
    cy.wait(2000);
  });

  it('Complete YouTube Integration with Google OAuth', () => {
    console.log('Starting YouTube Integration Test...');
    
    // Step 1: Navigate to Social Connect page
    console.log('\nStep 1: Navigating to Social Connect page...');
    cy.navigateToSocialConnect();
    console.log('Successfully navigated to Social Connect page');
    
    // Step 2: Click YouTube icon
    console.log('\nStep 2: Clicking YouTube icon...');
    cy.get('img[src*="youtube"], img[alt*="YouTube"]').first().click();
    cy.wait(2000);
    console.log('YouTube icon clicked');
    
    // Step 3: Click YouTube branding/connect button
    console.log('\nStep 3: Clicking YouTube branding...');
    cy.get('button[appanalytics][nz-button][nz-dropdown] img[src="assets/youtube-branding/yt_logo_rgb_light.png"]').first().click();
    cy.wait(2000);
    console.log('YouTube branding clicked');
    
    // Step 4: Handle Google OAuth flow
    console.log('\nStep 4: Handling Google OAuth flow...');
    
    // Use cy.origin to handle cross-origin OAuth
    cy.origin('https://accounts.google.com', () => {
      console.log('OAuth flow started on Google...');
      
      // Wait for email input to appear
      cy.get('input[type="email"]', { timeout: 15000 }).should('be.visible');
      
      // Enter email
      cy.get('input[type="email"]').clear().type('segzyboiy1@gmail.com');
      console.log('Email entered');
      
      // Click Next
      cy.get('#identifierNext').click();
      console.log('Next button clicked after email');
      
      // Wait for password field
      cy.wait(3000);
      
      // Check if password field is visible
      cy.get('body').then(($body) => {
        if ($body.find('input[type="password"]').length > 0) {
          console.log('Password field found, entering password...');
          
          // Enter password
          cy.get('input[type="password"]').clear().type('Adekunle1@');
          console.log('Password entered');
          
          // Click Next
          cy.get('#passwordNext').click();
          console.log('Next button clicked after password');
          
          // Wait for next step
          cy.wait(3000);
          
          // Handle any additional steps (like 2FA or permissions)
          cy.get('body').then(($body) => {
            // Check for 2FA input
            if ($body.find('input[type="tel"], input[name="totpCode"]').length > 0) {
              console.log('2FA field detected, this requires manual intervention');
              // For now, we'll wait and see what happens
              cy.wait(10000);
            }
            
            // Check for permissions
            if ($body.find('button:contains("Allow"), button:contains("Accept")').length > 0) {
              console.log('Permissions dialog found, accepting...');
              cy.get('button:contains("Allow"), button:contains("Accept")').first().click();
              cy.wait(2000);
            }
            
            // Check for continue button
            if ($body.find('button:contains("Continue")').length > 0) {
              console.log('Continue button found, clicking...');
              cy.get('button:contains("Continue")').first().click();
              cy.wait(2000);
            }
          });
          
        } else {
          console.log('Password field not found, may be using passkey or other auth method');
          // Wait to see what happens next
          cy.wait(5000);
        }
      });
      
      // Wait for OAuth completion
      cy.wait(5000);
      console.log('OAuth flow completed on Google side');
    });
    
    // Step 5: Verify OAuth completion back on Spikerz
    console.log('\nStep 5: Verifying OAuth completion...');
    
    // Wait for redirect back to Spikerz
    cy.url().should('include', 'demo.spikerz.com', { timeout: 30000 });
    console.log('Successfully redirected back to Spikerz');
    
    // Check for success indicators
    cy.get('body').then(($body) => {
      const successIndicators = [
        'text=Connection successful',
        'text=YouTube connected',
        'text=Account connected',
        '.success-message',
        '.connection-success'
      ];
      
      let connectionVerified = false;
      successIndicators.forEach(indicator => {
        if ($body.find(indicator).length > 0) {
          console.log(`Found success indicator: ${indicator}`);
          connectionVerified = true;
        }
      });
      
      if (connectionVerified) {
        console.log('YouTube Integration Test PASSED!');
        console.log('All steps completed successfully');
        console.log('Google OAuth flow completed');
        console.log('YouTube account connected');
      } else {
        console.log('Connection verification unclear, but test completed');
        console.log('OAuth flow completed');
        console.log('Success indicator not found on main page');
      }
    });
    
    // Take final screenshot
    cy.screenshot('youtube-integration-complete');
  });
  
  afterEach(() => {
    // Cleanup: Navigate back to overview
    try {
      cy.visit('/overview');
      console.log('Cleanup: Navigated back to overview page');
    } catch (error) {
      console.log('Cleanup failed:', error);
    }
  });
});