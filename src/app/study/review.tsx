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
import { findGrammarInSentence, GrammarPattern } from '@/data/grammarPatterns';

// Review item interface for UI (double input: reading + meaning)
interface ReviewQuestion {
  id: string;
  itemId: string;
  character: string;
  subjectType: string;
  // Reading answers (hiragana)
  readingAnswers: string[];
  correctReading: string;
  // Meaning answers (english)
  meaningAnswers: string[];
  correctMeaning: string;
  // Context sentence (optional)
  contextSentence?: {
    ja: string;
    en: string;
  };
  // Detected grammar patterns in context sentence
  grammarMatches?: Array<{
    pattern: GrammarPattern;
    match: string;
    index: number;
  }>;
}

// Mode type - will come from navigation params later
type SessionMode = 'review' | 'learn';

// Convert DB items to question array (1 question per item with double input)
function generateQuestions(items: ReviewItem[]): ReviewQuestion[] {
  const questions: ReviewQuestion[] = [];

  for (const item of items) {
    let meanings: string[] = [];
    let readings: string[] = [];
    let contextSentence: { ja: string; en: string } | undefined;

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

      // Extract context sentence (pick first one for now)
      if (payload.context_sentences && payload.context_sentences.length > 0) {
        const sentence = payload.context_sentences[0];
        contextSentence = {
          ja: sentence.ja,
          en: sentence.en,
        };
      }
    } catch {
      meanings = [item.primaryMeaning.toLowerCase()];
      readings = [item.primaryReading || ''];
    }

    // Detect grammar patterns in context sentence (default to N3 level)
    let grammarMatches: Array<{ pattern: GrammarPattern; match: string; index: number }> | undefined;
    if (contextSentence) {
      grammarMatches = findGrammarInSentence(contextSentence.ja, 'N3');
      // Limit to top 3 most relevant matches
      if (grammarMatches.length > 3) {
        grammarMatches = grammarMatches.slice(0, 3);
      }
    }

    // Only add if we have at least meanings
    if (meanings.length > 0) {
      questions.push({
        id: item.id,
        itemId: item.id,
        character: item.characters || '?',
        subjectType: item.subjectType,
        readingAnswers: readings.filter(r => r !== ''),
        correctReading: item.primaryReading || '',
        meaningAnswers: meanings,
        correctMeaning: item.primaryMeaning,
        contextSentence,
        grammarMatches,
      });
    }
  }

  // Shuffle questions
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
  const readingInputRef = useRef<TextInput>(null);
  const meaningInputRef = useRef<TextInput>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Double input states
  const [readingInput, setReadingInput] = useState('');
  const [readingDisplay, setReadingDisplay] = useState(''); // For live hiragana conversion
  const [meaningInput, setMeaningInput] = useState('');

  // Answer states for each input
  const [readingState, setReadingState] = useState<'hidden' | 'correct' | 'wrong'>('hidden');
  const [meaningState, setMeaningState] = useState<'hidden' | 'correct' | 'wrong'>('hidden');

  const [isComplete, setIsComplete] = useState(false);
  const [mode] = useState<SessionMode>('review');
  const [activeInput, setActiveInput] = useState<'reading' | 'meaning'>('reading');

  // Handle reading input change with live hiragana conversion
  const handleReadingChange = (text: string) => {
    setReadingInput(text);
    setReadingDisplay(toHiragana(text));
  };

  // Handle meaning input change
  const handleMeaningChange = (text: string) => {
    setMeaningInput(text);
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

  // Check if item has reading (kanji/vocab have readings, radicals don't)
  const hasReading = currentQuestion?.readingAnswers?.length > 0;

  // Get input color based on state
  const getReadingInputColor = () => {
    if (readingState === 'correct') return colors.success;
    if (readingState === 'wrong') return colors.error;
    return colors.inputDefault; // Sky blue for reading
  };

  const getMeaningInputColor = () => {
    if (meaningState === 'correct') return colors.success;
    if (meaningState === 'wrong') return colors.error;
    return '#FFFFFF'; // White for meaning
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
    if (!currentQuestion) return;
    // Don't submit if already showing results
    if (readingState !== 'hidden' || meaningState !== 'hidden') return;

    // Validate reading (if applicable)
    let isReadingCorrect = true;
    if (hasReading) {
      isReadingCorrect = currentQuestion.readingAnswers.some(answer =>
        compareReading(readingInput, answer)
      );
      setReadingState(isReadingCorrect ? 'correct' : 'wrong');
    }

    // Validate meaning
    const isMeaningCorrect = currentQuestion.meaningAnswers.some(answer =>
      compareMeaning(meaningInput, answer)
    );
    setMeaningState(isMeaningCorrect ? 'correct' : 'wrong');

    // Overall result
    const isFullyCorrect = isReadingCorrect && isMeaningCorrect;

    // Update database - update both reading and meaning
    try {
      if (hasReading) {
        await updateAfterReview(currentQuestion.itemId, isReadingCorrect, 'reading');
      }
      await updateAfterReview(currentQuestion.itemId, isMeaningCorrect, 'meaning');
    } catch (error) {
      console.error('Failed to update review:', error);
    }

    if (isFullyCorrect) {
      // Success feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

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

      // Auto advance after showing answer
      timeoutRef.current = setTimeout(() => {
        goToNext();
      }, 2500);
    }
  };

  const goToNext = () => {
    if (currentIndex >= questions.length - 1) {
      setIsComplete(true);
      return;
    }

    // Reset for next question
    setReadingInput('');
    setReadingDisplay('');
    setMeaningInput('');
    setReadingState('hidden');
    setMeaningState('hidden');
    setActiveInput('reading');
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

  // Get character color based on overall result
  const getTextColor = () => {
    const hasResult = readingState !== 'hidden' || meaningState !== 'hidden';
    if (!hasResult) return colors.textPrimary;

    const isFullyCorrect = (readingState === 'correct' || !hasReading) && meaningState === 'correct';
    return isFullyCorrect ? colors.success : colors.error;
  };

  const cursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
  }));

  // Focus on the correct input when switching
  const focusReading = () => {
    setActiveInput('reading');
    readingInputRef.current?.focus();
  };

  const focusMeaning = () => {
    setActiveInput('meaning');
    meaningInputRef.current?.focus();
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

              {/* Subject type badge */}
              <YStack
                backgroundColor="rgba(255, 255, 255, 0.08)"
                paddingHorizontal={12}
                paddingVertical={4}
                borderRadius={12}
              >
                <Text
                  fontSize={11}
                  letterSpacing={2}
                  color="$textPrimary"
                  textTransform="uppercase"
                  fontWeight="$5"
                >
                  {currentQuestion.subjectType}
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
                      marginBottom: currentQuestion.contextSentence ? 16 : 32,
                    },
                    characterStyle,
                  ]}
                >
                  {currentQuestion.character}
                </Animated.Text>

                {/* Context Sentence (if available) */}
                {currentQuestion.contextSentence && (
                  <YStack
                    marginBottom={24}
                    paddingHorizontal={16}
                    paddingVertical={12}
                    backgroundColor="rgba(255, 255, 255, 0.03)"
                    borderRadius={12}
                    maxWidth={320}
                  >
                    <Text
                      fontSize="$4"
                      color="$textPrimary"
                      textAlign="center"
                      lineHeight={24}
                    >
                      {currentQuestion.contextSentence.ja}
                    </Text>
                    <Text
                      fontSize="$3"
                      color="$textMuted"
                      textAlign="center"
                      marginTop={8}
                    >
                      {currentQuestion.contextSentence.en}
                    </Text>

                    {/* Grammar patterns detected */}
                    {currentQuestion.grammarMatches && currentQuestion.grammarMatches.length > 0 && (
                      <XStack
                        marginTop={12}
                        paddingTop={12}
                        borderTopWidth={1}
                        borderTopColor="rgba(255, 255, 255, 0.1)"
                        flexWrap="wrap"
                        justifyContent="center"
                        gap={8}
                      >
                        {currentQuestion.grammarMatches.map((gm, idx) => (
                          <YStack
                            key={idx}
                            backgroundColor="rgba(135, 206, 235, 0.15)"
                            paddingHorizontal={8}
                            paddingVertical={4}
                            borderRadius={8}
                          >
                            <Text fontSize={11} color={colors.inputDefault} fontWeight="$5">
                              {gm.pattern.name}
                            </Text>
                            <Text fontSize={10} color="$textMuted">
                              {gm.pattern.meaning}
                            </Text>
                          </YStack>
                        ))}
                      </XStack>
                    )}
                  </YStack>
                )}

                {/* Double Input Area */}
                <YStack gap={24} width="100%" maxWidth={300}>
                  {/* Reading Input (if applicable) */}
                  {hasReading && (
                    <YStack gap={8}>
                      <Text fontSize="$2" color="$textMuted" textTransform="uppercase" letterSpacing={1}>
                        Reading
                      </Text>
                      <Pressable onPress={focusReading}>
                        <XStack
                          backgroundColor={activeInput === 'reading' ? 'rgba(135, 206, 235, 0.1)' : 'transparent'}
                          borderRadius={12}
                          padding={12}
                          borderWidth={1}
                          borderColor={readingState !== 'hidden' ? getReadingInputColor() : (activeInput === 'reading' ? colors.inputDefault : colors.border)}
                          alignItems="center"
                          minHeight={48}
                        >
                          {readingDisplay ? (
                            <Text fontSize={20} color={getReadingInputColor()}>
                              {readingDisplay}
                            </Text>
                          ) : (
                            <Text fontSize={20} color={colors.textMuted}>
                              かな
                            </Text>
                          )}
                          {activeInput === 'reading' && readingState === 'hidden' && (
                            <Animated.View
                              style={[
                                {
                                  width: 2,
                                  height: 24,
                                  backgroundColor: colors.inputDefault,
                                  marginLeft: 2,
                                },
                                cursorStyle,
                              ]}
                            />
                          )}
                        </XStack>
                      </Pressable>
                      {/* Show correct reading on error */}
                      {readingState === 'wrong' && (
                        <Text fontSize="$3" color={colors.error}>
                          → {currentQuestion.correctReading}
                        </Text>
                      )}
                    </YStack>
                  )}

                  {/* Meaning Input */}
                  <YStack gap={8}>
                    <Text fontSize="$2" color="$textMuted" textTransform="uppercase" letterSpacing={1}>
                      Meaning
                    </Text>
                    <Pressable onPress={focusMeaning}>
                      <XStack
                        backgroundColor={activeInput === 'meaning' ? 'rgba(255, 255, 255, 0.05)' : 'transparent'}
                        borderRadius={12}
                        padding={12}
                        borderWidth={1}
                        borderColor={meaningState !== 'hidden' ? getMeaningInputColor() : (activeInput === 'meaning' ? '#FFFFFF' : colors.border)}
                        alignItems="center"
                        minHeight={48}
                      >
                        {meaningInput ? (
                          <Text fontSize={20} color={getMeaningInputColor()}>
                            {meaningInput}
                          </Text>
                        ) : (
                          <Text fontSize={20} color={colors.textMuted}>
                            meaning
                          </Text>
                        )}
                        {activeInput === 'meaning' && meaningState === 'hidden' && (
                          <Animated.View
                            style={[
                              {
                                width: 2,
                                height: 24,
                                backgroundColor: '#FFFFFF',
                                marginLeft: 2,
                              },
                              cursorStyle,
                            ]}
                          />
                        )}
                      </XStack>
                    </Pressable>
                    {/* Show correct meaning on error */}
                    {meaningState === 'wrong' && (
                      <Text fontSize="$3" color={colors.error}>
                        → {currentQuestion.correctMeaning}
                      </Text>
                    )}
                  </YStack>
                </YStack>
              </YStack>
            </YStack>

            {/* Hidden inputs - user taps to activate */}
            <TextInput
              ref={readingInputRef}
              value={readingInput}
              onChangeText={handleReadingChange}
              onSubmitEditing={() => {
                // Move to meaning input on submit
                focusMeaning();
              }}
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
            <TextInput
              ref={meaningInputRef}
              value={meaningInput}
              onChangeText={handleMeaningChange}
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
