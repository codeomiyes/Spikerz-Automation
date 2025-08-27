/**
 * Unit tests for logger utility
 */

import { Logger } from '../logger';

// Don't mock logger for its own tests
jest.unmock('../logger');

describe('Logger', () => {
  let logger: Logger;
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    logger = Logger.getInstance();
    logger.clearLogs();
    
    // Spy on console methods
    consoleSpy = jest.spyOn(console, 'info').mockImplementation();
    jest.spyOn(console, 'debug').mockImplementation();
    jest.spyOn(console, 'warn').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    consoleSpy.mockRestore();
    jest.restoreAllMocks();
  });

  describe('getInstance', () => {
    it('should return singleton instance', () => {
      const logger1 = Logger.getInstance();
      const logger2 = Logger.getInstance();
      
      expect(logger1).toBe(logger2);
    });
  });

  describe('logging methods', () => {
    it('should log debug messages', () => {
      const message = 'Debug message';
      const context = { key: 'value' };
      
      logger.debug(message, context);
      
      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('debug');
      expect(logs[0].message).toBe(message);
      expect(logs[0].context).toEqual(context);
    });

    it('should log info messages', () => {
      const message = 'Info message';
      
      logger.info(message);
      
      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('info');
      expect(logs[0].message).toBe(message);
    });

    it('should log warning messages', () => {
      const message = 'Warning message';
      
      logger.warn(message);
      
      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('warn');
      expect(logs[0].message).toBe(message);
    });

    it('should log error messages', () => {
      const message = 'Error message';
      
      logger.error(message);
      
      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('error');
      expect(logs[0].message).toBe(message);
    });
  });

  describe('log management', () => {
    it('should store logs with timestamps', () => {
      const beforeTime = new Date();
      logger.info('Test message');
      const afterTime = new Date();
      
      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].timestamp.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(logs[0].timestamp.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    });

    it('should filter logs by level', () => {
      logger.debug('Debug message');
      logger.info('Info message');
      logger.warn('Warning message');
      logger.error('Error message');
      
      const debugLogs = logger.getLogsByLevel('debug');
      const infoLogs = logger.getLogsByLevel('info');
      const warnLogs = logger.getLogsByLevel('warn');
      const errorLogs = logger.getLogsByLevel('error');
      
      expect(debugLogs).toHaveLength(1);
      expect(infoLogs).toHaveLength(1);
      expect(warnLogs).toHaveLength(1);
      expect(errorLogs).toHaveLength(1);
      
      expect(debugLogs[0].message).toBe('Debug message');
      expect(infoLogs[0].message).toBe('Info message');
      expect(warnLogs[0].message).toBe('Warning message');
      expect(errorLogs[0].message).toBe('Error message');
    });

    it('should clear all logs', () => {
      logger.info('Message 1');
      logger.info('Message 2');
      
      expect(logger.getLogs()).toHaveLength(2);
      
      logger.clearLogs();
      
      expect(logger.getLogs()).toHaveLength(0);
    });
  });

  describe('console output', () => {
    it('should output to console with proper formatting', () => {
      const message = 'Test message';
      const context = { test: true };
      
      logger.info(message, context);
      
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining('INFO')
      );
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining(JSON.stringify(context))
      );
    });

    it('should use appropriate console methods for different levels', () => {
      logger.debug('Debug');
      logger.info('Info');
      logger.warn('Warning');
      logger.error('Error');
      
      expect(console.debug).toHaveBeenCalled();
      expect(console.info).toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalled();
      expect(console.error).toHaveBeenCalled();
    });
  });
});
