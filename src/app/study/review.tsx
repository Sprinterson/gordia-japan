/**
 * Review Session - Focus Mode
 *
 * Inspiration: Bunpro App - Absolute sobriety. Black and White.
 * The interface disappears. Just the user and the language.
 */

import React, { useEffect, useRef, useState } from 'react';
import { TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { X } from '@tamagui/lucide-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { colors } from '@/theme/colors';
import { getReviewQueue, updateAfterReview } from '@/services/sync/wanikaniSync';
import { ReviewItem } from '@/database/models';
import { compareReading, compareMeaning, toHiragana } from '@/shared/utils/japanese';

// Question type for review
type QuestionType = 'meaning' | 'reading';

// Review question interface for UI
interface ReviewQuestion {
  id: string;
  itemId: string;
  character: string;
  questionType: QuestionType;
  answers: string[]; // All accepted answers
  correctAnswer: string; // Primary answer to show on error
}

// Mode type - will come from navigation params later
type SessionMode = 'review' | 'learn';

// Convert DB items to question array (2 questions per item: meaning + reading)
function generateQuestions(items: ReviewItem[]): ReviewQuestion[] {
  const questions: ReviewQuestion[] = [];

  for (const item of items) {
    let meanings: string[] = [];
    let readings: string[] = [];

    try {
      const payload = JSON.parse(item.dataPayloadString);

      // Extract meanings
      if (payload.meanings) {
        meanings = payload.meanings
          .filter((m: any) => m.accepted_answer !== false)
          .map((m: any) => m.meaning.toLowerCase());
      }

      // Extract readings (hiragana)
      if (payload.readings) {
        readings = payload.readings
          .filter((r: any) => r.accepted_answer !== false)
          .map((r: any) => r.reading);
      }
    } catch {
      meanings = [item.primaryMeaning.toLowerCase()];
      readings = [item.primaryReading || ''];
    }

    // Add meaning question
    if (meanings.length > 0) {
      questions.push({
        id: `${item.id}-meaning`,
        itemId: item.id,
        character: item.characters || '?',
        questionType: 'meaning',
        answers: meanings,
        correctAnswer: item.primaryMeaning,
      });
    }

    // Add reading question (only for kanji and vocabulary with readings)
    if (readings.length > 0 && readings[0] !== '') {
      questions.push({
        id: `${item.id}-reading`,
        itemId: item.id,
        character: item.characters || '?',
        questionType: 'reading',
        answers: readings,
        correctAnswer: item.primaryReading || '',
      });
    }
  }

  // Shuffle questions to mix meaning/reading and different items
  return shuffleArray(questions);
}

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [displayValue, setDisplayValue] = useState(''); // For live hiragana conversion
  const [answerState, setAnswerState] = useState<'hidden' | 'correct' | 'wrong'>('hidden');
  const [isComplete, setIsComplete] = useState(false);
  const [mode] = useState<SessionMode>('review');

  // Handle input change with live conversion for readings
  const handleInputChange = (text: string) => {
    setInputValue(text);

    // Live convert to hiragana for reading questions
    if (currentQuestion?.questionType === 'reading') {
      setDisplayValue(toHiragana(text));
    } else {
      setDisplayValue(text);
    }
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Load review items on mount
  useEffect(() => {
    const loadItems = async () => {
      try {
        const reviewItems = await getReviewQueue(10);
        const generatedQuestions = generateQuestions(reviewItems);
        setQuestions(generatedQuestions);
      } catch (error) {
        console.error('Failed to load review items:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, []);

  const currentQuestion = questions[currentIndex];

  // Get input color based on state
  const getInputColor = () => {
    if (answerState === 'correct') return colors.inputCorrect;
    if (answerState === 'wrong') return colors.inputError;
    // Different default color for meaning vs reading
    return currentQuestion?.questionType === 'reading'
      ? colors.inputDefault  // Sky blue for reading
      : '#FFFFFF';           // White for meaning
  };

  // Animations
  const progress = useSharedValue(0);
  const characterOpacity = useSharedValue(1);
  const characterX = useSharedValue(0);
  const characterScale = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const cursorOpacity = useSharedValue(1);

  // Cursor blink animation
  useEffect(() => {
    const interval = setInterval(() => {
      cursorOpacity.value = withTiming(cursorOpacity.value === 1 ? 0 : 1, { duration: 100 });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Update progress bar
  useEffect(() => {
    if (questions.length > 0) {
      progress.value = withTiming((currentIndex / questions.length) * 100, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      });
    }
  }, [currentIndex, questions.length]);

  const handleSubmit = async () => {
    if (!currentQuestion || answerState !== 'hidden') return;

    const userInput = inputValue.trim();

    // Check answer based on question type
    let isCorrect = false;
    if (currentQuestion.questionType === 'reading') {
      // Convert romaji to hiragana and compare
      isCorrect = currentQuestion.answers.some(answer =>
        compareReading(userInput, answer)
      );
    } else {
      // Case-insensitive meaning comparison
      isCorrect = currentQuestion.answers.some(answer =>
        compareMeaning(userInput, answer)
      );
    }

    // Update database with question type
    try {
      await updateAfterReview(currentQuestion.itemId, isCorrect, currentQuestion.questionType);
    } catch (error) {
      console.error('Failed to update review:', error);
    }

    if (isCorrect) {
      // Success feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAnswerState('correct');

      // Slide out animation
      characterOpacity.value = withTiming(0, { duration: 200 });
      characterX.value = withTiming(-100, { duration: 300 });

      timeoutRef.current = setTimeout(() => {
        goToNext();
      }, 500);
    } else {
      // Error feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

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
      timeoutRef.current = setTimeout(() => {
        goToNext();
      }, 2000);
    }
  };

  const goToNext = () => {
    if (currentIndex >= questions.length - 1) {
      setIsComplete(true);
      return;
    }

    // Reset for next question
    setInputValue('');
    setDisplayValue('');
    setAnswerState('hidden');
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

  // Get current text color based on answer state
  const getTextColor = () => {
    if (answerState === 'correct') return colors.success;
    if (answerState === 'wrong') return colors.error;
    return colors.textPrimary;
  };

  const cursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
  }));

  // Get placeholder text based on question type
  const getPlaceholder = () => {
    if (!currentQuestion) return '';
    return currentQuestion.questionType === 'reading' ? 'かな' : 'meaning';
  };

  // Get question type label
  const getQuestionTypeLabel = () => {
    if (!currentQuestion) return '';
    return currentQuestion.questionType === 'reading' ? 'READING' : 'MEANING';
  };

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
  if (questions.length === 0) {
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
            {questions.length} questions reviewed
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

              {/* Question type badge */}
              <YStack
                backgroundColor={currentQuestion.questionType === 'reading'
                  ? 'rgba(135, 206, 235, 0.15)'  // Sky blue tint for reading
                  : 'rgba(255, 255, 255, 0.08)'   // White tint for meaning
                }
                paddingHorizontal={12}
                paddingVertical={4}
                borderRadius={12}
              >
                <Text
                  fontSize={11}
                  letterSpacing={2}
                  color={currentQuestion.questionType === 'reading'
                    ? colors.inputDefault  // Sky blue for reading
                    : '$textPrimary'       // White for meaning
                  }
                  textTransform="uppercase"
                  fontWeight="$5"
                >
                  {getQuestionTypeLabel()}
                </Text>
              </YStack>

              <Text fontSize="$3" color="$textSecondary">
                {currentIndex + 1} / {questions.length}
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
                  {currentQuestion.character}
                </Animated.Text>

                {/* Question hint - Hidden until answered */}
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
                    {currentQuestion.correctAnswer}
                  </Text>
                )}

                {/* Liquid Input Display - Tap to focus */}
                <Pressable onPress={() => inputRef.current?.focus()}>
                  <YStack alignItems="center" gap={8}>
                    <XStack alignItems="center" minHeight={40}>
                      {displayValue ? (
                        <Text fontSize={24} color={getInputColor()}>
                          {displayValue}
                        </Text>
                      ) : (
                        <Text fontSize={24} color={colors.textMuted}>
                          {getPlaceholder()}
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

                {/* Show correct answer on error */}
                {answerState === 'wrong' && (
                  <YStack marginTop={24} alignItems="center">
                    <Text fontSize="$3" color="$textMuted" marginBottom={4}>
                      {currentQuestion.questionType === 'reading'
                        ? 'Correct reading'
                        : 'Correct meaning'}
                    </Text>
                    <Text fontSize="$5" color={colors.error}>
                      {currentQuestion.correctAnswer}
                    </Text>
                  </YStack>
                )}
              </YStack>
            </YStack>

            {/* Hidden input - no autoFocus, user taps to activate */}
            <TextInput
              ref={inputRef}
              value={inputValue}
              onChangeText={handleInputChange}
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
