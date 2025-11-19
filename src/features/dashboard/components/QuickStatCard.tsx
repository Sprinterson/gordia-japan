/**
 * QuickStatCard - Small square stat card
 */

import React from 'react';
import { YStack, Text } from 'tamagui';
import { LiquidCard } from '@/shared/components/ui';

interface QuickStatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
}

export const QuickStatCard = ({ label, value, subtitle }: QuickStatCardProps): JSX.Element => {
  return (
    <LiquidCard padding={16} style={{ flex: 1 }}>
      <YStack gap={8}>
        <Text
          fontSize="$1"
          letterSpacing={2}
          color="$textSecondary"
          textTransform="uppercase"
        >
          {label}
        </Text>
        <Text
          fontSize={36}
          fontWeight="$1"
          color="$textPrimary"
          lineHeight={42}
        >
          {value}
        </Text>
        {subtitle && (
          <Text fontSize="$3" color="$textMuted">
            {subtitle}
          </Text>
        )}
      </YStack>
    </LiquidCard>
  );
};

export default QuickStatCard;
