/**
 * Review Session - Focus Mode
 *
 * Inspiration: Bunpro App - Absolute sobriety. Black and White.
 * The interface disappears. Just the user and the language.
 */

import React, { useEffect, useRef, useState } from 'react';
import { TextInput, Keyboard, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { X } from '@tamagui/lucide-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  withSpring,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { colors } from '@/theme/colors';

// Mock data
const mockItems = [
  { id: '1', character: '水', reading: 'みず', meaning: 'water', answer: 'mizu' },
  { id: '2', character: '火', reading: 'ひ', meaning: 'fire', answer: 'hi' },
  { id: '3', character: '木', reading: 'き', meaning: 'tree', answer: 'ki' },
  { id: '4', character: '金', reading: 'きん', meaning: 'gold', answer: 'kin' },
  { id: '5', character: '土', reading: 'つち', meaning: 'earth', answer: 'tsuchi' },
];

// Mode type - will come from navigation params later
type SessionMode = 'review' | 'learn';

export default function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [answerState, setAnswerState] = useState<'hidden' | 'correct' | 'wrong'>('hidden');
  const [isComplete, setIsComplete] = useState(false);
  const [mode] = useState<SessionMode>('review'); // TODO: get from navigation params

  // Get input color based on state
  const getInputColor = () => {
    if (answerState === 'correct') return colors.inputCorrect;
    if (answerState === 'wrong') return colors.inputError;
    return colors.inputDefault;
  };

  // Get background tint based on mode
  const getModeBackground = () => {
    return mode === 'learn' ? colors.modeLearn : colors.modeReview;
  };

  // Animations
  const progress = useSharedValue(0);
  const characterOpacity = useSharedValue(1);
  const characterX = useSharedValue(0);
  const characterScale = useSharedValue(1);
  const glowColor = useSharedValue(0); // 0 = none, 1 = green, -1 = red
  const shakeX = useSharedValue(0);
  const cursorOpacity = useSharedValue(1);

  const currentItem = mockItems[currentIndex];

  // Cursor blink animation
  useEffect(() => {
    const interval = setInterval(() => {
      cursorOpacity.value = withTiming(cursorOpacity.value === 1 ? 0 : 1, { duration: 100 });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Don't auto-focus - user will tap to focus
  // Keep ref for manual focus when user taps input area

  // Update progress bar
  useEffect(() => {
    progress.value = withTiming((currentIndex / mockItems.length) * 100, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
  }, [currentIndex]);

  const handleSubmit = () => {
    if (!currentItem || answerState !== 'hidden') return;

    const normalized = inputValue.trim().toLowerCase();
    const isCorrect = normalized === currentItem.answer;

    if (isCorrect) {
      // Success feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      glowColor.value = 1;
      setAnswerState('correct');

      // Slide out animation
      characterOpacity.value = withTiming(0, { duration: 200 });
      characterX.value = withTiming(-100, { duration: 300 });

      setTimeout(() => {
        goToNext();
      }, 500);
    } else {
      // Error feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      glowColor.value = -1;

      // Shake animation
      shakeX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );

      setAnswerState('wrong');

      // Auto advance after showing answer
      setTimeout(() => {
        goToNext();
      }, 2000);
    }
  };

  const goToNext = () => {
    if (currentIndex >= mockItems.length - 1) {
      setIsComplete(true);
      return;
    }

    // Reset for next item
    setInputValue('');
    setAnswerState('hidden');
    glowColor.value = 0;
    characterOpacity.value = 1;
    characterX.value = 0;
    characterScale.value = 1;
    setCurrentIndex(currentIndex + 1);
  };

  const handleClose = () => {
    router.back();
  };

  // Animated styles
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const characterStyle = useAnimatedStyle(() => ({
    opacity: characterOpacity.value,
    transform: [
      { translateX: characterX.value + shakeX.value },
      { scale: characterScale.value },
    ],
  }));

  // Get current glow color for text shadow (non-animated for RN compatibility)
  const getTextColor = () => {
    if (answerState === 'correct') return colors.success;
    if (answerState === 'wrong') return colors.error;
    return colors.textPrimary;
  };

  const cursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
  }));

  if (isComplete) {
    return (
      <LiquidBackground>
        <YStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          paddingHorizontal={24}
        >
          <Text fontSize={32} fontWeight="$3" color="$textPrimary" marginBottom={8}>
            Complete
          </Text>
          <Text fontSize="$5" color="$textSecondary" marginBottom={32}>
            {mockItems.length} items reviewed
          </Text>
          <Pressable onPress={handleClose}>
            <YStack
              backgroundColor="$textPrimary"
              paddingHorizontal={32}
              paddingVertical={12}
              borderRadius={24}
            >
              <Text color="#000000" fontWeight="$5">
                Done
              </Text>
            </YStack>
          </Pressable>
        </YStack>
      </LiquidBackground>
    );
  }

  return (
    <LiquidBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
          <YStack flex={1}>
            {/* Header */}
            <XStack
              paddingTop={insets.top + 12}
              paddingHorizontal={24}
              paddingBottom={12}
              justifyContent="space-between"
              alignItems="center"
            >
              <Pressable onPress={handleClose} hitSlop={20}>
                <X color={colors.textSecondary} size={24} />
              </Pressable>

              {/* Mode badge */}
              <Text
                fontSize={11}
                letterSpacing={2}
                color="$textMuted"
                textTransform="uppercase"
              >
                {mode === 'review' ? 'REVIEW' : 'LEARN'}
              </Text>

              <Text fontSize="$3" color="$textSecondary">
                {currentIndex + 1} / {mockItems.length}
              </Text>
            </XStack>

            {/* Progress bar - 1px */}
            <YStack height={1} backgroundColor={colors.surface}>
              <Animated.View
                style={[
                  {
                    height: 1,
                    backgroundColor: colors.textPrimary,
                  },
                  progressStyle,
                ]}
              />
            </YStack>

            {/* Main content - positioned in upper third */}
            <YStack flex={1} paddingHorizontal={24} paddingTop={60}>
              {/* Character */}
              <YStack alignItems="center">
                <Animated.Text
                  style={[
                    {
                      fontSize: 80,
                      fontWeight: '300',
                      color: getTextColor(),
                      marginBottom: 16,
                    },
                    characterStyle,
                  ]}
                >
                  {currentItem.character}
                </Animated.Text>

                {/* Meaning - Hidden until answered */}
                {answerState === 'hidden' ? (
                  <Text fontSize="$4" color="$textMuted" marginBottom={32}>
                    • • •
                  </Text>
                ) : (
                  <Text
                    fontSize="$4"
                    color={answerState === 'correct' ? colors.success : colors.error}
                    marginBottom={32}
                  >
                    {currentItem.meaning}
                  </Text>
                )}

                {/* Liquid Input Display - Tap to focus */}
                <Pressable onPress={() => inputRef.current?.focus()}>
                  <YStack alignItems="center" gap={8}>
                    <XStack alignItems="center" minHeight={40}>
                      {inputValue ? (
                        <Text fontSize={24} color={getInputColor()}>
                          {inputValue}
                        </Text>
                      ) : (
                        <Text fontSize={24} color={colors.textMuted}>
                          romaji
                        </Text>
                      )}
                      <Animated.View
                        style={[
                          {
                            width: 2,
                            height: 28,
                            backgroundColor: getInputColor(),
                            marginLeft: 2,
                          },
                          cursorStyle,
                        ]}
                      />
                    </XStack>
                  </YStack>
                </Pressable>

                {/* Show correct reading on error */}
                {answerState === 'wrong' && (
                  <YStack marginTop={24} alignItems="center">
                    <Text fontSize="$3" color="$textMuted" marginBottom={4}>
                      Correct reading
                    </Text>
                    <Text fontSize="$5" color={colors.error}>
                      {currentItem.answer}
                    </Text>
                  </YStack>
                )}
              </YStack>
            </YStack>

            {/* Hidden input - no autoFocus, user taps to activate */}
            <TextInput
              ref={inputRef}
              value={inputValue}
              onChangeText={setInputValue}
              onSubmitEditing={handleSubmit}
              autoCorrect={false}
              autoCapitalize="none"
              blurOnSubmit={false}
              style={{
                position: 'absolute',
                opacity: 0,
                height: 0,
                width: 0,
              }}
            />
          </YStack>
      </KeyboardAvoidingView>
    </LiquidBackground>
  );
}
