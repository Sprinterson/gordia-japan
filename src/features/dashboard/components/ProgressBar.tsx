/**
 * ProgressBar - Linear style thin progress bar
 */

import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '@/theme/colors';

interface ProgressBarProps {
  label: string;
  value: number; // 0-100
  sublabel?: string;
}

export const ProgressBar = ({ label, value, sublabel }: ProgressBarProps): JSX.Element => {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(value, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <YStack gap={8}>
      <XStack justifyContent="space-between" alignItems="center">
        <Text fontSize="$4" color="$textPrimary">
          {label}
        </Text>
        {sublabel && (
          <Text fontSize="$3" color="$textSecondary">
            {sublabel}
          </Text>
        )}
      </XStack>
      <YStack
        height={4}
        backgroundColor={colors.surface}
        borderRadius={2}
        overflow="hidden"
      >
        <Animated.View style={[styles.fill, animatedStyle]}>
          <LinearGradient
            colors={['#5E6AD2', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </YStack>
    </YStack>
  );
};

const styles = StyleSheet.create({
  fill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
});

export default ProgressBar;
