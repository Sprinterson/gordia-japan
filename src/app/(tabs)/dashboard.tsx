/**
 * Dashboard - Stats détaillées / Bento Grid
 */

import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { LiquidCard } from '@/shared/components/ui';
import { ProgressBar } from '@/features/dashboard/components/ProgressBar';
import { ActivityHeatmap } from '@/features/dashboard/components/ActivityHeatmap';
import { QuickStatCard } from '@/features/dashboard/components/QuickStatCard';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();

  // Mock data
  const jlptProgress = [
    { label: 'N5', value: 100, sublabel: '100%' },
    { label: 'N4', value: 75, sublabel: '75%' },
    { label: 'N3', value: 32, sublabel: '32%' },
    { label: 'N2', value: 0, sublabel: '0%' },
  ];

  const wanikaniLevel = 12;
  const accuracy = '94%';

  // Mock activity data (30 days, 0-4 intensity)
  const activityData = [
    3, 2, 4, 1, 0, 2,
    4, 3, 2, 1, 3, 4,
    2, 0, 1, 3, 4, 2,
    1, 2, 3, 4, 2, 1,
    3, 4, 2, 1, 3, 4,
  ];

  return (
    <LiquidBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 120,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text
          fontSize="$1"
          letterSpacing={2}
          color="$textSecondary"
          textTransform="uppercase"
        >
          DASHBOARD
        </Text>

        {/* Bento Grid Row 1 - Stats */}
        <XStack gap={16}>
          <QuickStatCard
            label="LEVEL"
            value={wanikaniLevel}
            subtitle="WaniKani"
          />
          <QuickStatCard
            label="ACCURACY"
            value={accuracy}
            subtitle="this week"
          />
        </XStack>

        {/* JLPT Progress */}
        <LiquidCard padding={20}>
          <YStack gap={16}>
            <Text
              fontSize="$1"
              letterSpacing={2}
              color="$textSecondary"
              textTransform="uppercase"
            >
              JLPT PROGRESS
            </Text>
            {jlptProgress.map((level) => (
              <ProgressBar
                key={level.label}
                label={level.label}
                value={level.value}
                sublabel={level.sublabel}
              />
            ))}
          </YStack>
        </LiquidCard>

        {/* Activity Heatmap */}
        <LiquidCard padding={20}>
          <ActivityHeatmap data={activityData} />
        </LiquidCard>

        {/* Bento Grid Row 2 - More stats */}
        <XStack gap={16}>
          <LiquidCard padding={16} style={{ flex: 1 }}>
            <YStack gap={8}>
              <Text
                fontSize="$1"
                letterSpacing={2}
                color="$textSecondary"
                textTransform="uppercase"
              >
                KANJI
              </Text>
              <Text fontSize={36} fontWeight="$1" color="$textPrimary">
                847
              </Text>
              <Text fontSize="$3" color="$textMuted">
                learned
              </Text>
            </YStack>
          </LiquidCard>
          <LiquidCard padding={16} style={{ flex: 1 }}>
            <YStack gap={8}>
              <Text
                fontSize="$1"
                letterSpacing={2}
                color="$textSecondary"
                textTransform="uppercase"
              >
                VOCAB
              </Text>
              <Text fontSize={36} fontWeight="$1" color="$textPrimary">
                2,134
              </Text>
              <Text fontSize="$3" color="$textMuted">
                learned
              </Text>
            </YStack>
          </LiquidCard>
        </XStack>
      </ScrollView>
    </LiquidBackground>
  );
}
