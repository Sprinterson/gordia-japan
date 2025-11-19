/**
 * ReviewTriggerCard - Main card with review count and Start button
 */

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LiquidCard } from '@/shared/components/ui';
import { colors } from '@/theme/colors';

interface ReviewTriggerCardProps {
  count: number;
  onStart: () => void;
  isSyncing?: boolean;
}

export const ReviewTriggerCard = ({ count, onStart, isSyncing = false }: ReviewTriggerCardProps): JSX.Element => {
  const glowOpacity = useSharedValue(0.3);
  const buttonScale = useSharedValue(1);

  // Pulsing glow animation
  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glowOpacity.value,
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withTiming(0.95, { duration: 100 });
  };

  const handlePressOut = () => {
    buttonScale.value = withTiming(1, { duration: 200 });
    onStart();
  };

  return (
    <LiquidCard padding={24}>
      <YStack alignItems="center" gap={24}>
        {/* Review count */}
        <YStack alignItems="center" gap={4}>
          {isSyncing ? (
            <YStack height={90} justifyContent="center">
              <ActivityIndicator size="large" color={colors.accent} />
            </YStack>
          ) : (
            <Text
              fontSize={80}
              fontWeight="$1"
              color="$textPrimary"
              lineHeight={90}
            >
              {count}
            </Text>
          )}
          <XStack alignItems="center" gap={8}>
            <Text
              fontSize="$1"
              letterSpacing={2}
              color="$textSecondary"
              textTransform="uppercase"
            >
              {isSyncing ? 'SYNCING...' : 'REVIEWS'}
            </Text>
          </XStack>
        </YStack>

        {/* Start button with glow */}
        <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
          <Animated.View style={[styles.button, glowStyle, buttonStyle]}>
            <Text style={styles.buttonText}>Start</Text>
          </Animated.View>
        </Pressable>
      </YStack>
    </LiquidCard>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
  },
  buttonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ReviewTriggerCard;
