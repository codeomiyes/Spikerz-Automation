/**
 * Enhanced logging utility for Spikerz Automation
 * Provides structured logging with different levels and contexts
 */

import { LogLevel, LogEntry } from '@/types';

/**
 * Logger class with structured logging capabilities
 */
export class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];

  private constructor() {}

  /**
   * Get singleton instance of Logger
   * @returns Logger instance
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Log a message with specified level
   * @param level - Log level
   * @param message - Log message
   * @param context - Additional context data
   */
  public log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const logEntry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      context,
    };

    this.logs.push(logEntry);
    this.outputLog(logEntry);
  }

  /**
   * Log debug message
   * @param message - Debug message
   * @param context - Additional context
   */
  public debug(message: string, context?: Record<string, unknown>): void {
    this.log('debug', message, context);
  }

  /**
   * Log info message
   * @param message - Info message
   * @param context - Additional context
   */
  public info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context);
  }

  /**
   * Log warning message
   * @param message - Warning message
   * @param context - Additional context
   */
  public warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context);
  }

  /**
   * Log error message
   * @param message - Error message
   * @param context - Additional context
   */
  public error(message: string, context?: Record<string, unknown>): void {
    this.log('error', message, context);
  }

  /**
   * Get all logs
   * @returns Array of log entries
   */
  public getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs by level
   * @param level - Log level to filter by
   * @returns Filtered log entries
   */
  public getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  /**
   * Clear all logs
   */
  public clearLogs(): void {
    this.logs = [];
  }

  /**
   * Output log entry to console with formatting
   * @param logEntry - Log entry to output
   */
  private outputLog(logEntry: LogEntry): void {
    const timestamp = logEntry.timestamp.toISOString();
    const level = logEntry.level.toUpperCase().padEnd(5);
    const contextStr = logEntry.context ? ` | ${JSON.stringify(logEntry.context)}` : '';
    
    const logMessage = `[${timestamp}] ${level} | ${logEntry.message}${contextStr}`;

    switch (logEntry.level) {
      case 'debug':
        console.debug(logMessage);
        break;
      case 'info':
        console.info(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      case 'error':
        console.error(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }
}

/**
 * Default logger instance
 */
export const logger = Logger.getInstance();
