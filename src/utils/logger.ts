/**
 * Logger utility
 *
 * Centralized logging with environment-aware output.
 * In production, logs can be sent to error tracking service (e.g., Sentry).
 */

/**
 * Log levels
 */
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Logger configuration
 */
const config = {
  /** Enable debug logs only in development */
  enableDebug: __DEV__,
  /** Enable info logs in all environments */
  enableInfo: true,
  /** Enable warn logs in all environments */
  enableWarn: true,
  /** Enable error logs in all environments */
  enableError: true,
};

/**
 * Format log message with timestamp and context
 */
const formatMessage = (level: LogLevel, context: string, message: string): string => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] [${context}] ${message}`;
};

/**
 * Debug log - only in development
 */
export const debug = (context: string, message: string, data?: any) => {
  if (config.enableDebug) {
    console.log(formatMessage('debug', context, message), data || '');
  }
};

/**
 * Info log - general information
 */
export const info = (context: string, message: string, data?: any) => {
  if (config.enableInfo) {
    console.info(formatMessage('info', context, message), data || '');
  }
};

/**
 * Warning log - potential issues
 */
export const warn = (context: string, message: string, data?: any) => {
  if (config.enableWarn) {
    console.warn(formatMessage('warn', context, message), data || '');
  }
};

/**
 * Error log - errors that need attention
 * In production, this should send to error tracking service
 */
export const error = (context: string, message: string, error?: unknown) => {
  if (config.enableError) {
    console.error(formatMessage('error', context, message), error || '');

    // TODO: Send to error tracking service in production
    // if (!__DEV__) {
    //   Sentry.captureException(error, { tags: { context } });
    // }
  }
};

/**
 * Default export with all methods
 */
export const logger = {
  debug,
  info,
  warn,
  error,
};

export default logger;
