/**
 * Configuration management for Spikerz Automation
 * Demonstrates senior-level configuration patterns with type safety
 */

import { EnvironmentConfig, TimeoutConfig } from '@/types';

/**
 * Default timeout configuration
 */
const DEFAULT_TIMEOUTS: TimeoutConfig = {
  default: 10000,
  pageLoad: 30000,
  oauth: 45000,
  apiRequest: 15000,
} as const;

/**
 * Environment-specific configurations
 */
const ENVIRONMENTS: Record<string, EnvironmentConfig> = {
  demo: {
    baseUrl: 'https://demo.spikerz.com',
    socialConnectPath: '/social-connect/',
    username: 'me',
    password: 'SmipMe123456',
    timeout: DEFAULT_TIMEOUTS,
  },
  // Additional environments can be added here
  staging: {
    baseUrl: 'https://staging.spikerz.com',
    socialConnectPath: '/social-connect/',
    username: process.env.STAGING_USERNAME || 'me',
    password: process.env.STAGING_PASSWORD || 'SmipMe123456',
    timeout: DEFAULT_TIMEOUTS,
  },
} as const;

/**
 * Get configuration for specified environment
 * @param environment - Environment name (defaults to 'demo')
 * @returns Environment configuration
 */
export function getConfig(environment: string = 'demo'): EnvironmentConfig {
  const config = ENVIRONMENTS[environment];
  
  if (!config) {
    throw new Error(`Configuration not found for environment: ${environment}`);
  }
  
  return config;
}

/**
 * Validate required environment variables
 * @returns boolean indicating if all required variables are present
 */
export function validateEnvironment(): boolean {
  const requiredVars = ['NODE_ENV'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.warn(`Missing environment variables: ${missingVars.join(', ')}`);
    return false;
  }
  
  return true;
}

/**
 * Get current environment name
 * @returns Current environment name
 */
export function getCurrentEnvironment(): string {
  return process.env.NODE_ENV || 'demo';
}

/**
 * Check if running in CI environment
 * @returns boolean indicating if running in CI
 */
export function isCI(): boolean {
  return Boolean(process.env.CI || process.env.GITHUB_ACTIONS || process.env.JENKINS_URL);
}

/**
 * Get browser configuration for Cypress
 * @returns Browser configuration object
 */
export function getBrowserConfig(): Record<string, unknown> {
  return {
    chromeWebSecurity: false,
    modifyObstructiveCode: false,
    experimentalSessionAndOrigin: true,
    viewportWidth: 1280,
    viewportHeight: 720,
  };
}

/**
 * Get retry configuration based on environment
 * @returns Retry configuration
 */
export function getRetryConfig(): { runMode: number; openMode: number } {
  return isCI() 
    ? { runMode: 3, openMode: 0 }
    : { runMode: 2, openMode: 0 };
}
