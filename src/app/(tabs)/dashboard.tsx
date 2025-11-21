/**
 * Dashboard - WaniKani Stats
 */

import { useEffect, useState, useCallback } from 'react';
import { ScrollView, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ZenLiquidBackground } from '@/shared/components/ui/ZenLiquidBackground';
import { LiquidCard } from '@/shared/components/ui';
import { QuickStatCard } from '@/features/dashboard/components/QuickStatCard';
import { Skeleton } from '@/shared/components/Skeleton';
import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import * as wanikani from '@/services/api/wanikani';
import { getApiKey } from '@/services/auth/storage';
import { colors } from '@/theme/colors';
import { handleError, showSuccessToast } from '@/utils/errors';
import { SRS_STAGE_NAMES } from '@/constants/srs';
import { haptics } from '@/shared/utils/haptics';

interface SRSDistribution {
  apprentice: number;
  guru: number;
  master: number;
  enlightened: number;
  burned: number;
}

interface DashboardStats {
  level: number;
  totalItems: number;
  kanjiCount: number;
  vocabCount: number;
  radicalCount: number;
  srsDistribution: SRSDistribution;
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      // Fetch user level from WaniKani API
      const apiKey = await getApiKey('wanikani');
      let userLevel = 1;
      if (apiKey) {
        const user = await wanikani.fetchUser(apiKey);
        userLevel = user.level;
      }

      // Query local DB for stats
      const reviewItems = database.get<ReviewItem>('review_items');
      const allItems = await reviewItems
        .query(Q.where('is_unlocked', true))
        .fetch();

      // Count by type
      const kanjiCount = allItems.filter(
        (item) => item.subjectType === 'kanji'
      ).length;
      const vocabCount = allItems.filter(
        (item) => item.subjectType === 'vocabulary'
      ).length;
      const radicalCount = allItems.filter(
        (item) => item.subjectType === 'radical'
      ).length;

      // SRS distribution
      const srsDistribution: SRSDistribution = {
        apprentice: allItems.filter(
          (item) => item.srsStage >= 1 && item.srsStage <= 4
        ).length,
        guru: allItems.filter(
          (item) => item.srsStage >= 5 && item.srsStage <= 6
        ).length,
        master: allItems.filter((item) => item.srsStage === 7).length,
        enlightened: allItems.filter((item) => item.srsStage === 8).length,
        burned: allItems.filter((item) => item.srsStage === 9).length,
      };

      setStats({
        level: userLevel,
        totalItems: allItems.length,
        kanjiCount,
        vocabCount,
        radicalCount,
        srsDistribution,
      });

      if (showRefresh) {
        showSuccessToast('Refreshed', 'Dashboard updated');
      }
    } catch (error) {
      handleError(error, 'Dashboard');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [fetchStats])
  );

  const handleRefresh = useCallback(() => {
    haptics.medium();
    fetchStats(true);
  }, [fetchStats]);

  return (
    <ZenLiquidBackground accentColor={colors.home}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 120,
          gap: 24,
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
        <Text
          fontSize='$1'
          letterSpacing={2}
          color='$textSecondary'
          textTransform='uppercase'
        >
          WANIKANI STATS
        </Text>

        {/* Level & Total Items */}
        <XStack gap={16}>
          {isLoading ? (
            <>
              <Skeleton width={100} height={80} />
              <Skeleton width={100} height={80} />
            </>
          ) : (
            <>
              <QuickStatCard
                label='LEVEL'
                value={stats?.level ?? '-'}
                subtitle='WaniKani'
              />
              <QuickStatCard
                label='ITEMS'
                value={stats?.totalItems ?? 0}
                subtitle='unlocked'
              />
            </>
          )}
        </XStack>

        {/* SRS Distribution */}
        <LiquidCard padding={20}>
          <YStack gap={16}>
            <Text
              fontSize='$1'
              letterSpacing={2}
              color='$textSecondary'
              textTransform='uppercase'
            >
              SRS STAGES
            </Text>
            {isLoading ? (
              <Skeleton width='100%' height={120} />
            ) : (
              <YStack gap={12}>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$4' color='$textPrimary'>
                    Apprentice
                  </Text>
                  <Text
                    fontSize='$6'
                    fontWeight='$6'
                    color={colors.srsApprentice}
                  >
                    {stats?.srsDistribution.apprentice ?? 0}
                  </Text>
                </XStack>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$4' color='$textPrimary'>
                    Guru
                  </Text>
                  <Text fontSize='$6' fontWeight='$6' color={colors.srsGuru}>
                    {stats?.srsDistribution.guru ?? 0}
                  </Text>
                </XStack>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$4' color='$textPrimary'>
                    Master
                  </Text>
                  <Text fontSize='$6' fontWeight='$6' color={colors.srsMaster}>
                    {stats?.srsDistribution.master ?? 0}
                  </Text>
                </XStack>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$4' color='$textPrimary'>
                    Enlightened
                  </Text>
                  <Text
                    fontSize='$6'
                    fontWeight='$6'
                    color={colors.srsEnlightened}
                  >
                    {stats?.srsDistribution.enlightened ?? 0}
                  </Text>
                </XStack>
                <XStack justifyContent='space-between' alignItems='center'>
                  <Text fontSize='$4' color='$textPrimary'>
                    Burned
                  </Text>
                  <Text fontSize='$6' fontWeight='$6' color={colors.srsBurned}>
                    {stats?.srsDistribution.burned ?? 0}
                  </Text>
                </XStack>
              </YStack>
            )}
          </YStack>
        </LiquidCard>

        {/* Item Types */}
        <YStack gap={16}>
          <Text
            fontSize='$1'
            letterSpacing={2}
            color='$textSecondary'
            textTransform='uppercase'
          >
            BY TYPE
          </Text>
          <XStack gap={16}>
            <LiquidCard padding={16} style={{ flex: 1 }}>
              <YStack gap={8}>
                <Text
                  fontSize='$1'
                  letterSpacing={2}
                  color='$textSecondary'
                  textTransform='uppercase'
                >
                  RADICALS
                </Text>
                {isLoading ? (
                  <Skeleton width={60} height={40} />
                ) : (
                  <Text fontSize={36} fontWeight='$1' color='#87CEEB'>
                    {stats?.radicalCount ?? 0}
                  </Text>
                )}
              </YStack>
            </LiquidCard>
            <LiquidCard padding={16} style={{ flex: 1 }}>
              <YStack gap={8}>
                <Text
                  fontSize='$1'
                  letterSpacing={2}
                  color='$textSecondary'
                  textTransform='uppercase'
                >
                  KANJI
                </Text>
                {isLoading ? (
                  <Skeleton width={60} height={40} />
                ) : (
                  <Text fontSize={36} fontWeight='$1' color='#FF4136'>
                    {stats?.kanjiCount ?? 0}
                  </Text>
                )}
              </YStack>
            </LiquidCard>
          </XStack>
          <LiquidCard padding={16}>
            <YStack gap={8}>
              <Text
                fontSize='$1'
                letterSpacing={2}
                color='$textSecondary'
                textTransform='uppercase'
              >
                VOCABULARY
              </Text>
              {isLoading ? (
                <Skeleton width={80} height={40} />
              ) : (
                <Text fontSize={36} fontWeight='$1' color='#9333EA'>
                  {stats?.vocabCount ?? 0}
                </Text>
              )}
            </YStack>
          </LiquidCard>
        </YStack>
      </ScrollView>
    </ZenLiquidBackground>
  );
}
