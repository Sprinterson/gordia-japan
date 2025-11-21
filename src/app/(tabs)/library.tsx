/**
 * Library - Dictionnaire / Recherche
 */

import { ZenLiquidBackground } from '@/shared/components/ui/ZenLiquidBackground';
import { EmptyState } from '@/shared/components/EmptyState';
import { BookOpen } from '@tamagui/lucide-icons';
import { colors } from '@/theme/colors';

export default function LibraryScreen() {
  return (
    <ZenLiquidBackground accentColor={colors.home}>
      <EmptyState
        icon={<BookOpen color={colors.textMuted} size={48} />}
        title="Library Coming Soon"
        description="Search through your vocabulary, kanji, and grammar. Browse by level, category, or SRS stage."
      />
    </ZenLiquidBackground>
  );
}
