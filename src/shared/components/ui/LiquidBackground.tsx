/**
 * LiquidBackground - Simple zen background
 *
 * Minimal solid dark background.
 */

import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

interface LiquidBackgroundProps {
  children: ReactNode;
}

export const LiquidBackground = ({ children }: LiquidBackgroundProps): JSX.Element => {
  return (
    <View style={styles.container}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0B',
  },
});

export default LiquidBackground;
