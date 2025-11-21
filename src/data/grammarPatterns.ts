/**
 * JLPT Grammar Patterns
 *
 * Simple regex patterns to detect grammar in sentences.
 * Detailed explanations are fetched from AI API.
 */

import { logger } from '@/utils/logger';

export interface GrammarPattern {
  id: string;
  pattern: string;      // Regex pattern to match
  name: string;         // Grammar point name
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
}

// Explanation fetched from API
export interface GrammarExplanation {
  name: string;
  meaning: string;
  structure: string;
  example: string;
  exampleEn: string;
  nuance?: string;
}

// Common JLPT grammar patterns (regex detection only)
// Explanations are fetched from AI API
export const grammarPatterns: GrammarPattern[] = [
  // ===== N5 Grammar =====
  { id: 'n5-desu', pattern: 'です', name: 'です', level: 'N5' },
  { id: 'n5-masu', pattern: 'ます', name: 'ます', level: 'N5' },
  { id: 'n5-te-iru', pattern: 'ている|ています', name: 'ている', level: 'N5' },
  { id: 'n5-te-form', pattern: '[っんいきしちりみびぴ]て|[えけせてねへめれげぜでべぺ]て', name: 'て form', level: 'N5' },
  { id: 'n5-tai', pattern: 'たい|たいです', name: 'たい', level: 'N5' },
  { id: 'n5-past', pattern: 'た$|ました', name: 'た/ました', level: 'N5' },
  { id: 'n5-ga-aru', pattern: 'がある|があります', name: 'がある', level: 'N5' },
  { id: 'n5-ga-iru', pattern: 'がいる|がいます', name: 'がいる', level: 'N5' },
  { id: 'n5-to', pattern: 'と[言思]', name: 'と (quotation)', level: 'N5' },
  { id: 'n5-no', pattern: 'のです|んです', name: 'のです', level: 'N5' },
  { id: 'n5-yo', pattern: 'よ$', name: 'よ', level: 'N5' },
  { id: 'n5-ne', pattern: 'ね$', name: 'ね', level: 'N5' },

  // ===== N4 Grammar =====
  { id: 'n4-tara', pattern: 'たら', name: 'たら', level: 'N4' },
  { id: 'n4-ba', pattern: 'れば|えば', name: 'ば', level: 'N4' },
  { id: 'n4-nara', pattern: 'なら', name: 'なら', level: 'N4' },
  { id: 'n4-te-oku', pattern: 'ておく|ておきます', name: 'ておく', level: 'N4' },
  { id: 'n4-te-shimau', pattern: 'てしまう|てしまいます|ちゃう|じゃう', name: 'てしまう', level: 'N4' },
  { id: 'n4-te-miru', pattern: 'てみる|てみます', name: 'てみる', level: 'N4' },
  { id: 'n4-te-ageru', pattern: 'てあげる|てあげます', name: 'てあげる', level: 'N4' },
  { id: 'n4-te-kureru', pattern: 'てくれる|てくれます', name: 'てくれる', level: 'N4' },
  { id: 'n4-te-morau', pattern: 'てもらう|てもらいます', name: 'てもらう', level: 'N4' },
  { id: 'n4-you-ni', pattern: 'ようになる|ようにする', name: 'ようになる/する', level: 'N4' },
  { id: 'n4-sou-desu', pattern: 'そうです', name: 'そうです', level: 'N4' },
  { id: 'n4-rashii', pattern: 'らしい', name: 'らしい', level: 'N4' },
  { id: 'n4-te-kuru', pattern: 'てくる|てきます', name: 'てくる', level: 'N4' },
  { id: 'n4-te-iku', pattern: 'ていく|ていきます', name: 'ていく', level: 'N4' },
  { id: 'n4-nagara', pattern: 'ながら', name: 'ながら', level: 'N4' },
  { id: 'n4-noni', pattern: 'のに', name: 'のに', level: 'N4' },

  // ===== N3 Grammar =====
  { id: 'n3-toki', pattern: 'とき|時', name: 'とき', level: 'N3' },
  { id: 'n3-ba-yokatta', pattern: 'ばよかった', name: 'ばよかった', level: 'N3' },
  { id: 'n3-koto-ga-dekiru', pattern: 'ことができる', name: 'ことができる', level: 'N3' },
  { id: 'n3-koto-ni-suru', pattern: 'ことにする', name: 'ことにする', level: 'N3' },
  { id: 'n3-koto-ni-naru', pattern: 'ことになる', name: 'ことになる', level: 'N3' },
  { id: 'n3-you-da', pattern: 'ようだ|ような', name: 'ようだ', level: 'N3' },
  { id: 'n3-mitai', pattern: 'みたい', name: 'みたい', level: 'N3' },
  { id: 'n3-tame-ni', pattern: 'ために', name: 'ために', level: 'N3' },
  { id: 'n3-ni-yoru-to', pattern: 'によると', name: 'によると', level: 'N3' },
  { id: 'n3-ni-tsuite', pattern: 'について', name: 'について', level: 'N3' },
  { id: 'n3-ni-totte', pattern: 'にとって', name: 'にとって', level: 'N3' },
  { id: 'n3-to-iu', pattern: 'という', name: 'という', level: 'N3' },
  { id: 'n3-bakari', pattern: 'ばかり', name: 'ばかり', level: 'N3' },
];

/**
 * Get grammar patterns for a specific level and below
 * e.g., if level is N3, returns N5, N4, N3 patterns
 */
export function getPatternsByLevel(level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'): GrammarPattern[] {
  const levelOrder = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const levelIndex = levelOrder.indexOf(level);

  return grammarPatterns.filter(pattern => {
    const patternIndex = levelOrder.indexOf(pattern.level);
    return patternIndex <= levelIndex;
  });
}

/**
 * Find grammar patterns in a sentence
 * Returns matched patterns sorted by position in sentence
 */
export function findGrammarInSentence(
  sentence: string,
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' = 'N3'
): Array<{ pattern: GrammarPattern; match: string; index: number }> {
  const patterns = getPatternsByLevel(level);
  const matches: Array<{ pattern: GrammarPattern; match: string; index: number }> = [];

  for (const pattern of patterns) {
    try {
      const regex = new RegExp(pattern.pattern, 'g');
      let match;

      while ((match = regex.exec(sentence)) !== null) {
        matches.push({
          pattern,
          match: match[0],
          index: match.index,
        });
      }
    } catch (error) {
      logger.error('grammarPatterns', `Invalid regex pattern for grammar ${pattern.id}: ${pattern.pattern}`, error);
      continue;
    }
  }

  // Sort by position in sentence
  matches.sort((a, b) => a.index - b.index);

  // Remove overlaps: keep longer match, or first match if same length
  const uniqueMatches = matches.reduce((acc, current) => {
    const hasOverlap = acc.some((existing) => {
      const overlaps =
        (current.index >= existing.index &&
          current.index < existing.index + existing.match.length) ||
        (existing.index >= current.index &&
          existing.index < current.index + current.match.length);

      if (!overlaps) return false;

      // If overlap, keep longer match
      if (current.match.length > existing.match.length) {
        const idx = acc.indexOf(existing);
        acc.splice(idx, 1);
        return false;
      }

      return true;
    });

    if (!hasOverlap) {
      acc.push(current);
    }

    return acc;
  }, [] as Array<{ pattern: GrammarPattern; match: string; index: number }>);

  return uniqueMatches;
}
