/**
 * Review Session - Focus Mode
 *
 * Inspiration: Minimalist review flow
 * The interface disappears. Just the user and the language.
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  TextInput,
  Pressable,
  ActivityIndicator,
  Keyboard,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Dimensions,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputSubmitEditingEventData,
} from 'react-native';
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
import { haptics } from '@/shared/utils/haptics';
import { ZenLiquidBackground } from '@/shared/components/ui/ZenLiquidBackground';
import { LiquidCard, LiquidButton, Badge } from '@/shared/components/ui';
import { colors, radii } from '@/theme/colors';
import { LAYOUT, Z_INDEX, TOUCH_TARGET } from '@/constants/layout';
import {
  getReviewQueue,
  submitCompleteReview,
} from '@/services/sync/wanikaniSync';
import { ReviewItem } from '@/database/models';
import {
  compareReading,
  compareMeaning,
  toHiragana,
} from '@/shared/utils/japanese';
import {
  findGrammarInSentence,
  GrammarPattern,
  GrammarExplanation,
} from '@/data/grammarPatterns';
import { segmentSentence } from '@/shared/utils/sentenceHighlight';
import { getGrammarExplanation } from '@/services/grammar/explanationService';
import { logger } from '@/utils/logger';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { REVIEW_BATCH_SIZE, SRS_STAGE_NAMES } from '@/constants/srs';
import { MAX_GRAMMAR_HIGHLIGHTS } from '@/constants/grammar';
import { ANIMATION_SCALES } from '@/constants/animations';

// Review item interface for UI (double input: reading + meaning)
interface ReviewQuestion {
  id: string;
  itemId: string;
  character: string;
  subjectType: string;
  level: number; // WaniKani level
  srsStage: number; // SRS stage (0-9)
  // Reading answers (hiragana)
  readingAnswers: string[];
  correctReading: string;
  // Meaning answers (english)
  meaningAnswers: string[];
  correctMeaning: string;
  // Mnemonics from WaniKani
  meaningMnemonic?: string;
  readingMnemonic?: string;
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

// Convert DB items to question array (1 question per item with double input)
function generateQuestions(items: ReviewItem[]): ReviewQuestion[] {
  const questions: ReviewQuestion[] = [];

  for (const item of items) {
    let meanings: string[] = [];
    let readings: string[] = [];
    let contextSentence: { ja: string; en: string } | undefined;
    let meaningMnemonic: string | undefined;
    let readingMnemonic: string | undefined;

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

      // Extract mnemonics
      meaningMnemonic = payload.meaning_mnemonic;
      readingMnemonic = payload.reading_mnemonic;
    } catch {
      meanings = [item.primaryMeaning.toLowerCase()];
      readings = [item.primaryReading || ''];
    }

    // Detect grammar patterns in context sentence (default to N3 level)
    let grammarMatches:
      | Array<{ pattern: GrammarPattern; match: string; index: number }>
      | undefined;
    if (contextSentence) {
      grammarMatches = findGrammarInSentence(contextSentence.ja, 'N3');
      // Limit to top most relevant matches
      if (grammarMatches.length > MAX_GRAMMAR_HIGHLIGHTS) {
        grammarMatches = grammarMatches.slice(0, MAX_GRAMMAR_HIGHLIGHTS);
      }
    }

    // Only add if we have at least meanings
    if (meanings.length > 0) {
      logger.debug(
        'ReviewScreen',
        `Item ${item.characters}: srsStage=${item.srsStage}, level=${item.level}, type=${item.subjectType}`
      );
      questions.push({
        id: item.id,
        itemId: item.id,
        character: item.characters || '?',
        subjectType: item.subjectType,
        level: item.level,
        srsStage: item.srsStage,
        readingAnswers: readings.filter((r) => r !== ''),
        correctReading: item.primaryReading || '',
        meaningAnswers: meanings,
        correctMeaning: item.primaryMeaning,
        meaningMnemonic,
        readingMnemonic,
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

function ReviewScreenContent() {
  const insets = useSafeAreaInsets();
  const readingInputRef = useRef<TextInput>(null);
  const meaningInputRef = useRef<TextInput>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewedItemIds] = useState<Set<string>>(new Set());

  // Double input states
  const [readingInput, setReadingInput] = useState('');
  const [meaningInput, setMeaningInput] = useState('');

  // Answer states for each input
  const [readingState, setReadingState] = useState<
    'hidden' | 'correct' | 'wrong'
  >('hidden');
  const [meaningState, setMeaningState] = useState<
    'hidden' | 'correct' | 'wrong'
  >('hidden');

  // Track errors for this review session
  const [readingAttempts, setReadingAttempts] = useState(0);
  const [meaningAttempts, setMeaningAttempts] = useState(0);

  const [isComplete, setIsComplete] = useState(false);
  const [activeInput, setActiveInput] = useState<'reading' | 'meaning'>(
    'meaning'
  );
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarPattern | null>(
    null
  );
  const [grammarExplanation, setGrammarExplanation] =
    useState<GrammarExplanation | null>(null);
  const [loadingGrammar, setLoadingGrammar] = useState(false);
  const [showAnswerPanel, setShowAnswerPanel] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [sentenceExpanded, setSentenceExpanded] = useState(false);
  const [sentenceNeedsTruncation, setSentenceNeedsTruncation] = useState(false);

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  const isTablet = screenWidth >= LAYOUT.TABLET_BREAKPOINT;
  const [contentHeight, setContentHeight] = useState(
    screenHeight * LAYOUT.REVIEW_CONTENT_HEIGHT_RATIO
  );

  const triggerShakeAnimation = () => {
    shakeX.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
  };

  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        const keyboardHeight = e.endCoordinates.height;
        const availableHeight =
          screenHeight - LAYOUT.REVIEW_HEADER_HEIGHT - keyboardHeight;
        setContentHeight(availableHeight);
      }
    );

    return () => {
      keyboardShowListener.remove();
    };
  }, []);

  // Compute hiragana display in real-time
  const readingDisplay = toHiragana(readingInput);

  // Handle reading input change
  const handleReadingChange = (text: string) => {
    setReadingInput(text);
  };

  const handleMeaningChange = (text: string) => {
    setMeaningInput(text);
  };

  useEffect(() => {
    // Si les deux réponses sont correctes, remettre les deux inputs à la même apparence
    const itemHasReading =
      currentQuestion?.readingAnswers &&
      currentQuestion.readingAnswers.length > 0;
    const bothCorrect =
      (readingState === 'correct' || !itemHasReading) &&
      meaningState === 'correct';

    if (bothCorrect) {
      readingInputScale.value = withTiming(1, { duration: 250 });
      readingInputOpacity.value = withTiming(1, { duration: 250 });
      meaningInputScale.value = withTiming(1, { duration: 250 });
      meaningInputOpacity.value = withTiming(1, { duration: 250 });
    } else if (activeInput === 'reading') {
      readingInputScale.value = withTiming(ANIMATION_SCALES.INPUT_ACTIVE, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
      readingInputOpacity.value = withTiming(1, { duration: 250 });
      meaningInputScale.value = withTiming(ANIMATION_SCALES.INPUT_INACTIVE, {
        duration: 250,
      });
      meaningInputOpacity.value = withTiming(
        ANIMATION_SCALES.OPACITY_INACTIVE,
        { duration: 250 }
      );
    } else if (activeInput === 'meaning') {
      meaningInputScale.value = withTiming(ANIMATION_SCALES.INPUT_ACTIVE, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
      meaningInputOpacity.value = withTiming(1, { duration: 250 });
      readingInputScale.value = withTiming(ANIMATION_SCALES.INPUT_INACTIVE, {
        duration: 250,
      });
      readingInputOpacity.value = withTiming(
        ANIMATION_SCALES.OPACITY_INACTIVE,
        { duration: 250 }
      );
    }
  }, [activeInput, readingState, meaningState, currentQuestion]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Fetch grammar explanation when grammar is selected
  useEffect(() => {
    if (selectedGrammar) {
      setLoadingGrammar(true);
      setGrammarExplanation(null);
      getGrammarExplanation(selectedGrammar.name, selectedGrammar.level)
        .then((explanation) => {
          setGrammarExplanation(explanation);
        })
        .finally(() => {
          setLoadingGrammar(false);
        });
    }
  }, [selectedGrammar]);

  useEffect(() => {
    const loadItems = async () => {
      try {
        const reviewItems = await getReviewQueue(REVIEW_BATCH_SIZE);

        // Filter out items already reviewed in this session
        const filteredItems = reviewItems.filter(
          (item) => !reviewedItemIds.has(item.id)
        );

        if (filteredItems.length === 0) {
          logger.info(
            'ReviewScreen',
            'No new items in queue (all already reviewed in session)'
          );
          setIsComplete(true);
          setIsLoading(false);
          return;
        }

        const generatedQuestions = generateQuestions(filteredItems);
        setQuestions(generatedQuestions);

        logger.info(
          'ReviewScreen',
          `Loaded ${filteredItems.length} items (filtered from ${reviewItems.length})`
        );
      } catch (error) {
        logger.error('ReviewScreen', 'Failed to load review items', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, [reviewedItemIds]);

  const currentQuestion = questions[currentIndex] || null;

  // Check if item has reading (kanji/vocab have readings, radicals don't)
  const hasReading =
    currentQuestion?.readingAnswers &&
    currentQuestion.readingAnswers.length > 0;

  // Get background accent color based on subject type (WaniKani style)
  const backgroundAccent = useMemo(() => {
    if (!currentQuestion) return colors.background;

    const accentColor = (() => {
      switch (currentQuestion.subjectType) {
        case 'radical':
          return colors.radical;
        case 'kanji':
          return colors.kanji;
        case 'vocabulary':
          return colors.vocabulary;
        default:
          return colors.background;
      }
    })();

    logger.info(
      'ReviewScreen',
      `🎨 ${currentQuestion.subjectType} → ${accentColor}`
    );
    return accentColor;
  }, [currentQuestion?.subjectType]);

  // Get input color based on state
  const getReadingInputColor = () => {
    if (readingState === 'correct') return colors.success;
    if (readingState === 'wrong') return colors.error;
    if (activeInput === 'reading') return colors.inputDefault;
    return colors.inputInactive;
  };

  const getMeaningInputColor = () => {
    if (meaningState === 'correct') return colors.success;
    if (meaningState === 'wrong') return colors.error;
    if (activeInput === 'meaning') return colors.inputDefault;
    return colors.inputInactive;
  };

  const progress = useSharedValue(0);
  const progressGlow = useSharedValue(0.6);
  const characterOpacity = useSharedValue(1);
  const characterX = useSharedValue(0);
  const characterScale = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const cursorOpacity = useSharedValue(1);
  const readingInputScale = useSharedValue(1);
  const readingInputOpacity = useSharedValue(0.5);
  const meaningInputScale = useSharedValue(1);
  const meaningInputOpacity = useSharedValue(1);

  // Cursor blink animation
  useEffect(() => {
    const interval = setInterval(() => {
      cursorOpacity.value = withTiming(cursorOpacity.value === 1 ? 0 : 1, {
        duration: 100,
      });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Progress bar subtle pulse animation
  useEffect(() => {
    const pulse = () => {
      progressGlow.value = withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.6, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      );
    };

    pulse();
    const interval = setInterval(pulse, 4000);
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

  const handleSubmit = async (submitEvent: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => {
    if (!currentQuestion) return;

    const submittedText = submitEvent.nativeEvent.text || '';

    if (activeInput === 'meaning' && meaningState !== 'correct') {
      const meaningCorrect = currentQuestion.meaningAnswers.some((a) =>
        compareMeaning(submittedText, a)
      );

      if (!meaningCorrect) {
        setMeaningState('wrong');
        setMeaningAttempts(meaningAttempts + 1);
        await haptics.heavy();
        triggerShakeAnimation();
        Keyboard.dismiss();
        setShowAnswerPanel(true);
        return;
      }

      setMeaningState('correct');
      await haptics.medium();

      if (hasReading) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setActiveInput('reading');
        requestAnimationFrame(() => {
          readingInputRef.current?.focus();
        });
        return;
      }

      Keyboard.dismiss();
    }

    if (activeInput === 'reading' && readingState !== 'correct') {
      const readingCorrect = currentQuestion.readingAnswers.some((a) =>
        compareReading(submittedText, a)
      );

      if (!readingCorrect) {
        setReadingState('wrong');
        setReadingAttempts(readingAttempts + 1);
        await haptics.heavy();
        triggerShakeAnimation();
        Keyboard.dismiss();
        setShowAnswerPanel(true);
        return;
      }

      setReadingState('correct');
      await haptics.medium();
      Keyboard.dismiss();
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    await haptics.medium();

    try {
      await submitCompleteReview(
        currentQuestion.itemId,
        meaningAttempts,
        hasReading ? readingAttempts : 0
      );

      reviewedItemIds.add(currentQuestion.itemId);
      logger.debug(
        'ReviewScreen',
        `✅ Marked item ${currentQuestion.itemId} as reviewed (correct)`
      );
    } catch (error) {
      logger.error('ReviewScreen', 'Failed to submit review', error);
    }

    characterOpacity.value = withTiming(0, { duration: 200 });
    characterX.value = withTiming(-100, { duration: 300 });

    timeoutRef.current = setTimeout(() => {
      goToNext();
    }, 500);
  };

  const handleContinueAfterError = async () => {
    if (currentQuestion) {
      try {
        await submitCompleteReview(
          currentQuestion.itemId,
          meaningAttempts,
          hasReading ? readingAttempts : 0
        );

        reviewedItemIds.add(currentQuestion.itemId);

        setQuestions((prev) =>
          prev.filter((q) => q.itemId !== currentQuestion.itemId)
        );
        setCurrentIndex((prev) => Math.max(0, prev - 1));

        logger.info(
          'ReviewScreen',
          `❌ Item removed from session: ${currentQuestion.itemId}`
        );
      } catch (error) {
        logger.error('ReviewScreen', 'Failed to submit review', error);
      }
    }

    setShowAnswerPanel(false);
    goToNext();
  };

  const goToNext = () => {
    if (currentIndex >= questions.length - 1) {
      setIsComplete(true);
      return;
    }

    setReadingInput('');
    setMeaningInput('');
    setReadingState('hidden');
    setMeaningState('hidden');
    setReadingAttempts(0);
    setMeaningAttempts(0);
    setActiveInput('meaning'); // Always start with meaning now
    setSelectedGrammar(null);
    setShowAnswerPanel(false);
    setShowTranslation(false);
    setSentenceExpanded(false);
    setSentenceNeedsTruncation(false);
    characterOpacity.value = 1;
    characterX.value = 0;
    characterScale.value = 1;
    readingInputScale.value = 1;
    readingInputOpacity.value = 0.5;
    meaningInputScale.value = 1;
    meaningInputOpacity.value = 1;

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    // Always focus meaning first (radicals or kanji/vocab)
    requestAnimationFrame(() => {
      meaningInputRef.current?.focus();
    });
  };

  const handleClose = () => {
    router.back();
  };

  // Animated styles
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const progressGlowStyle = useAnimatedStyle(() => ({
    opacity: progressGlow.value,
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
    // Show error only if user made a mistake
    if (meaningState === 'wrong' || readingState === 'wrong') {
      return colors.error;
    }

    // Show success only when everything is validated correctly
    const isFullyCorrect =
      meaningState === 'correct' &&
      (readingState === 'correct' || !hasReading);

    return isFullyCorrect ? colors.success : colors.textPrimary;
  };

  const cursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
  }));

  const readingInputStyle = useAnimatedStyle(() => ({
    transform: [{ scale: readingInputScale.value }],
    opacity: readingInputOpacity.value,
  }));

  const meaningInputStyle = useAnimatedStyle(() => ({
    transform: [{ scale: meaningInputScale.value }],
    opacity: meaningInputOpacity.value,
  }));

  const highlightedSentence = useMemo(() => {
    if (!currentQuestion?.contextSentence) return null;
    return segmentSentence(
      currentQuestion.contextSentence.ja,
      currentQuestion.character,
      currentQuestion.grammarMatches || []
    );
  }, [currentQuestion]);

  const renderHighlightedSentence = () => {
    if (!highlightedSentence) return null;

    return (
      <Text
        fontSize={isTablet ? 32 : 24}
        lineHeight={isTablet ? 48 : 38}
        textAlign='center'
        numberOfLines={sentenceExpanded ? undefined : 3}
        ellipsizeMode='tail'
        onTextLayout={(e) => {
          if (e.nativeEvent.lines.length > 3) {
            setSentenceNeedsTruncation(true);
          }
        }}
      >
        {highlightedSentence.map((seg, i) => {
          if (seg.type === 'vocab') {
            return (
              <Text
                key={i}
                color={colors.inputDefault}
                fontWeight='$6'
                fontSize={isTablet ? 32 : 24}
              >
                {seg.text}
              </Text>
            );
          } else if (seg.type === 'grammar' && seg.grammar) {
            return (
              <Text
                key={i}
                color={colors.grammar}
                fontWeight='$5'
                fontSize={isTablet ? 32 : 24}
                onPress={() => {
                  haptics.light();
                  Keyboard.dismiss();
                  setSelectedGrammar(seg.grammar!);
                }}
              >
                {seg.text}
              </Text>
            );
          }
          return (
            <Text
              key={i}
              color='$textSecondary'
              fontSize={isTablet ? 32 : 24}
            >
              {seg.text}
            </Text>
          );
        })}
      </Text>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <ZenLiquidBackground accentColor={colors.background}>
        <YStack flex={1} justifyContent='center' alignItems='center'>
          <ActivityIndicator size='large' color={colors.accent} />
          <Text fontSize='$4' color='$textSecondary' marginTop={16}>
            Loading reviews...
          </Text>
        </YStack>
      </ZenLiquidBackground>
    );
  }

  // No items available
  if (questions.length === 0) {
    return (
      <ZenLiquidBackground accentColor={colors.background}>
        <YStack
          flex={1}
          justifyContent='center'
          alignItems='center'
          paddingHorizontal={24}
        >
          <Text
            fontSize={32}
            fontWeight='$1'
            color='$textPrimary'
            marginBottom={8}
          >
            No Reviews
          </Text>
          <Text fontSize='$5' color='$textSecondary' marginBottom={32}>
            Come back later
          </Text>
          <LiquidButton onPress={handleClose} variant="secondary">
            Back
          </LiquidButton>
        </YStack>
      </ZenLiquidBackground>
    );
  }

  if (isComplete) {
    return (
      <ZenLiquidBackground accentColor={colors.background}>
        <YStack
          flex={1}
          justifyContent='center'
          alignItems='center'
          paddingHorizontal={24}
        >
          <Text
            fontSize={32}
            fontWeight='$1'
            color='$textPrimary'
            marginBottom={8}
          >
            Complete
          </Text>
          <Text fontSize='$5' color='$textSecondary' marginBottom={32}>
            {questions.length} questions reviewed
          </Text>
          <LiquidButton onPress={handleClose} variant="secondary">
            Done
          </LiquidButton>
        </YStack>
      </ZenLiquidBackground>
    );
  }

  return (
    <ZenLiquidBackground accentColor={backgroundAccent}>
      <YStack flex={1} position="relative">
        {/* Header */}
        <XStack
          paddingTop={insets.top + 12}
          paddingHorizontal={24}
          paddingBottom={12}
          justifyContent='space-between'
          alignItems='center'
        >
          <Pressable onPress={handleClose} hitSlop={20}>
            <X color={colors.textSecondary} size={24} />
          </Pressable>

          {/* Subject type badge */}
          {currentQuestion && (
            <Badge
              variant={
                currentQuestion.subjectType === 'radical'
                  ? 'radical'
                  : currentQuestion.subjectType === 'kanji'
                  ? 'kanji'
                  : currentQuestion.subjectType === 'vocabulary'
                  ? 'vocabulary'
                  : 'neutral'
              }
              glass
            >
              {currentQuestion.subjectType}
            </Badge>
          )}

          <Text fontSize='$3' color='$textSecondary'>
            {currentIndex + 1} / {questions.length}
          </Text>
        </XStack>

        {/* Progress bar - 1px avec glow luminescent */}
        <YStack height={1} backgroundColor={colors.surface} position='relative'>
          {/* Glow layer - blurred background */}
          <Animated.View
            style={[
              {
                position: 'absolute',
                height: 3,
                top: -1,
                left: 0,
                backgroundColor: colors.inputDefault,
                opacity: 0.4,
                shadowColor: colors.inputDefault,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 4,
                elevation: 8,
                zIndex: Z_INDEX.PROGRESS_BAR,
              },
              progressStyle,
              progressGlowStyle,
            ]}
          />
          {/* Main bar */}
          <Animated.View
            style={[
              {
                height: 1,
                backgroundColor: colors.inputDefault,
                zIndex: Z_INDEX.PROGRESS_BAR,
              },
              progressStyle,
            ]}
          />
        </YStack>

        <Pressable onPress={() => Keyboard.dismiss()} style={{ flex: 1 }}>
          <YStack
            height={contentHeight}
            paddingHorizontal={24}
            justifyContent='center'
            alignItems='center'
          >
            <YStack
              width='100%'
              maxWidth={isTablet ? 700 : 500}
              alignItems='center'
              gap={isTablet ? 24 : 16}
            >
              {/* Question Content */}
              {currentQuestion && currentQuestion.contextSentence ? (
                <YStack alignItems='center' gap={8} paddingHorizontal={16}>
                  <Pressable
                    onPress={() => setShowTranslation(!showTranslation)}
                    hitSlop={TOUCH_TARGET.HIT_SLOP_MEDIUM}
                  >
                    <Animated.View style={characterStyle}>
                      {renderHighlightedSentence()}
                    </Animated.View>
                  </Pressable>
                  {showTranslation && currentQuestion.contextSentence.en && (
                    <Text
                      fontSize='$2'
                      color='$textMuted'
                      textAlign='center'
                      lineHeight={18}
                    >
                      {currentQuestion.contextSentence.en}
                    </Text>
                  )}
                  {sentenceNeedsTruncation && (
                    <Pressable
                      onPress={() => setSentenceExpanded(!sentenceExpanded)}
                      hitSlop={TOUCH_TARGET.HIT_SLOP_MEDIUM}
                    >
                      <Text
                        fontSize='$2'
                        color='$textMuted'
                        textAlign='center'
                        textDecorationLine='underline'
                      >
                        {sentenceExpanded ? 'Show Less' : 'Show More'}
                      </Text>
                    </Pressable>
                  )}
                </YStack>
              ) : currentQuestion ? (
                <Animated.Text
                  style={[
                    {
                      fontSize: isTablet ? 80 : 52,
                      fontWeight: '100',
                      color: getTextColor(),
                      letterSpacing: 4,
                      textAlign: 'center',
                      marginBottom: 12,
                    },
                    characterStyle,
                  ]}
                >
                  {currentQuestion.character}
                </Animated.Text>
              ) : null}

              {/* Inputs Container */}
              <YStack gap={20} width='100%' alignItems='center' marginTop={12}>
                {/* MEANING INPUT (now first) */}
                <Animated.View
                  style={[
                    { width: '100%', alignItems: 'center' },
                    meaningInputStyle,
                  ]}
                >
                  <Text
                    fontSize={10}
                    letterSpacing={4}
                    color={colors.textSecondary}
                    textTransform='uppercase'
                    marginBottom={8}
                    opacity={0.6}
                  >
                    MEANING
                  </Text>

                  <YStack
                    minHeight={60}
                    justifyContent='center'
                    alignItems='center'
                    position='relative'
                    width='100%'
                    maxWidth={200}
                    borderBottomWidth={1}
                    borderBottomColor={
                      activeInput === 'meaning'
                        ? colors.inputBorderActive
                        : 'rgba(255, 255, 255, 0.15)'
                    }
                    paddingHorizontal={16}
                    paddingVertical={8}
                    style={{
                      boxShadow:
                        meaningState === 'correct' || activeInput === 'meaning'
                          ? `0 2px 12px ${colors.inputBorderActive}`
                          : 'none',
                    }}
                  >
                    <Text
                      fontSize={32}
                      fontWeight='300'
                      color={getMeaningInputColor()}
                      textAlign='center'
                      numberOfLines={2}
                      style={{
                        textShadowColor:
                          meaningState === 'correct' || activeInput === 'meaning'
                            ? colors.inputBorderActive
                            : 'transparent',
                        textShadowOffset: { width: 0, height: 0 },
                        textShadowRadius: meaningState === 'correct' || activeInput === 'meaning' ? 8 : 0,
                      }}
                    >
                      {meaningInput || ' '}
                    </Text>
                    <TextInput
                      ref={meaningInputRef}
                      value={meaningInput}
                      onChangeText={handleMeaningChange}
                      onSubmitEditing={(e) => handleSubmit(e)}
                      onFocus={() => {
                        setActiveInput('meaning');
                        setSelectedGrammar(null);
                      }}
                      autoFocus
                      autoCorrect={false}
                      autoCapitalize='none'
                      returnKeyType={hasReading ? 'next' : 'done'}
                      editable={meaningState !== 'correct'}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        fontSize: 32,
                        textAlign: 'center',
                      }}
                    />
                  </YStack>
                </Animated.View>

                {/* READING INPUT (now second, if exists) */}
                {hasReading && (
                  <Animated.View
                    style={[
                      { width: '100%', alignItems: 'center' },
                      readingInputStyle,
                    ]}
                  >
                    <Text
                      fontSize={10}
                      letterSpacing={4}
                      color={colors.textSecondary}
                      textTransform='uppercase'
                      marginBottom={8}
                      opacity={0.6}
                    >
                      READING
                    </Text>

                    <YStack
                      minHeight={60}
                      justifyContent='center'
                      alignItems='center'
                      position='relative'
                      width='100%'
                      maxWidth={200}
                      borderBottomWidth={1}
                      borderBottomColor={
                        activeInput === 'reading'
                          ? colors.inputBorderActive
                          : 'rgba(255, 255, 255, 0.15)'
                      }
                      paddingHorizontal={16}
                      paddingVertical={8}
                      style={{
                        boxShadow:
                          readingState === 'correct' || activeInput === 'reading'
                            ? `0 2px 12px ${colors.inputBorderActive}`
                            : 'none',
                      }}
                    >
                      <Text
                        fontSize={32}
                        fontWeight='300'
                        color={getReadingInputColor()}
                        textAlign='center'
                        numberOfLines={2}
                        style={{
                          textShadowColor:
                            readingState === 'correct' || activeInput === 'reading'
                              ? colors.inputBorderActive
                              : 'transparent',
                          textShadowOffset: { width: 0, height: 0 },
                          textShadowRadius:
                            readingState === 'correct' || activeInput === 'reading' ? 8 : 0,
                        }}
                      >
                        {readingDisplay || ' '}
                      </Text>
                      <TextInput
                        ref={readingInputRef}
                        value={readingInput}
                        onChangeText={handleReadingChange}
                        onSubmitEditing={(e) => handleSubmit(e)}
                        onFocus={() => {
                          setActiveInput('reading');
                          setSelectedGrammar(null);
                        }}
                        autoCorrect={false}
                        autoCapitalize='none'
                        returnKeyType='done'
                        editable={meaningState === 'correct' && readingState !== 'correct'}
                        style={{
                          position: 'absolute',
                          width: '100%',
                          height: '100%',
                          opacity: 0,
                          fontSize: 32,
                          textAlign: 'center',
                        }}
                      />
                    </YStack>
                  </Animated.View>
                )}
              </YStack>
            </YStack>
          </YStack>
        </Pressable>

        {/* Grammar explanation slide-in */}
        {selectedGrammar && !showAnswerPanel && (
          <Pressable
            onPress={() => setSelectedGrammar(null)}
            style={[
              StyleSheet.absoluteFill,
              {
                justifyContent: 'flex-end',
                zIndex: Z_INDEX.MODAL_BACKDROP,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
              },
            ]}
          >
            <LiquidCard
              borderRadius={24}
              padding={24}
              style={{ marginBottom: insets.bottom }}
            >
              <YStack gap={16}>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$6' fontWeight='$6' color={colors.grammar}>
                    {selectedGrammar.name}
                  </Text>
                  <Text
                    fontSize='$2'
                    color='$textMuted'
                    textTransform='uppercase'
                    letterSpacing={1}
                  >
                    {selectedGrammar.level}
                  </Text>
                </XStack>

                {loadingGrammar ? (
                  <YStack alignItems='center' paddingVertical={20}>
                    <ActivityIndicator size='small' color={colors.accent} />
                    <Text fontSize='$3' color='$textSecondary' marginTop={8}>
                      Loading explanation...
                    </Text>
                  </YStack>
                ) : grammarExplanation ? (
                  <>
                    {/* Structure */}
                    <Text
                      fontSize='$3'
                      color={colors.inputDefault}
                      fontFamily='$mono'
                    >
                      {grammarExplanation.structure}
                    </Text>

                    {/* Meaning */}
                    <Text fontSize='$4' color='$textPrimary' lineHeight={22}>
                      {grammarExplanation.meaning}
                    </Text>

                    {/* Example */}
                    {grammarExplanation.example && (
                      <YStack
                        gap={4}
                        backgroundColor='rgba(255, 255, 255, 0.05)'
                        padding={12}
                        borderRadius={8}
                        borderWidth={1}
                        borderColor='rgba(255, 255, 255, 0.1)'
                      >
                        <Text fontSize='$4' color='$textPrimary'>
                          {grammarExplanation.example}
                        </Text>
                        {grammarExplanation.exampleEn && (
                          <Text fontSize='$3' color='$textSecondary'>
                            {grammarExplanation.exampleEn}
                          </Text>
                        )}
                      </YStack>
                    )}

                    {/* Nuance */}
                    {grammarExplanation.nuance && (
                      <Text
                        fontSize='$3'
                        color='$textSecondary'
                        fontStyle='italic'
                      >
                        💡 {grammarExplanation.nuance}
                      </Text>
                    )}
                  </>
                ) : (
                  <Text fontSize='$3' color='$textSecondary'>
                    Configure AI API key in settings for explanations
                  </Text>
                )}

                <Text fontSize='$2' color='$textMuted' textAlign='center'>
                  Tap to dismiss
                </Text>
              </YStack>
            </LiquidCard>
          </Pressable>
        )}

        {/* Full answer panel - shown on error */}
        {showAnswerPanel && (
          <Pressable
            onPress={handleContinueAfterError}
            style={[
              StyleSheet.absoluteFill,
              {
                justifyContent: 'flex-end',
                zIndex: Z_INDEX.MODAL_BACKDROP,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
              },
            ]}
          >
            <YStack
              maxHeight={screenHeight * 0.7 - insets.bottom - 24}
              marginBottom={insets.bottom}
            >
              <LiquidCard
                borderRadius={24}
                padding={24}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ flexGrow: 1 }}
                  style={{ maxHeight: '100%' }}
                >
                  <YStack gap={20}>
                    {/* Header */}
                    <XStack justifyContent='space-between' alignItems='center'>
                      <Text fontSize='$7' fontWeight='$7' color='$textPrimary'>
                        {currentQuestion?.character}
                      </Text>
                      <YStack alignItems='flex-end' gap={4}>
                        <Text
                          fontSize='$3'
                          color={colors.error}
                          fontWeight='$7'
                          textTransform='uppercase'
                          letterSpacing={1}
                        >
                          {meaningState === 'wrong' ? '❌ MEANING' : '❌ READING'}
                        </Text>
                        <Text
                          fontSize='$2'
                          color={colors.error}
                          textTransform='uppercase'
                          letterSpacing={1}
                        >
                          Incorrect
                        </Text>
                        <Text
                          fontSize='$1'
                          color='$textMuted'
                          textTransform='uppercase'
                          letterSpacing={1}
                        >
                          {currentQuestion &&
                            (SRS_STAGE_NAMES[
                              (currentQuestion.srsStage ?? 0) as keyof typeof SRS_STAGE_NAMES
                            ] || 'Unknown')}
                        </Text>
                        <Text
                          fontSize='$1'
                          color='$textMuted'
                          textTransform='uppercase'
                          letterSpacing={1}
                        >
                          Level {currentQuestion?.level}
                        </Text>
                      </YStack>
                    </XStack>

                    {/* Correct answers */}
                    <YStack gap={12}>
                      {/* Reading */}
                      {hasReading && (
                        <YStack gap={4}>
                          <Text
                            fontSize='$1'
                            letterSpacing={2}
                            color={colors.inputDefault}
                            textTransform='uppercase'
                          >
                            READING
                          </Text>
                          <Text fontSize='$5' color='$textPrimary' fontWeight='$5'>
                            {currentQuestion?.correctReading}
                          </Text>
                        </YStack>
                      )}

                      {/* Meaning */}
                      <YStack gap={4}>
                        <Text
                          fontSize='$1'
                          letterSpacing={2}
                          color='$textSecondary'
                          textTransform='uppercase'
                        >
                          MEANING
                        </Text>
                        <Text fontSize='$5' color='$textPrimary' fontWeight='$5'>
                          {currentQuestion?.correctMeaning}
                        </Text>
                      </YStack>
                    </YStack>

                    {/* Mnemonics */}
                    {(currentQuestion?.meaningMnemonic ||
                      currentQuestion?.readingMnemonic) && (
                      <YStack gap={12}>
                        {currentQuestion?.meaningMnemonic && (
                          <YStack gap={4}>
                            <Text
                              fontSize='$1'
                              letterSpacing={2}
                              color='$textMuted'
                              textTransform='uppercase'
                            >
                              MEANING HINT
                            </Text>
                            <Text
                              fontSize='$3'
                              color='$textSecondary'
                              lineHeight={20}
                            >
                              {currentQuestion.meaningMnemonic.replace(
                                /<[^>]*>/g,
                                ''
                              )}
                            </Text>
                          </YStack>
                        )}

                        {currentQuestion?.readingMnemonic && (
                          <YStack gap={4}>
                            <Text
                              fontSize='$1'
                              letterSpacing={2}
                              color='$textMuted'
                              textTransform='uppercase'
                            >
                              READING HINT
                            </Text>
                            <Text
                              fontSize='$3'
                              color='$textSecondary'
                              lineHeight={20}
                            >
                              {currentQuestion.readingMnemonic.replace(
                                /<[^>]*>/g,
                                ''
                              )}
                            </Text>
                          </YStack>
                        )}
                      </YStack>
                    )}

                    {/* Context Sentence */}
                    {highlightedSentence && (
                      <YStack gap={8}>
                        <Text
                          fontSize='$1'
                          letterSpacing={2}
                          color='$textMuted'
                          textTransform='uppercase'
                        >
                          EXAMPLE
                        </Text>
                        <YStack gap={8}>
                          <Text fontSize='$4' lineHeight={24}>
                            {highlightedSentence.map((seg, i) => {
                              if (seg.type === 'vocab') {
                                return (
                                  <Text
                                    key={i}
                                    color={colors.inputDefault}
                                    fontWeight='$6'
                                    fontSize='$4'
                                  >
                                    {seg.text}
                                  </Text>
                                );
                              } else if (seg.type === 'grammar' && seg.grammar) {
                                return (
                                  <Text
                                    key={i}
                                    color={colors.grammar}
                                    fontWeight='$5'
                                    fontSize='$4'
                                    onPress={() => {
                                      haptics.light();
                                      setSelectedGrammar(seg.grammar!);
                                    }}
                                  >
                                    {seg.text}
                                  </Text>
                                );
                              }
                              return (
                                <Text
                                  key={i}
                                  color='$textPrimary'
                                  fontSize='$4'
                                >
                                  {seg.text}
                                </Text>
                              );
                            })}
                          </Text>
                          <Text
                            fontSize='$3'
                            color='$textSecondary'
                            lineHeight={20}
                          >
                            {currentQuestion?.contextSentence?.en}
                          </Text>
                        </YStack>
                      </YStack>
                    )}

                    {/* Continue button */}
                    <LiquidButton
                      onPress={handleContinueAfterError}
                      variant="primary"
                      fullWidth
                    >
                      Continue
                    </LiquidButton>
                  </YStack>
                </ScrollView>
              </LiquidCard>
            </YStack>
          </Pressable>
        )}
      </YStack>
    </ZenLiquidBackground>
  );
}

export default function ReviewScreen() {
  return (
    <ErrorBoundary
      onReset={() => logger.info('ReviewScreen', 'Error boundary reset')}
    >
      <ReviewScreenContent />
    </ErrorBoundary>
  );
}
