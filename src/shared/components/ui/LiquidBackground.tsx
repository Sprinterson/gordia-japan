/**
 * LiquidBackground - Background gradient for Liquid Sumi design system
 */

import React, { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { backgroundGradient } from '@/theme/colors';

interface LiquidBackgroundProps {
  children: ReactNode;
}

export const LiquidBackground = ({ children }: LiquidBackgroundProps): JSX.Element => {
  return (
    <LinearGradient
      colors={backgroundGradient.colors}
      start={backgroundGradient.start}
      end={backgroundGradient.end}
      style={styles.gradient}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

export default LiquidBackground;
