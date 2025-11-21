/**
 * LiquidInput - Unified text input for Liquid Sumi design system
 */

import React from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, blur, radii } from '@/theme/colors';
import { INPUT } from '@/constants/layout';

interface LiquidInputProps extends Omit<TextInputProps, 'style'> {
  disabled?: boolean;
}

export const LiquidInput = ({
  disabled = false,
  ...textInputProps
}: LiquidInputProps): JSX.Element => {
  return (
    <View
      style={{
        borderRadius: radii.sm,
        overflow: 'hidden',
      }}
    >
      <BlurView
        intensity={blur.card}
        tint="dark"
        style={{
          overflow: 'hidden',
          borderRadius: radii.sm,
        }}
      >
        <LinearGradient
          colors={[colors.surface, colors.surface]}
          style={{
            minHeight: INPUT.MIN_HEIGHT,
            justifyContent: 'center',
            borderWidth: 0.5,
            borderColor: colors.border,
            borderRadius: radii.sm,
            paddingHorizontal: INPUT.PADDING_HORIZONTAL,
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <TextInput
            {...textInputProps}
            editable={!disabled}
            placeholderTextColor={colors.textMuted}
            style={{
              color: colors.textPrimary,
              fontSize: 16,
              fontWeight: '400',
            }}
          />
        </LinearGradient>
      </BlurView>
    </View>
  );
};
