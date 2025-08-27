# Spikerz Automation Assessment

This project demonstrates automated testing of the Spikerz platform's YouTube integration using Playwright, focusing on Google OAuth authentication flow.

## Project Overview

The project has been converted from Cypress to Playwright to achieve reliable YouTube integration with Google OAuth. It includes comprehensive test automation for the complete workflow from login to YouTube account connection.

## Test Scenario

The main test automates the complete YouTube integration flow:

1. **Authentication**: Login to Spikerz platform using HTTP Basic Auth
2. **Navigation**: Navigate to Social Connect page
3. **YouTube Selection**: Click YouTube icon and branding elements
4. **OAuth Flow**: Handle Google OAuth authentication (email, password, permissions)
5. **Verification**: Confirm successful YouTube account connection

## Project Structure

```
tests/
├── global-setup.ts          # Authentication setup
├── pages/                   # Page Object Models
│   ├── login-page.ts        # Spikerz login handling
│   ├── social-connect-page.ts # Social media integration
│   └── google-oauth-page.ts # Google OAuth handling
└── youtube-integration.spec.ts # Main integration test
```

## Key Features

- **Page Object Model**: Clean separation of test logic and page interactions
- **Robust Selectors**: Multiple fallback strategies for element identification
- **Error Handling**: Comprehensive error handling and recovery mechanisms
- **Screenshots**: Automatic screenshot capture for debugging
- **Cross-Origin Support**: Handles Google OAuth popups and redirects

## Configuration

### Playwright Configuration

The project uses a custom Playwright configuration (`playwright.config.ts`) with:

- HTTP Basic Auth credentials for Spikerz
- Custom storage state for authentication persistence
- Optimized launch options for OAuth flows
- Global setup for initial authentication

### Environment Variables

```bash
# Spikerz credentials
SPIKERZ_USERNAME=ellesse
SPIKERZ_PASSWORD=ellesse123

# Google OAuth credentials
GOOGLE_EMAIL=segzyboiy1@gmail.com
GOOGLE_PASSWORD=Adekunle1@
```

## Running Tests

### Prerequisites

1. Node.js 18+ installed
2. Playwright browsers installed
3. Valid Spikerz and Google credentials

### Installation

```bash
npm install
npx playwright install
```

### Test Execution

```bash
# Run all tests
npm run test

# Run tests in headed mode (visible browser)
npm run test:headed

# Run specific test file
npx playwright test tests/youtube-integration.spec.ts

# Run with debug mode
npx playwright test --debug
```

### Test Reports

After test execution, view detailed reports:

```bash
# Open HTML report
npx playwright show-report

# View test results directory
ls test-results/
```

## Authentication Strategy

The project uses a multi-layered authentication approach:

1. **HTTP Basic Auth**: Initial Spikerz access
2. **Session Persistence**: Maintains authentication state across tests
3. **OAuth Handling**: Manages Google authentication flow
4. **Popup Management**: Handles OAuth popups and redirects

## Debugging

### Screenshots

Tests automatically capture screenshots at key points:
- Before and after element interactions
- Error states and failures
- OAuth flow progression
- Final verification steps

### Logging

Comprehensive logging throughout the test execution:
- Step-by-step progress
- Element identification results
- OAuth flow status
- Error details and recovery attempts

### Common Issues

1. **Element Not Found**: Check selector strategies and page state
2. **OAuth Timeout**: Verify Google credentials and network connectivity
3. **Authentication Failures**: Check HTTP Basic Auth credentials
4. **Popup Issues**: Ensure popup handling is working correctly

## Technical Details

### Selector Strategies

The project uses multiple selector strategies for reliability:

```typescript
// Primary selector
'button[appanalytics][nz-button][nz-dropdown] img[src="assets/youtube-branding/yt_logo_rgb_light.png"]'

// Fallback selectors
'button:has(img[src*="youtube-branding/yt_logo_rgb_light.png"])'
'button:has-text("YouTube")'
'button:has-text("Connect Account")'
```

### OAuth Flow Handling

```typescript
// Popup detection
const popupPromise = context.waitForEvent('page', { timeout: 5000 });
const popup = await popupPromise;

// Cross-origin navigation
await page.waitForURL(url => 
  url.toString().includes('accounts.google.com'), 
  { timeout: 30000 }
);
```

### Error Recovery

```typescript
// Retry logic for flaky elements
await this.youtubeBranding.first().waitFor({ 
  state: 'visible', 
  timeout: 10000 
});

// Fallback element strategies
const parentButton = this.youtubeBranding.first()
  .locator('xpath=..')
  .locator('xpath=..')
  .locator('xpath=..');
```

## Performance Considerations

- **Timeout Management**: Optimized timeouts for different operations
- **Network Handling**: Efficient network idle detection
- **Resource Loading**: Smart wait strategies for page stability
- **Memory Management**: Proper cleanup and resource disposal

## Best Practices

1. **Page Object Model**: Maintains clean separation of concerns
2. **Robust Selectors**: Multiple fallback strategies for reliability
3. **Comprehensive Logging**: Detailed execution tracking
4. **Error Handling**: Graceful degradation and recovery
5. **Screenshot Capture**: Visual debugging support
6. **Cross-Platform Support**: Works across different environments

## Future Enhancements

- **Parallel Execution**: Support for concurrent test runs
- **CI/CD Integration**: Automated testing in deployment pipelines
- **Performance Testing**: Load and stress testing capabilities
- **Mobile Testing**: Responsive design validation
- **API Testing**: Backend service validation

## Troubleshooting

### Common Errors

1. **Test timeout exceeded**: Increase timeout values or optimize wait strategies
2. **Element not found**: Verify selectors and page state
3. **Authentication failed**: Check credentials and network access
4. **OAuth flow issues**: Verify Google account settings and permissions

### Debug Commands

```bash
# Run with verbose logging
DEBUG=pw:api npx playwright test

# Run specific test with debug mode
npx playwright test --debug tests/youtube-integration.spec.ts

# Generate trace file
npx playwright test --trace on
```

## Contributing

When contributing to this project:

1. Follow the existing code structure and patterns
2. Add comprehensive logging for new functionality
3. Include appropriate error handling
4. Update documentation for new features
5. Ensure all tests pass before submitting changes

## License

This project is part of the Spikerz Automation Assessment and is intended for evaluation purposes only.
