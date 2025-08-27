/**
 * Core type definitions for Spikerz Automation Assessment
 * Demonstrates senior-level TypeScript practices with strict typing
 */

// Environment configuration types
export interface EnvironmentConfig {
  readonly baseUrl: string;
  readonly socialConnectPath: string;
  readonly username: string;
  readonly password: string;
  readonly timeout: TimeoutConfig;
}

export interface TimeoutConfig {
  readonly default: number;
  readonly pageLoad: number;
  readonly oauth: number;
  readonly apiRequest: number;
}

// Authentication types
export interface LoginCredentials {
  readonly username: string;
  readonly password: string;
}

export interface OAuthState {
  readonly provider: SocialProvider;
  readonly isConnected: boolean;
  readonly connectionTimestamp?: Date;
  readonly error?: string;
}

// Social provider types
export type SocialProvider = 'youtube' | 'facebook' | 'twitter' | 'instagram';

export interface SocialConnection {
  readonly provider: SocialProvider;
  readonly status: ConnectionStatus;
  readonly permissions: Permission[];
  readonly connectedAt?: Date;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'pending' | 'error';

export interface Permission {
  readonly name: string;
  readonly granted: boolean;
  readonly required: boolean;
}

// Page Object Model types
export interface PageElement {
  readonly selector: string;
  readonly description: string;
  readonly timeout?: number;
}

export interface PageElements {
  readonly [key: string]: PageElement;
}

// Test execution types
export interface TestResult {
  readonly testName: string;
  readonly status: TestStatus;
  readonly duration: number;
  readonly error?: TestError;
  readonly screenshots: string[];
  readonly logs: LogEntry[];
}

export type TestStatus = 'passed' | 'failed' | 'skipped' | 'pending';

export interface TestError {
  readonly message: string;
  readonly stack?: string;
  readonly screenshot?: string;
}

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// API types for Docker containerization
export interface AutomationRequest {
  readonly testSuite?: string;
  readonly environment?: string;
  readonly options?: AutomationOptions;
}

export interface AutomationOptions {
  readonly headless?: boolean;
  readonly video?: boolean;
  readonly screenshots?: boolean;
  readonly retries?: number;
}

export interface AutomationResponse {
  success: boolean;
  executionId: string;
  startTime: Date;
  endTime?: Date;
  results?: TestResult[];
  error?: string;
}

export interface HealthCheckResponse {
  readonly status: 'healthy' | 'unhealthy';
  readonly timestamp: Date;
  readonly version: string;
  readonly dependencies: DependencyStatus[];
}

export interface DependencyStatus {
  readonly name: string;
  readonly status: 'up' | 'down';
  readonly responseTime?: number;
}

// Cypress custom command types
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to login to Spikerz platform
       * @param credentials - Login credentials
       * @example cy.loginToSpikerz({ username: 'me', password: 'SmipMe123456' })
       */
      loginToSpikerz(credentials?: LoginCredentials): Chainable<void>;

      /**
       * Custom command to navigate to social connect page
       * @example cy.navigateToSocialConnect()
       */
      navigateToSocialConnect(): Chainable<void>;

      /**
       * Custom command to connect YouTube account
       * @param options - Connection options
       * @example cy.connectYouTube({ selectAllPermissions: true })
       */
      connectYouTube(options?: { selectAllPermissions?: boolean }): Chainable<void>;

      /**
       * Custom command to verify social connection
       * @param provider - Social provider to verify
       * @example cy.verifySocialConnection('youtube')
       */
      verifySocialConnection(provider: SocialProvider): Chainable<void>;

      /**
       * Custom command to handle OAuth flow
       * @param provider - OAuth provider
       * @example cy.handleOAuthFlow('youtube')
       */
      handleOAuthFlow(provider: SocialProvider): Chainable<void>;

      /**
       * Custom command for enhanced logging
       * @param message - Log message
       * @param level - Log level
       * @example cy.logMessage('Starting YouTube connection', 'info')
       */
      logMessage(message: string, level?: LogLevel): Chainable<void>;
    }
  }
}

// Export utility types
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
