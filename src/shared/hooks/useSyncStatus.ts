import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LAST_SYNC_TIMESTAMP_KEY,
  SYNC_ERROR_COUNT_KEY,
  LAST_SYNC_ERROR_KEY,
  SYNC_STATUS_POLL_INTERVAL_MS,
} from '@/constants/sync';
import type { SyncStatus } from '@/shared/types/sync';
import { logger } from '@/utils/logger';

export function useSyncStatus(): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>({
    lastSyncTimestamp: null,
    errorCount: 0,
    lastError: null,
  });

  useEffect(() => {
    const loadStatus = async (): Promise<void> => {
      try {
        const lastSyncStr = await AsyncStorage.getItem(LAST_SYNC_TIMESTAMP_KEY);
        const errorCountStr = await AsyncStorage.getItem(SYNC_ERROR_COUNT_KEY);
        const lastError = await AsyncStorage.getItem(LAST_SYNC_ERROR_KEY);

        setStatus({
          lastSyncTimestamp: lastSyncStr ? parseInt(lastSyncStr, 10) : null,
          errorCount: errorCountStr ? parseInt(errorCountStr, 10) : 0,
          lastError,
        });
      } catch (error) {
        logger.error('useSyncStatus', 'Failed to load sync status', error);
      }
    };

    loadStatus();

    const interval = setInterval(loadStatus, SYNC_STATUS_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  return status;
}
