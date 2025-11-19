/**
 * JLPT Grammar Patterns Database
 *
 * Contains common grammar patterns for N5-N1 levels
 * Used to identify and highlight grammar in context sentences
 */

export interface GrammarPattern {
  id: string;
  pattern: string;      // Regex pattern to match
  name: string;         // Grammar point name
  meaning: string;      // Brief meaning in English
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  example?: string;     // Example usage
}

// Common JLPT grammar patterns
// Organized by level (N5 → N1)
export const grammarPatterns: GrammarPattern[] = [
  // ===== N5 Grammar =====
  {
    id: 'n5-desu',
    pattern: 'です',
    name: 'です',
    meaning: 'polite copula (is/am/are)',
    level: 'N5',
  },
  {
    id: 'n5-masu',
    pattern: 'ます',
    name: 'ます',
    meaning: 'polite verb ending',
    level: 'N5',
  },
  {
    id: 'n5-te-iru',
    pattern: 'ている|ています',
    name: 'ている',
    meaning: 'continuous action / state',
    level: 'N5',
  },
  {
    id: 'n5-te-form',
    pattern: '[っんいきしちりみびぴ]て|[えけせてねへめれげぜでべぺ]て',
    name: 'て form',
    meaning: 'connective form',
    level: 'N5',
  },
  {
    id: 'n5-tai',
    pattern: 'たい|たいです',
    name: 'たい',
    meaning: 'want to do',
    level: 'N5',
  },
  {
    id: 'n5-nai',
    pattern: 'ない|ません',
    name: 'ない/ません',
    meaning: 'negative form',
    level: 'N5',
  },
  {
    id: 'n5-past',
    pattern: 'た$|ました',
    name: 'た/ました',
    meaning: 'past tense',
    level: 'N5',
  },
  {
    id: 'n5-ga-aru',
    pattern: 'がある|があります',
    name: 'がある',
    meaning: 'there is (inanimate)',
    level: 'N5',
  },
  {
    id: 'n5-ga-iru',
    pattern: 'がいる|がいます',
    name: 'がいる',
    meaning: 'there is (animate)',
    level: 'N5',
  },
  {
    id: 'n5-kara',
    pattern: 'から',
    name: 'から',
    meaning: 'because / from',
    level: 'N5',
  },
  {
    id: 'n5-made',
    pattern: 'まで',
    name: 'まで',
    meaning: 'until / to',
    level: 'N5',
  },
  {
    id: 'n5-to',
    pattern: 'と[言思]',
    name: 'と (quotation)',
    meaning: 'quotation particle',
    level: 'N5',
  },
  {
    id: 'n5-no',
    pattern: 'のです|んです',
    name: 'のです',
    meaning: 'explanatory',
    level: 'N5',
  },
  {
    id: 'n5-yo',
    pattern: 'よ$',
    name: 'よ',
    meaning: 'emphasis particle',
    level: 'N5',
  },
  {
    id: 'n5-ne',
    pattern: 'ね$',
    name: 'ね',
    meaning: 'confirmation particle',
    level: 'N5',
  },

  // ===== N4 Grammar =====
  {
    id: 'n4-tara',
    pattern: 'たら',
    name: 'たら',
    meaning: 'if/when (conditional)',
    level: 'N4',
  },
  {
    id: 'n4-ba',
    pattern: 'れば|えば',
    name: 'ば',
    meaning: 'conditional form',
    level: 'N4',
  },
  {
    id: 'n4-nara',
    pattern: 'なら',
    name: 'なら',
    meaning: 'if it is the case',
    level: 'N4',
  },
  {
    id: 'n4-te-oku',
    pattern: 'ておく|ておきます',
    name: 'ておく',
    meaning: 'do in advance',
    level: 'N4',
  },
  {
    id: 'n4-te-shimau',
    pattern: 'てしまう|てしまいます|ちゃう|じゃう',
    name: 'てしまう',
    meaning: 'completely / regrettably',
    level: 'N4',
  },
  {
    id: 'n4-te-miru',
    pattern: 'てみる|てみます',
    name: 'てみる',
    meaning: 'try doing',
    level: 'N4',
  },
  {
    id: 'n4-te-ageru',
    pattern: 'てあげる|てあげます',
    name: 'てあげる',
    meaning: 'do for someone',
    level: 'N4',
  },
  {
    id: 'n4-te-kureru',
    pattern: 'てくれる|てくれます',
    name: 'てくれる',
    meaning: 'do for me',
    level: 'N4',
  },
  {
    id: 'n4-te-morau',
    pattern: 'てもらう|てもらいます',
    name: 'てもらう',
    meaning: 'have someone do',
    level: 'N4',
  },
  {
    id: 'n4-you-ni',
    pattern: 'ようになる|ようにする',
    name: 'ようになる',
    meaning: 'come to be able / make sure',
    level: 'N4',
  },
  {
    id: 'n4-sou-desu',
    pattern: 'そうです',
    name: 'そうです',
    meaning: 'looks like / I heard',
    level: 'N4',
  },
  {
    id: 'n4-rashii',
    pattern: 'らしい',
    name: 'らしい',
    meaning: 'seems like / typical of',
    level: 'N4',
  },
  {
    id: 'n4-te-kuru',
    pattern: 'てくる|てきます',
    name: 'てくる',
    meaning: 'come to / start to',
    level: 'N4',
  },
  {
    id: 'n4-te-iku',
    pattern: 'ていく|ていきます',
    name: 'ていく',
    meaning: 'go on / continue',
    level: 'N4',
  },
  {
    id: 'n4-nagara',
    pattern: 'ながら',
    name: 'ながら',
    meaning: 'while doing',
    level: 'N4',
  },
  {
    id: 'n4-noni',
    pattern: 'のに',
    name: 'のに',
    meaning: 'despite / although',
    level: 'N4',
  },

  // ===== N3 Grammar =====
  {
    id: 'n3-te-mo',
    pattern: 'ても',
    name: 'ても',
    meaning: 'even if',
    level: 'N3',
  },
  {
    id: 'n3-toki',
    pattern: 'とき|時',
    name: 'とき',
    meaning: 'when / at the time of',
    level: 'N3',
  },
  {
    id: 'n3-ba-yokatta',
    pattern: 'ばよかった',
    name: 'ばよかった',
    meaning: 'should have',
    level: 'N3',
  },
  {
    id: 'n3-hazu',
    pattern: 'はず',
    name: 'はず',
    meaning: 'supposed to / expected',
    level: 'N3',
  },
  {
    id: 'n3-wake',
    pattern: 'わけ',
    name: 'わけ',
    meaning: 'reason / meaning',
    level: 'N3',
  },
  {
    id: 'n3-koto-ga-dekiru',
    pattern: 'ことができる',
    name: 'ことができる',
    meaning: 'can do',
    level: 'N3',
  },
  {
    id: 'n3-koto-ni-suru',
    pattern: 'ことにする',
    name: 'ことにする',
    meaning: 'decide to',
    level: 'N3',
  },
  {
    id: 'n3-koto-ni-naru',
    pattern: 'ことになる',
    name: 'ことになる',
    meaning: 'it has been decided',
    level: 'N3',
  },
  {
    id: 'n3-you-da',
    pattern: 'ようだ|ような',
    name: 'ようだ',
    meaning: 'seems like / appears',
    level: 'N3',
  },
  {
    id: 'n3-mitai',
    pattern: 'みたい',
    name: 'みたい',
    meaning: 'looks like (casual)',
    level: 'N3',
  },
  {
    id: 'n3-tame-ni',
    pattern: 'ために',
    name: 'ために',
    meaning: 'in order to / because of',
    level: 'N3',
  },
  {
    id: 'n3-ni-yoru-to',
    pattern: 'によると',
    name: 'によると',
    meaning: 'according to',
    level: 'N3',
  },
  {
    id: 'n3-ni-tsuite',
    pattern: 'について',
    name: 'について',
    meaning: 'about / concerning',
    level: 'N3',
  },
  {
    id: 'n3-ni-totte',
    pattern: 'にとって',
    name: 'にとって',
    meaning: 'for / to',
    level: 'N3',
  },
  {
    id: 'n3-to-iu',
    pattern: 'という',
    name: 'という',
    meaning: 'called / that',
    level: 'N3',
  },
  {
    id: 'n3-bakari',
    pattern: 'ばかり',
    name: 'ばかり',
    meaning: 'only / just',
    level: 'N3',
  },
  {
    id: 'n3-dake',
    pattern: 'だけ',
    name: 'だけ',
    meaning: 'only / just',
    level: 'N3',
  },
  {
    id: 'n3-shika',
    pattern: 'しか',
    name: 'しか',
    meaning: 'only (with negative)',
    level: 'N3',
  },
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
    } catch {
      // Invalid regex pattern, skip
      continue;
    }
  }

  // Sort by position in sentence
  matches.sort((a, b) => a.index - b.index);

  // Remove duplicates (same position)
  const uniqueMatches = matches.filter((match, index, self) =>
    index === self.findIndex(m => m.index === match.index)
  );

  return uniqueMatches;
}
