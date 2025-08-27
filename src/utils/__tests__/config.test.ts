/**
 * Unit tests for configuration utilities
 */

import { getConfig, validateEnvironment, getCurrentEnvironment, isCI } from '../config';

describe('Configuration Utils', () => {
  beforeEach(() => {
    // Reset environment variables
    delete process.env.NODE_ENV;
    delete process.env.CI;
    delete process.env.GITHUB_ACTIONS;
    delete process.env.JENKINS_URL;
  });

  describe('getConfig', () => {
    it('should return demo configuration by default', () => {
      const config = getConfig();
      
      expect(config.baseUrl).toBe('https://demo.spikerz.com');
      expect(config.socialConnectPath).toBe('/social-connect/');
      expect(config.username).toBe('me');
      expect(config.password).toBe('SmipMe123456');
    });

    it('should return demo configuration when explicitly requested', () => {
      const config = getConfig('demo');
      
      expect(config.baseUrl).toBe('https://demo.spikerz.com');
      expect(config.username).toBe('me');
    });

    it('should return staging configuration when requested', () => {
      const config = getConfig('staging');
      
      expect(config.baseUrl).toBe('https://staging.spikerz.com');
      expect(config.socialConnectPath).toBe('/social-connect/');
    });

    it('should throw error for unknown environment', () => {
      expect(() => getConfig('unknown')).toThrow('Configuration not found for environment: unknown');
    });

    it('should have timeout configuration', () => {
      const config = getConfig();
      
      expect(config.timeout).toBeDefined();
      expect(config.timeout.default).toBe(10000);
      expect(config.timeout.pageLoad).toBe(30000);
      expect(config.timeout.oauth).toBe(45000);
      expect(config.timeout.apiRequest).toBe(15000);
    });
  });

  describe('validateEnvironment', () => {
    it('should return true when NODE_ENV is set', () => {
      process.env.NODE_ENV = 'test';
      
      expect(validateEnvironment()).toBe(true);
    });

    it('should return false when required variables are missing', () => {
      // Don't set NODE_ENV
      
      expect(validateEnvironment()).toBe(false);
    });
  });

  describe('getCurrentEnvironment', () => {
    it('should return NODE_ENV when set', () => {
      process.env.NODE_ENV = 'production';
      
      expect(getCurrentEnvironment()).toBe('production');
    });

    it('should return demo as default when NODE_ENV is not set', () => {
      expect(getCurrentEnvironment()).toBe('demo');
    });
  });

  describe('isCI', () => {
    it('should return true when CI environment variable is set', () => {
      process.env.CI = 'true';
      
      expect(isCI()).toBe(true);
    });

    it('should return true when GITHUB_ACTIONS is set', () => {
      process.env.GITHUB_ACTIONS = 'true';
      
      expect(isCI()).toBe(true);
    });

    it('should return true when JENKINS_URL is set', () => {
      process.env.JENKINS_URL = 'http://jenkins.example.com';
      
      expect(isCI()).toBe(true);
    });

    it('should return false when no CI variables are set', () => {
      expect(isCI()).toBe(false);
    });
  });
});
