/**
 * Error handling utilities
 *
 * Centralized error messages and toast helpers.
 */

import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';

/**
 * Standard error messages with actionable guidance
 */
export const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: {
    title: 'Connection Failed',
    message: 'Could not connect to server. Check your internet connection and try again.',
  },
  NETWORK_TIMEOUT: {
    title: 'Request Timeout',
    message: 'The request took too long. Please try again.',
  },

  // API Key errors
  INVALID_API_KEY: {
    title: 'Invalid API Key',
    message: 'The API key you entered is incorrect. Check your key in WaniKani Settings → API Tokens.',
  },
  MISSING_API_KEY: {
    title: 'API Key Required',
    message: 'Add your WaniKani API key in Settings to sync your data.',
  },
  API_KEY_UNAUTHORIZED: {
    title: 'Unauthorized',
    message: 'Your API key does not have the required permissions. Generate a new key with read access.',
  },

  // Sync errors
  SYNC_FAILED: {
    title: 'Sync Failed',
    message: 'Could not sync your data. Your progress is saved locally and will sync when connection is restored.',
  },
  SYNC_PARTIAL: {
    title: 'Partial Sync',
    message: 'Some items could not be synced. Your progress is saved locally.',
  },

  // Data errors
  NO_REVIEWS_AVAILABLE: {
    title: 'No Reviews Available',
    message: 'All caught up! Check back later for new reviews.',
  },
  LOAD_FAILED: {
    title: 'Load Failed',
    message: 'Could not load data. Please try again.',
  },

  // Generic
  UNKNOWN_ERROR: {
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
  },
} as const;

/**
 * Show error toast with haptic feedback
 */
export const showErrorToast = (
  errorKey: keyof typeof ERROR_MESSAGES,
  customMessage?: string
) => {
  const error = ERROR_MESSAGES[errorKey];

  // Haptic feedback for error
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

  Toast.show({
    type: 'error',
    text1: error.title,
    text2: customMessage || error.message,
    position: 'top',
    visibilityTime: 4000,
    topOffset: 60,
  });
};

/**
 * Show success toast with haptic feedback
 */
export const showSuccessToast = (title: string, message?: string) => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    topOffset: 60,
  });
};

/**
 * Show info toast
 */
export const showInfoToast = (title: string, message?: string) => {
  Toast.show({
    type: 'info',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    topOffset: 60,
  });
};

/**
 * Parse error and return appropriate error key
 */
export const parseError = (error: unknown): keyof typeof ERROR_MESSAGES => {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    // Network errors
    if (message.includes('network') || message.includes('fetch failed')) {
      return 'NETWORK_ERROR';
    }
    if (message.includes('timeout')) {
      return 'NETWORK_TIMEOUT';
    }

    // API errors
    if (message.includes('401') || message.includes('unauthorized')) {
      return 'API_KEY_UNAUTHORIZED';
    }
    if (message.includes('invalid') && message.includes('key')) {
      return 'INVALID_API_KEY';
    }

    // Sync errors
    if (message.includes('sync')) {
      return 'SYNC_FAILED';
    }
  }

  return 'UNKNOWN_ERROR';
};

/**
 * Handle error with automatic toast
 */
export const handleError = (error: unknown, context?: string) => {
  console.error(`[Error${context ? ` - ${context}` : ''}]:`, error);

  const errorKey = parseError(error);
  showErrorToast(errorKey);
};
