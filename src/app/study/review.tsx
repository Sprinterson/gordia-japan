/**
 * Review Session - Focus Mode
 *
 * Inspiration: Bunpro App - Absolute sobriety. Black and White.
 * The interface disappears. Just the user and the language.
 */

import React, { useEffect, useRef, useState } from 'react';
import { TextInput, Keyboard, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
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
import { getReviewQueue, updateAfterReview } from '@/services/sync/wanikaniSync';
import { ReviewItem } from '@/database/models';

// Review item interface for UI
interface ReviewItemUI {
  id: string;
  character: string;
  reading: string;
  meaning: string;
  answers: string[]; // All accepted answers (romaji readings)
}

// Mode type - will come from navigation params later
type SessionMode = 'review' | 'learn';

// Convert DB item to UI format
function mapToUI(item: ReviewItem): ReviewItemUI {
  // Parse data payload for readings
  let readings: string[] = [];
  try {
    const payload = JSON.parse(item.dataPayloadString);
    if (payload.readings) {
      // Convert hiragana to romaji (simplified)
      readings = payload.readings
        .filter((r: any) => r.accepted_answer !== false)
        .map((r: any) => r.reading);
    }
  } catch {
    readings = [item.primaryReading || ''];
  }

  return {
    id: item.id,
    character: item.characters || '?',
    reading: item.primaryReading || '',
    meaning: item.primaryMeaning,
    answers: readings,
  };
}

export default function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);

  const [items, setItems] = useState<ReviewItemUI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [answerState, setAnswerState] = useState<'hidden' | 'correct' | 'wrong'>('hidden');
  const [isComplete, setIsComplete] = useState(false);
  const [mode] = useState<SessionMode>('review');

  // Load review items on mount
  useEffect(() => {
    const loadItems = async () => {
      try {
        const reviewItems = await getReviewQueue(10);
        const uiItems = reviewItems.map(mapToUI);
        setItems(uiItems);
      } catch (error) {
        console.error('Failed to load review items:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, []);

  const currentItem = items[currentIndex];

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
    if (items.length > 0) {
      progress.value = withTiming((currentIndex / items.length) * 100, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      });
    }
  }, [currentIndex, items.length]);

  const handleSubmit = async () => {
    if (!currentItem || answerState !== 'hidden') return;

    const normalized = inputValue.trim().toLowerCase();
    // Check if answer matches any accepted reading (hiragana)
    const isCorrect = currentItem.answers.some(
      answer => answer.toLowerCase() === normalized ||
      // Also check romaji conversion (simplified)
      answer === normalized
    );

    // Update database
    try {
      await updateAfterReview(currentItem.id, isCorrect);
    } catch (error) {
      console.error('Failed to update review:', error);
    }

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
    if (currentIndex >= items.length - 1) {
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

  // Loading state
  if (isLoading) {
    return (
      <LiquidBackground>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.accent} />
          <Text fontSize="$4" color="$textSecondary" marginTop={16}>
            Loading reviews...
          </Text>
        </YStack>
      </LiquidBackground>
    );
  }

  // No items available
  if (items.length === 0) {
    return (
      <LiquidBackground>
        <YStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          paddingHorizontal={24}
        >
          <Text fontSize={32} fontWeight="$1" color="$textPrimary" marginBottom={8}>
            No Reviews
          </Text>
          <Text fontSize="$5" color="$textSecondary" marginBottom={32}>
            Come back later
          </Text>
          <Pressable onPress={handleClose}>
            <YStack
              backgroundColor="$textPrimary"
              paddingHorizontal={32}
              paddingVertical={12}
              borderRadius={24}
            >
              <Text color="#000000" fontWeight="$5">
                Back
              </Text>
            </YStack>
          </Pressable>
        </YStack>
      </LiquidBackground>
    );
  }

  if (isComplete) {
    return (
      <LiquidBackground>
        <YStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          paddingHorizontal={24}
        >
          <Text fontSize={32} fontWeight="$1" color="$textPrimary" marginBottom={8}>
            Complete
          </Text>
          <Text fontSize="$5" color="$textSecondary" marginBottom={32}>
            {items.length} items reviewed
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
                {currentIndex + 1} / {items.length}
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
