import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from '@tamagui/lucide-icons';
import { Text, YStack, XStack } from 'tamagui';

const mockItems = [
  { id: '1', character: '水', label: 'Kanji • Vocabulary', answer: 'mizu' },
  { id: '2', character: '猫', label: 'Vocabulary', answer: 'neko' },
  { id: '3', character: 'です', label: 'Grammar', answer: 'desu' },
];

export const SessionScreen = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [caretVisible, setCaretVisible] = useState(true);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const inputRef = useRef<TextInput>(null);

  const currentItem = mockItems[currentIndex];
  const isCompleted = currentIndex >= mockItems.length;
  const progress = (currentIndex / mockItems.length) * 100;

  useEffect(() => {
    const interval = setInterval(() => {
      setCaretVisible((prev) => !prev);
    }, 600);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex]);

  const handleSubmit = () => {
    if (!currentItem) return;
    const normalized = inputValue.trim().toLowerCase();
    if (normalized === currentItem.answer) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setInputValue('');
        setCurrentIndex((prev) => Math.min(prev + 1, mockItems.length));
        fadeAnim.setValue(1);
      });
    }
  };

  const displayText = useMemo(() => {
    if (inputValue.length === 0) {
      return 'Commencez à taper…';
    }
    return inputValue;
  }, [inputValue]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        keyboardVerticalOffset={40}
      >
        <YStack flex={1}>
          <XStack alignItems="center" paddingHorizontal={24} paddingBottom={12}>
            <X color="rgba(255,255,255,0.4)" size={20} />
          </XStack>
          <YStack height={2} backgroundColor="#202024">
            <Animated.View
              style={[
                styles.progressBar,
                { width: `${progress}%`, opacity: progress === 0 ? 0 : 1 },
              ]}
            />
          </YStack>

          <YStack flex={1} justifyContent="center" alignItems="center" paddingHorizontal={24}>
            {isCompleted ? (
              <Text style={styles.completedText}>Session terminée. Respirez.</Text>
            ) : (
              <Animated.View style={{ alignItems: 'center', opacity: fadeAnim }}>
                <Text style={styles.kanji}>{currentItem.character}</Text>
                <Text style={styles.label}>{currentItem.label}</Text>

                <YStack alignItems="center" marginTop={32}>
                  <Text style={styles.inputPreview}>
                    {displayText}
                    {inputValue.length > 0 && caretVisible && <Text style={styles.caret}>|</Text>}
                  </Text>
                </YStack>
              </Animated.View>
            )}
          </YStack>

          <TextInput
            ref={inputRef}
            value={inputValue}
            onChangeText={setInputValue}
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            placeholder=""
            style={styles.hiddenInput}
            onSubmitEditing={handleSubmit}
            blurOnSubmit={false}
          />
        </YStack>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#121214',
  },
  container: {
    flex: 1,
    backgroundColor: '#121214',
  },
  progressBar: {
    height: 2,
    backgroundColor: '#FFFFFF',
  },
  kanji: {
    color: '#FFFFFF',
    fontSize: 120,
    fontWeight: '700',
    textAlign: 'center',
  },
  label: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  inputPreview: {
    color: '#E3F2FD',
    fontSize: 32,
    textAlign: 'center',
  },
  caret: {
    color: '#E3F2FD',
    fontSize: 32,
  },
  completedText: {
    color: '#FFFFFF',
    fontSize: 24,
    textAlign: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
});

