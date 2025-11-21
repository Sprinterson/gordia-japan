import React from 'react';
import { YStack } from 'tamagui';
import { AlertCircle } from '@tamagui/lucide-icons';
import { useSyncStatus } from '@/shared/hooks/useSyncStatus';
import { colors } from '@/theme/colors';

interface SyncBadgeProps {
  onPress: () => void;
}

export function SyncBadge({ onPress }: SyncBadgeProps): JSX.Element | null {
  const syncStatus = useSyncStatus();

  const hasError = syncStatus.errorCount > 0 && syncStatus.lastError !== null;

  if (!hasError) return null;

  return (
    <YStack position="absolute" top={-4} right={-4} onPress={onPress} cursor="pointer">
      <AlertCircle size={16} color={colors.error} />
    </YStack>
  );
}
