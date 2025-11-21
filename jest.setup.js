/**
 * Jest Setup
 *
 * Global test configuration and mocks
 */

// Define __DEV__ global
global.__DEV__ = process.env.NODE_ENV !== 'production';

// Mock react-native-toast-message
jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
  hide: jest.fn(),
}));

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock @nozbe/watermelondb
jest.mock('@nozbe/watermelondb', () => ({
  Q: {
    where: jest.fn(),
    oneOf: jest.fn(),
    lte: jest.fn(),
    take: jest.fn(),
  },
}));

// Suppress console errors in tests (unless explicitly testing errors)
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
};
