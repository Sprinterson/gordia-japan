/**
 * ActivityHeatmap - GitHub/Bunpro style activity grid
 */

import React from 'react';
import { YStack, XStack, Text } from 'tamagui';
import { colors } from '@/theme/colors';

interface ActivityHeatmapProps {
  data: number[]; // Array of 30 values (0-4 intensity)
}

const DAYS = 30;
const COLS = 6;

export const ActivityHeatmap = ({ data }: ActivityHeatmapProps): JSX.Element => {
  // Ensure we have 30 days of data
  const normalizedData = Array.from({ length: DAYS }, (_, i) => data[i] || 0);

  // Split into rows
  const rows: number[][] = [];
  for (let i = 0; i < normalizedData.length; i += COLS) {
    rows.push(normalizedData.slice(i, i + COLS));
  }

  const getColor = (intensity: number): string => {
    if (intensity === 0) return colors.surface;
    if (intensity === 1) return 'rgba(94, 106, 210, 0.3)';
    if (intensity === 2) return 'rgba(94, 106, 210, 0.5)';
    if (intensity === 3) return 'rgba(94, 106, 210, 0.7)';
    return colors.accent; // intensity >= 4
  };

  return (
    <YStack gap={12}>
      <Text
        fontSize="$1"
        letterSpacing={2}
        color="$textSecondary"
        textTransform="uppercase"
      >
        LAST 30 DAYS
      </Text>
      <YStack gap={4}>
        {rows.map((row, rowIndex) => (
          <XStack key={rowIndex} gap={4}>
            {row.map((intensity, colIndex) => (
              <YStack
                key={colIndex}
                width={16}
                height={16}
                borderRadius={4}
                backgroundColor={getColor(intensity)}
              />
            ))}
          </XStack>
        ))}
      </YStack>
    </YStack>
  );
};

export default ActivityHeatmap;
