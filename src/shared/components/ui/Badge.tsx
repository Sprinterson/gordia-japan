/**
 * Badge - Reusable badge component for Liquid Sumi design system
 */

import React, { ReactNode } from 'react';
import { YStack, Text } from 'tamagui';
import { colors } from '@/theme/colors';

type BadgeVariant = 'radical' | 'kanji' | 'vocabulary' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  glass?: boolean;
}

const variantConfig = {
  radical: {
    solid: colors.radical,
    glass: 'rgba(135, 206, 235, 0.15)',
    textColor: colors.textPrimary,
  },
  kanji: {
    solid: colors.kanji,
    glass: 'rgba(255, 65, 54, 0.15)',
    textColor: colors.textPrimary,
  },
  vocabulary: {
    solid: colors.vocabulary,
    glass: 'rgba(147, 51, 234, 0.15)',
    textColor: colors.textPrimary,
  },
  neutral: {
    solid: 'rgba(255, 255, 255, 0.08)',
    glass: 'rgba(255, 255, 255, 0.08)',
    textColor: colors.textPrimary,
  },
};

export const Badge = ({
  children,
  variant = 'neutral',
  glass = false,
}: BadgeProps): JSX.Element => {
  const config = variantConfig[variant];
  const backgroundColor = glass ? config.glass : config.solid;

  return (
    <YStack
      backgroundColor={backgroundColor}
      paddingHorizontal={12}
      paddingVertical={6}
      borderRadius={12}
      justifyContent="center"
      alignItems="center"
    >
      <Text
        fontSize="$2"
        fontWeight="$5"
        color={config.textColor}
        textTransform="uppercase"
        letterSpacing={1}
      >
        {children}
      </Text>
    </YStack>
  );
};
