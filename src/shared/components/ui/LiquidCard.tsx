/**
 * LiquidCard - Master component for Liquid Sumi design system
 *
 * The foundational building block for all UI surfaces.
 * Features glassmorphism with subtle sheen effect (Linear style).
 */

import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, blur, radii } from '@/theme/colors';

interface LiquidCardProps {
  children: ReactNode;
  style?: ViewStyle;
  intensity?: number;
  borderRadius?: number;
  padding?: number;
  noBorder?: boolean;
  noSheen?: boolean;
}

export const LiquidCard = ({
  children,
  style,
  intensity = blur.card,
  borderRadius = radii.lg,
  padding = 20,
  noBorder = false,
  noSheen = false,
}: LiquidCardProps): JSX.Element => {
  return (
    <View style={[styles.container, { borderRadius }, style]}>
      <BlurView
        intensity={intensity}
        tint="dark"
        style={[styles.blur, { borderRadius }]}
      >
        {/* Surface with border */}
        <View
          style={[
            styles.surface,
            {
              borderRadius,
              padding,
              borderWidth: noBorder ? 0 : 0.5,
            },
          ]}
        >
          {/* Sheen effect - subtle radial gradient for "glass reflection" */}
          {!noSheen && (
            <LinearGradient
              colors={[colors.sheen, 'transparent']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 0.6 }}
              style={[styles.sheen, { borderRadius }]}
            />
          )}

          {/* Content */}
          <View style={styles.content}>{children}</View>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  blur: {
    overflow: 'hidden',
  },
  surface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});

export default LiquidCard;
