/**
 * Library - Dictionnaire / Recherche
 */

import { YStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();

  return (
    <LiquidBackground>
      <YStack
        flex={1}
        paddingTop={insets.top + 24}
        paddingHorizontal={24}
        paddingBottom={insets.bottom + 100}
      >
        <Text
          fontSize="$1"
          letterSpacing={2}
          color="$textSecondary"
          textTransform="uppercase"
        >
          LIBRARY
        </Text>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <Text fontSize="$9" fontWeight="$3" color="$textPrimary">
            Search
          </Text>
        </YStack>
      </YStack>
    </LiquidBackground>
  );
}
