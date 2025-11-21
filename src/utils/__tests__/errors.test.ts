/**
 * Error Utilities Tests
 *
 * Tests for error handling, parsing, and toast functions.
 */

import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import {
  ERROR_MESSAGES,
  parseError,
  handleError,
  showErrorToast,
  showSuccessToast,
  showInfoToast,
} from '../errors';

// Mock console.error to avoid noise in tests
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

describe('ERROR_MESSAGES', () => {
  it('contains all expected error keys', () => {
    expect(ERROR_MESSAGES).toHaveProperty('NETWORK_ERROR');
    expect(ERROR_MESSAGES).toHaveProperty('NETWORK_TIMEOUT');
    expect(ERROR_MESSAGES).toHaveProperty('INVALID_API_KEY');
    expect(ERROR_MESSAGES).toHaveProperty('MISSING_API_KEY');
    expect(ERROR_MESSAGES).toHaveProperty('API_KEY_UNAUTHORIZED');
    expect(ERROR_MESSAGES).toHaveProperty('SYNC_FAILED');
    expect(ERROR_MESSAGES).toHaveProperty('SYNC_PARTIAL');
    expect(ERROR_MESSAGES).toHaveProperty('NO_REVIEWS_AVAILABLE');
    expect(ERROR_MESSAGES).toHaveProperty('LOAD_FAILED');
    expect(ERROR_MESSAGES).toHaveProperty('UNKNOWN_ERROR');
  });

  it('all errors have title and message', () => {
    Object.values(ERROR_MESSAGES).forEach((error) => {
      expect(error).toHaveProperty('title');
      expect(error).toHaveProperty('message');
      expect(typeof error.title).toBe('string');
      expect(typeof error.message).toBe('string');
      expect(error.title.length).toBeGreaterThan(0);
      expect(error.message.length).toBeGreaterThan(0);
    });
  });
});

describe('parseError', () => {
  it('detects network errors', () => {
    expect(parseError(new Error('network request failed'))).toBe('NETWORK_ERROR');
    expect(parseError(new Error('fetch failed'))).toBe('NETWORK_ERROR');
  });

  it('detects timeout errors', () => {
    expect(parseError(new Error('Request timeout'))).toBe('NETWORK_TIMEOUT');
    expect(parseError(new Error('Connection timeout exceeded'))).toBe('NETWORK_TIMEOUT');
  });

  it('detects unauthorized errors', () => {
    expect(parseError(new Error('401 unauthorized'))).toBe('API_KEY_UNAUTHORIZED');
    expect(parseError(new Error('Unauthorized access'))).toBe('API_KEY_UNAUTHORIZED');
  });

  it('detects invalid API key errors', () => {
    expect(parseError(new Error('Invalid API key provided'))).toBe('INVALID_API_KEY');
    expect(parseError(new Error('invalid key format'))).toBe('INVALID_API_KEY');
  });

  it('detects sync errors', () => {
    expect(parseError(new Error('sync failed'))).toBe('SYNC_FAILED');
    expect(parseError(new Error('Sync operation error'))).toBe('SYNC_FAILED');
  });

  it('returns UNKNOWN_ERROR for unrecognized errors', () => {
    expect(parseError(new Error('Something random happened'))).toBe('UNKNOWN_ERROR');
    expect(parseError(new Error(''))).toBe('UNKNOWN_ERROR');
  });

  it('handles non-Error objects', () => {
    expect(parseError('string error')).toBe('UNKNOWN_ERROR');
    expect(parseError(null)).toBe('UNKNOWN_ERROR');
    expect(parseError(undefined)).toBe('UNKNOWN_ERROR');
    expect(parseError(123)).toBe('UNKNOWN_ERROR');
    expect(parseError({ custom: 'error' })).toBe('UNKNOWN_ERROR');
  });

  it('is case insensitive', () => {
    expect(parseError(new Error('NETWORK ERROR'))).toBe('NETWORK_ERROR');
    expect(parseError(new Error('Network Error'))).toBe('NETWORK_ERROR');
    expect(parseError(new Error('nEtWoRk eRrOr'))).toBe('NETWORK_ERROR');
  });
});

describe('showErrorToast', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows error toast with predefined message', () => {
    showErrorToast('NETWORK_ERROR');

    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Error
    );
    expect(Toast.show).toHaveBeenCalledWith({
      type: 'error',
      text1: ERROR_MESSAGES.NETWORK_ERROR.title,
      text2: ERROR_MESSAGES.NETWORK_ERROR.message,
      position: 'top',
      visibilityTime: 4000,
      topOffset: 60,
    });
  });

  it('shows error toast with custom message', () => {
    const customMessage = 'Custom error details';
    showErrorToast('SYNC_FAILED', customMessage);

    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: ERROR_MESSAGES.SYNC_FAILED.title,
        text2: customMessage,
      })
    );
  });

  it('triggers haptic feedback', () => {
    showErrorToast('UNKNOWN_ERROR');

    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Error
    );
  });
});

describe('showSuccessToast', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows success toast with title only', () => {
    showSuccessToast('Success');

    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success
    );
    expect(Toast.show).toHaveBeenCalledWith({
      type: 'success',
      text1: 'Success',
      text2: undefined,
      position: 'top',
      visibilityTime: 3000,
      topOffset: 60,
    });
  });

  it('shows success toast with title and message', () => {
    showSuccessToast('Data Synced', 'Your data is up to date');

    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        text1: 'Data Synced',
        text2: 'Your data is up to date',
      })
    );
  });

  it('triggers haptic feedback', () => {
    showSuccessToast('Done');

    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success
    );
  });
});

describe('showInfoToast', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows info toast without haptic feedback', () => {
    showInfoToast('Info', 'This is an informational message');

    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(Toast.show).toHaveBeenCalledWith({
      type: 'info',
      text1: 'Info',
      text2: 'This is an informational message',
      position: 'top',
      visibilityTime: 3000,
      topOffset: 60,
    });
  });

  it('shows info toast with title only', () => {
    showInfoToast('Tip');

    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'info',
        text1: 'Tip',
        text2: undefined,
      })
    );
  });
});

describe('handleError', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockConsoleError.mockClear();
  });

  it('logs error to console', () => {
    const error = new Error('Test error');
    handleError(error);

    expect(mockConsoleError).toHaveBeenCalledWith('[Error]:', error);
  });

  it('logs error with context', () => {
    const error = new Error('Test error');
    handleError(error, 'Sync');

    expect(mockConsoleError).toHaveBeenCalledWith('[Error - Sync]:', error);
  });

  it('parses and shows appropriate error toast', () => {
    const networkError = new Error('network request failed');
    handleError(networkError);

    expect(Haptics.notificationAsync).toHaveBeenCalled();
    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: ERROR_MESSAGES.NETWORK_ERROR.title,
      })
    );
  });

  it('handles non-Error objects', () => {
    handleError('string error', 'Context');

    expect(mockConsoleError).toHaveBeenCalledWith('[Error - Context]:', 'string error');
    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        text1: ERROR_MESSAGES.UNKNOWN_ERROR.title,
      })
    );
  });
});
