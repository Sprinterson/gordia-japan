/**
 * EmptyState - Reusable empty state component
 *
 * Shows when a screen has no data to display.
 * Includes icon, title, description, and optional CTA button.
 */

import React from 'react';
import { YStack, Text } from 'tamagui';
import { LiquidButton } from '@/shared/components/ui';

interface EmptyStateProps {
  /** Icon component (e.g., <BookOpen color={colors.textMuted} size={48} />) */
  icon?: React.ReactNode;
  /** Main title */
  title: string;
  /** Description text */
  description: string;
  /** Optional CTA button */
  actionLabel?: string;
  /** Button press handler */
  onAction?: () => void;
}

export const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) => {
  return (
    <YStack
      flex={1}
      justifyContent="center"
      alignItems="center"
      paddingHorizontal={24}
      gap={20}
    >
      {icon && (
        <YStack marginBottom={8}>
          {icon}
        </YStack>
      )}

      <Text
        fontSize="$7"
        fontWeight="$6"
        color="$textPrimary"
        textAlign="center"
      >
        {title}
      </Text>

      <Text
        fontSize="$4"
        color="$textSecondary"
        textAlign="center"
        lineHeight={22}
        maxWidth={320}
      >
        {description}
      </Text>

      {actionLabel && onAction && (
        <YStack marginTop={16} maxWidth={300} width="100%">
          <LiquidButton onPress={onAction} variant="primary" fullWidth>
            {actionLabel}
          </LiquidButton>
        </YStack>
      )}
    </YStack>
  );
};

export default EmptyState;
