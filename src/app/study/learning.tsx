/**
 * Learning - Nouvelles leçons
 */

import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { EmptyState } from '@/shared/components/EmptyState';
import { GraduationCap } from '@tamagui/lucide-icons';
import { colors } from '@/theme/colors';

export default function LearningScreen() {
  return (
    <LiquidBackground>
      <EmptyState
        icon={<GraduationCap color={colors.textMuted} size={48} />}
        title="Lessons Coming Soon"
        description="Learn new vocabulary, kanji, and grammar with interactive lessons. Complete lessons to unlock reviews."
      />
    </LiquidBackground>
  );
}
