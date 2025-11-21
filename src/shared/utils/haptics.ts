/**
 * Centralized haptic feedback service with error handling
 */

import * as Haptics from 'expo-haptics';
import { logger } from '@/utils/logger';

export const haptics = {
  success: async (): Promise<void> => {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },

  error: async (): Promise<void> => {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },

  warning: async (): Promise<void> => {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },

  light: async (): Promise<void> => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },

  medium: async (): Promise<void> => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },

  heavy: async (): Promise<void> => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (error) {
      logger.debug('haptics', 'Device does not support haptic feedback', { error });
    }
  },
};
