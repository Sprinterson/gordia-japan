/**
 * Home - Le Hub Zen
 */

import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { ReviewTriggerCard } from '@/features/dashboard/components/ReviewTriggerCard';
import { QuickStatCard } from '@/features/dashboard/components/QuickStatCard';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  // Mock data - will be replaced with real data from WatermelonDB
  const reviewCount = 42;
  const todayProgress = '8/15';
  const streak = 7;

  const handleStartReview = () => {
    router.push('/study/review');
  };

  return (
    <LiquidBackground>
      <YStack
        flex={1}
        paddingTop={insets.top + 24}
        paddingHorizontal={24}
        paddingBottom={insets.bottom + 100}
        gap={24}
      >
        {/* Header */}
        <YStack gap={4}>
          <Text fontSize="$4" color="$textSecondary">
            Bonjour,
          </Text>
          <Text fontSize="$8" fontWeight="$7" color="$textPrimary">
            Apprenant
          </Text>
        </YStack>

        {/* Review Trigger - Main CTA */}
        <ReviewTriggerCard count={reviewCount} onStart={handleStartReview} />

        {/* Quick Stats */}
        <XStack gap={16}>
          <QuickStatCard
            label="TODAY"
            value={todayProgress}
            subtitle="reviews done"
          />
          <QuickStatCard
            label="STREAK"
            value={streak}
            subtitle="days"
          />
        </XStack>
      </YStack>
    </LiquidBackground>
  );
}
