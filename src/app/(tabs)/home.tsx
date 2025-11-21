/**
 * Home - Le Hub Zen
 */

import { useEffect, useState, useCallback } from 'react';
import { ScrollView, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { ZenLiquidBackground } from '@/shared/components/ui/ZenLiquidBackground';
import { ReviewTriggerCard } from '@/features/dashboard/components/ReviewTriggerCard';
import { QuickStatCard } from '@/features/dashboard/components/QuickStatCard';
import { EmptyState } from '@/shared/components/EmptyState';
import { syncWaniKani, getReviewCount } from '@/services/sync/wanikaniSync';
import { hasApiKeys, getApiKey } from '@/services/auth/storage';
import * as wanikani from '@/services/api/wanikani';
import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { colors } from '@/theme/colors';
import { Settings } from '@tamagui/lucide-icons';
import { handleError, showSuccessToast } from '@/utils/errors';
import { haptics } from '@/shared/utils/haptics';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  const [reviewCount, setReviewCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasNoApiKey, setHasNoApiKey] = useState(false);
  const [username, setUsername] = useState<string>('');
  const [todayProgress, setTodayProgress] = useState('0/0');
  const [streak, setStreak] = useState(0);

  // Sync function - reusable for initial load and refresh
  const performSync = useCallback(
    async (showRefresh = false, forceFullSync = false) => {
      const keys = await hasApiKeys();

      if (!keys.wanikani) {
        setHasNoApiKey(true);
        return;
      }

      setHasNoApiKey(false);

      if (showRefresh) {
        setIsRefreshing(true);
      } else {
        setIsSyncing(true);
      }

      try {
        // Sync WaniKani (incremental by default, full if forced)
        await syncWaniKani(forceFullSync);
        const wkCount = await getReviewCount();
        setReviewCount(wkCount);

        // Show success toast on manual refresh
        if (showRefresh) {
          showSuccessToast('Synced', 'Your data is up to date');
        }
      } catch (error) {
        handleError(error, 'Sync');
      } finally {
        setIsSyncing(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  // Sync on mount
  useEffect(() => {
    performSync();
  }, [performSync]);

  // Refresh when screen comes into focus (e.g., after review or settings)
  useFocusEffect(
    useCallback(() => {
      const refreshState = async () => {
        const keys = await hasApiKeys();
        if (!keys.wanikani) {
          setHasNoApiKey(true);
          return;
        }
        setHasNoApiKey(false);

        try {
          const apiKey = await getApiKey('wanikani');
          if (apiKey) {
            const user = await wanikani.fetchUser(apiKey);
            setUsername(user.username);
          }

          const count = await getReviewCount();
          setReviewCount(count);

          const reviewItems = database.get<ReviewItem>('review_items');
          const todayStartOfDay = new Date();
          todayStartOfDay.setHours(0, 0, 0, 0);
          const todayStartOfDayMs = todayStartOfDay.getTime();

          const todayReviews = await reviewItems
            .query(
              Q.where('source', 'wanikani'),
              Q.where('last_reviewed_at', Q.gte(todayStartOfDayMs))
            )
            .fetch();

          setTodayProgress(
            `${todayReviews.length}/${todayReviews.length + count}`
          );

          if (todayReviews.length > 0) {
            const uniqueDays = new Set(
              todayReviews.map((r) => {
                const reviewDate = new Date(r.lastReviewedAt || 0);
                reviewDate.setHours(0, 0, 0, 0);
                return reviewDate.getTime();
              })
            );
            setStreak(uniqueDays.size);
          } else {
            setStreak(0);
          }
        } catch (error) {
          handleError(error, 'Home');
        }
      };
      refreshState();
    }, [])
  );

  // Pull-to-refresh handler
  const handleRefresh = useCallback(() => {
    haptics.medium();
    performSync(true);
  }, [performSync]);

  const handleStartReview = () => {
    if (reviewCount > 0) {
      router.push('/study/review');
    }
  };

  // Show empty state if no API key configured
  if (hasNoApiKey) {
    return (
      <ZenLiquidBackground accentColor={colors.home}>
        <EmptyState
          icon={
            <Settings
              color={colors.textMuted}
              size={48}
              accessibilityLabel='Settings icon'
            />
          }
          title='Connect Your Account'
          description='Add your WaniKani API key in Settings to start syncing your reviews and lessons.'
          actionLabel='Go to Settings'
          onAction={() => router.push('/(tabs)/settings')}
        />
      </ZenLiquidBackground>
    );
  }

  return (
    <ZenLiquidBackground accentColor={colors.home}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 100,
          gap: 24,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        {/* Header */}
        <YStack gap={4}>
          <Text fontSize='$4' color='$textSecondary'>
            こんにちは
          </Text>
          <Text fontSize='$8' fontWeight='$7' color='$textPrimary'>
            {username || 'Apprenant'}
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
            label='TODAY'
            value={todayProgress}
            subtitle='reviews done'
          />
          <QuickStatCard label='STREAK' value={streak} subtitle='days' />
        </XStack>
      </ScrollView>
    </ZenLiquidBackground>
  );
}
