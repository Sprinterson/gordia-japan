/**
 * LiquidButton - Unified button component for Liquid Sumi design system
 *
 * ARCHITECTURE: Glassmorphism OBLIGATOIRE pour tous les variants
 * - Container (overflow hidden)
 * - BlurView (intensity 20, tint dark)
 * - Surface (teinte rgba subtile du variant)
 * - Sheen (LinearGradient)
 * - Content
 *
 * Variants = teinte sur glass, pas opacité
 */

import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'tamagui';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { AnimatedStyle } from 'react-native-reanimated';
import { colors, blur, radii } from '@/theme/colors';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface LiquidButtonProps {
  children: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  animatedStyle?: AnimatedStyle;
  onPressIn?: () => void;
  onPressOut?: () => void;
}

const variantConfig = {
  primary: {
    surface: colors.buttonPrimarySurface,
    border: colors.buttonPrimaryBorder,
    sheen: [colors.buttonPrimarySheen, 'transparent'] as [string, string],
    text: colors.textPrimary,
  },
  secondary: {
    surface: colors.surface,
    border: colors.border,
    sheen: [colors.sheen, 'transparent'] as [string, string],
    text: colors.textPrimary,
  },
  destructive: {
    surface: colors.buttonDestructiveSurface,
    border: colors.buttonDestructiveBorder,
    sheen: [colors.buttonDestructiveSheen, 'transparent'] as [string, string],
    text: colors.textPrimary,
  },
};

export const LiquidButton = ({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  animatedStyle,
  onPressIn,
  onPressOut,
}: LiquidButtonProps): JSX.Element => {
  const config = variantConfig[variant];

  const content = (
    <BlurView intensity={blur.card} tint="dark" style={styles.blur}>
      <LinearGradient
        colors={[config.surface, config.surface]}
        style={[
          styles.surface,
          {
            borderColor: config.border,
          },
        ]}
      >
        {/* Sheen effect */}
        <LinearGradient
          colors={config.sheen}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.6 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Content */}
        <Text
          color={disabled ? colors.textMuted : config.text}
          fontWeight="$5"
          fontSize="$4"
          textAlign="center"
          style={styles.text}
        >
          {loading ? (
            <ActivityIndicator color={config.text} size="small" />
          ) : (
            children
          )}
        </Text>
      </LinearGradient>
    </BlurView>
  );

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.container,
        {
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
          width: fullWidth ? '100%' : undefined,
        },
      ]}
    >
      {animatedStyle ? (
        <Animated.View style={animatedStyle}>{content}</Animated.View>
      ) : (
        content
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  blur: {
    overflow: 'hidden',
    borderRadius: radii.sm,
  },
  surface: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderRadius: radii.sm,
  },
  text: {
    position: 'relative',
    zIndex: 1,
  },
});
