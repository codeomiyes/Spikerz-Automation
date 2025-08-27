/**
 * Jest test setup configuration
 * Global test utilities and mocks
 */

import { logger } from './utils/logger';

// Mock logger for tests to avoid console noise
jest.mock('./utils/logger', () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    log: jest.fn(),
    getLogs: jest.fn(() => []),
    getLogsByLevel: jest.fn(() => []),
    clearLogs: jest.fn(),
  },
  Logger: {
    getInstance: jest.fn(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      log: jest.fn(),
      getLogs: jest.fn(() => []),
      getLogsByLevel: jest.fn(() => []),
      clearLogs: jest.fn(),
    })),
  },
}));

// Global test timeout
jest.setTimeout(30000);

// Setup global test environment
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
  
  // Reset environment variables
  process.env.NODE_ENV = 'test';
  process.env.PORT = '3001';
});

afterEach(() => {
  // Cleanup after each test
  jest.restoreAllMocks();
});

// Global error handler for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Export test utilities
export const testUtils = {
  /**
   * Create mock automation request
   */
  createMockAutomationRequest: () => ({
    testSuite: 'youtube-integration',
    environment: 'demo',
    options: {
      headless: true,
      video: false,
      screenshots: true,
    },
  }),

  /**
   * Create mock test result
   */
  createMockTestResult: () => ({
    testName: 'YouTube Integration Test',
    status: 'passed' as const,
    duration: 5000,
    screenshots: [],
    logs: [],
  }),

  /**
   * Wait for async operations
   */
  waitFor: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  /**
   * Mock Cypress process
   */
  createMockCypressProcess: () => ({
    stdout: {
      on: jest.fn(),
    },
    stderr: {
      on: jest.fn(),
    },
    on: jest.fn(),
    kill: jest.fn(),
    killed: false,
  }),
};
