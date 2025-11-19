/**
 * Home - Le Hub Zen
 */

import { useEffect, useState } from 'react';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { ReviewTriggerCard } from '@/features/dashboard/components/ReviewTriggerCard';
import { QuickStatCard } from '@/features/dashboard/components/QuickStatCard';
import { syncWaniKani, getReviewCount } from '@/services/sync/wanikaniSync';
import { syncBunpro, getBunproReviewCount } from '@/services/sync/bunproSync';
import { hasApiKeys } from '@/services/auth/storage';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  const [reviewCount, setReviewCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [todayProgress] = useState('0/0'); // TODO: track daily progress
  const [streak] = useState(0); // TODO: calculate streak

  // Sync on mount if API keys exist
  useEffect(() => {
    const initSync = async () => {
      const keys = await hasApiKeys();

      if (!keys.wanikani && !keys.bunpro) {
        return;
      }

      setIsSyncing(true);
      try {
        // Sync both sources in parallel
        const syncPromises: Promise<any>[] = [];

        if (keys.wanikani) {
          syncPromises.push(syncWaniKani());
        }
        if (keys.bunpro) {
          syncPromises.push(syncBunpro());
        }

        await Promise.all(syncPromises);

        // Get combined review count
        const [wkCount, bpCount] = await Promise.all([
          keys.wanikani ? getReviewCount() : Promise.resolve(0),
          keys.bunpro ? getBunproReviewCount() : Promise.resolve(0),
        ]);

        setReviewCount(wkCount + bpCount);
      } catch (error) {
        console.error('Sync failed:', error);
      } finally {
        setIsSyncing(false);
      }
    };

    initSync();
  }, []);

  const handleStartReview = () => {
    if (reviewCount > 0) {
      router.push('/study/review');
    }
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
        <ReviewTriggerCard
          count={reviewCount}
          onStart={handleStartReview}
          isSyncing={isSyncing}
        />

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
