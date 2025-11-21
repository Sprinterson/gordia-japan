/**
 * Logger Utilities Tests
 *
 * Tests for environment-aware logging utility.
 */

import { logger } from '../logger';

// Mock console methods
const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
const mockConsoleInfo = jest.spyOn(console, 'info').mockImplementation(() => {});
const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

describe('Logger', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('debug', () => {
    it('logs debug messages with context', () => {
      logger.debug('TestContext', 'Debug message');

      expect(mockConsoleLog).toHaveBeenCalledTimes(1);
      const logCall = mockConsoleLog.mock.calls[0][0];
      expect(logCall).toContain('[DEBUG]');
      expect(logCall).toContain('[TestContext]');
      expect(logCall).toContain('Debug message');
    });

    it('logs debug messages with data', () => {
      const testData = { key: 'value', count: 10 };
      logger.debug('TestContext', 'Debug with data', testData);

      expect(mockConsoleLog).toHaveBeenCalledTimes(1);
      expect(mockConsoleLog.mock.calls[0][1]).toEqual(testData);
    });

    it('includes ISO timestamp', () => {
      logger.debug('TestContext', 'Debug message');

      const logCall = mockConsoleLog.mock.calls[0][0];
      // Check for ISO timestamp pattern: [2025-11-20T10:30:45.123Z]
      expect(logCall).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\]/);
    });

    it('handles undefined data parameter', () => {
      logger.debug('TestContext', 'Debug without data');

      expect(mockConsoleLog).toHaveBeenCalledWith(
        expect.stringContaining('Debug without data'),
        ''
      );
    });
  });

  describe('info', () => {
    it('logs info messages with context', () => {
      logger.info('TestContext', 'Info message');

      expect(mockConsoleInfo).toHaveBeenCalledTimes(1);
      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toContain('[INFO]');
      expect(logCall).toContain('[TestContext]');
      expect(logCall).toContain('Info message');
    });

    it('logs info messages with data', () => {
      const testData = { operation: 'sync', items: 5 };
      logger.info('Sync', 'Completed sync', testData);

      expect(mockConsoleInfo).toHaveBeenCalledTimes(1);
      expect(mockConsoleInfo.mock.calls[0][1]).toEqual(testData);
    });

    it('includes ISO timestamp', () => {
      logger.info('TestContext', 'Info message');

      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\]/);
    });
  });

  describe('warn', () => {
    it('logs warning messages with context', () => {
      logger.warn('TestContext', 'Warning message');

      expect(mockConsoleWarn).toHaveBeenCalledTimes(1);
      const logCall = mockConsoleWarn.mock.calls[0][0];
      expect(logCall).toContain('[WARN]');
      expect(logCall).toContain('[TestContext]');
      expect(logCall).toContain('Warning message');
    });

    it('logs warning messages with data', () => {
      const testData = { duration: 500, threshold: 300 };
      logger.warn('Performance', 'Slow operation detected', testData);

      expect(mockConsoleWarn).toHaveBeenCalledTimes(1);
      expect(mockConsoleWarn.mock.calls[0][1]).toEqual(testData);
    });

    it('includes ISO timestamp', () => {
      logger.warn('TestContext', 'Warning message');

      const logCall = mockConsoleWarn.mock.calls[0][0];
      expect(logCall).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\]/);
    });
  });

  describe('error', () => {
    it('logs error messages with context', () => {
      logger.error('TestContext', 'Error message');

      expect(mockConsoleError).toHaveBeenCalledTimes(1);
      const logCall = mockConsoleError.mock.calls[0][0];
      expect(logCall).toContain('[ERROR]');
      expect(logCall).toContain('[TestContext]');
      expect(logCall).toContain('Error message');
    });

    it('logs error messages with error object', () => {
      const testError = new Error('Test error');
      logger.error('API', 'Request failed', testError);

      expect(mockConsoleError).toHaveBeenCalledTimes(1);
      expect(mockConsoleError.mock.calls[0][1]).toEqual(testError);
    });

    it('includes ISO timestamp', () => {
      logger.error('TestContext', 'Error message');

      const logCall = mockConsoleError.mock.calls[0][0];
      expect(logCall).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\]/);
    });

    it('handles undefined error parameter', () => {
      logger.error('TestContext', 'Error without object');

      expect(mockConsoleError).toHaveBeenCalledWith(
        expect.stringContaining('Error without object'),
        ''
      );
    });

    it('handles non-Error objects', () => {
      logger.error('TestContext', 'Error with string', 'string error');
      expect(mockConsoleError).toHaveBeenCalledWith(
        expect.stringContaining('Error with string'),
        'string error'
      );

      logger.error('TestContext', 'Error with object', { code: 500 });
      expect(mockConsoleError).toHaveBeenCalledWith(
        expect.stringContaining('Error with object'),
        { code: 500 }
      );
    });
  });

  describe('Message formatting', () => {
    it('formats messages consistently across log levels', () => {
      logger.debug('Context', 'Debug');
      logger.info('Context', 'Info');
      logger.warn('Context', 'Warn');
      logger.error('Context', 'Error');

      // All should have same format: [timestamp] [LEVEL] [Context] message
      [mockConsoleLog, mockConsoleInfo, mockConsoleWarn, mockConsoleError].forEach((mock) => {
        const logCall = mock.mock.calls[0][0];
        expect(logCall).toMatch(/\[.*\] \[.*\] \[Context\] .*/);
      });
    });

    it('handles special characters in context and message', () => {
      logger.info('Context/With/Slashes', 'Message with "quotes" and symbols: !@#$%');

      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toContain('[Context/With/Slashes]');
      expect(logCall).toContain('Message with "quotes" and symbols: !@#$%');
    });

    it('handles empty context', () => {
      logger.info('', 'Message without context');

      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toContain('[]'); // Empty context brackets
      expect(logCall).toContain('Message without context');
    });

    it('handles empty message', () => {
      logger.info('Context', '');

      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toContain('[Context]');
    });

    it('handles long messages', () => {
      const longMessage = 'A'.repeat(500);
      logger.info('Context', longMessage);

      const logCall = mockConsoleInfo.mock.calls[0][0];
      expect(logCall).toContain(longMessage);
    });
  });

  describe('Logger object', () => {
    it('exports all log methods', () => {
      expect(logger).toHaveProperty('debug');
      expect(logger).toHaveProperty('info');
      expect(logger).toHaveProperty('warn');
      expect(logger).toHaveProperty('error');
    });

    it('all methods are callable', () => {
      expect(typeof logger.debug).toBe('function');
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.warn).toBe('function');
      expect(typeof logger.error).toBe('function');
    });
  });
});
