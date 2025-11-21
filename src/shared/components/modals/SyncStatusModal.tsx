import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidCard } from '@/shared/components/ui/LiquidCard';
import { LiquidButton } from '@/shared/components/ui/LiquidButton';
import { useSyncStatus } from '@/shared/hooks/useSyncStatus';
import { syncWaniKani } from '@/services/sync/wanikaniSync';
import { showSuccessToast, showErrorToast } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { colors } from '@/theme/colors';
import { Z_INDEX } from '@/constants/layout';
import { formatRelativeTimestamp } from '@/shared/utils/formatting';

interface SyncStatusModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SyncStatusModal({ visible, onClose }: SyncStatusModalProps): JSX.Element {
  const insets = useSafeAreaInsets();
  const syncStatus = useSyncStatus();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleRetry = async (): Promise<void> => {
    setIsSyncing(true);
    try {
      await syncWaniKani(true);
      showSuccessToast('Synced', 'WaniKani sync completed successfully');
      onClose();
    } catch (error) {
      logger.error('SyncStatusModal', 'Retry sync failed', error);
      showErrorToast('Sync failed', 'Unable to sync with WaniKani');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={[
          StyleSheet.absoluteFill,
          {
            justifyContent: 'flex-end',
            zIndex: Z_INDEX.MODAL_BACKDROP,
            backgroundColor: colors.modalBackdrop,
          },
        ]}
      >
        <Pressable onPress={(e) => e.stopPropagation()}>
          <YStack maxHeight="60%" marginBottom={insets.bottom}>
            <LiquidCard borderRadius={24} padding={24}>
              <ScrollView showsVerticalScrollIndicator={true} contentContainerStyle={{ flexGrow: 1 }}>
                <YStack gap={20}>
                  <YStack gap={8}>
                    <Text fontSize="$7" fontWeight="$7" color="$textPrimary">
                      Sync Status
                    </Text>
                    <Text fontSize="$3" color="$textSecondary">
                      Last synced: {formatRelativeTimestamp(syncStatus.lastSyncTimestamp)}
                    </Text>
                  </YStack>

                  {syncStatus.lastError && (
                    <YStack
                      backgroundColor={colors.errorBackground}
                      padding={12}
                      borderRadius={8}
                      borderWidth={1}
                      borderColor={colors.errorBorder}
                    >
                      <Text fontSize="$3" color={colors.error}>
                        {syncStatus.lastError}
                      </Text>
                    </YStack>
                  )}

                  <YStack gap={12}>
                    <LiquidButton
                      variant="primary"
                      fullWidth
                      onPress={handleRetry}
                      disabled={isSyncing}
                    >
                      {isSyncing ? (
                        <ActivityIndicator size="small" color={colors.textPrimary} />
                      ) : (
                        <Text fontSize="$4" fontWeight="$6" color="$textPrimary">
                          Retry Sync
                        </Text>
                      )}
                    </LiquidButton>

                    <LiquidButton variant="secondary" fullWidth onPress={onClose}>
                      <Text fontSize="$4" fontWeight="$6" color="$textPrimary">
                        Close
                      </Text>
                    </LiquidButton>
                  </YStack>
                </YStack>
              </ScrollView>
            </LiquidCard>
          </YStack>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
