/**
 * Haptics Service Tests
 */

import * as Haptics from 'expo-haptics';
import { haptics } from '../haptics';
import { logger } from '@/utils/logger';

jest.mock('expo-haptics');
jest.mock('@/utils/logger');

describe('Haptics Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('success', () => {
    it('calls Haptics.notificationAsync with Success type', async () => {
      await haptics.success();
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Success
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.notificationAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.success();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });

  describe('error', () => {
    it('calls Haptics.notificationAsync with Error type', async () => {
      await haptics.error();
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Error
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.notificationAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.error();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });

  describe('warning', () => {
    it('calls Haptics.notificationAsync with Warning type', async () => {
      await haptics.warning();
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Warning
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.notificationAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.warning();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });

  describe('light', () => {
    it('calls Haptics.impactAsync with Light style', async () => {
      await haptics.light();
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Light
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.light();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });

  describe('medium', () => {
    it('calls Haptics.impactAsync with Medium style', async () => {
      await haptics.medium();
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Medium
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.medium();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });

  describe('heavy', () => {
    it('calls Haptics.impactAsync with Heavy style', async () => {
      await haptics.heavy();
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Heavy
      );
    });

    it('logs debug message on error', async () => {
      const error = new Error('Haptics not supported');
      (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(error);

      await haptics.heavy();

      expect(logger.debug).toHaveBeenCalledWith(
        'haptics',
        'Device does not support haptic feedback',
        { error }
      );
    });
  });
});
