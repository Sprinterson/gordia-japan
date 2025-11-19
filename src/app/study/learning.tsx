/**
 * Learning - Nouvelles leçons
 */

import { YStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';

export default function LearningScreen() {
  const insets = useSafeAreaInsets();

  return (
    <LiquidBackground>
      <YStack
        flex={1}
        paddingTop={insets.top + 24}
        paddingHorizontal={24}
        paddingBottom={insets.bottom + 24}
      >
        <Text
          fontSize="$1"
          letterSpacing={2}
          color="$textSecondary"
          textTransform="uppercase"
        >
          LEARNING
        </Text>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <Text fontSize="$9" fontWeight="$3" color="$textPrimary">
            Lessons
          </Text>
          <Text fontSize="$5" color="$textSecondary" marginTop={16}>
            Placeholder - Nouvelles leçons
          </Text>
        </YStack>
      </YStack>
    </LiquidBackground>
  );
}
