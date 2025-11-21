/**
 * Grammar Constants
 *
 * Configuration for grammar detection and highlighting.
 */

export const MAX_GRAMMAR_HIGHLIGHTS = 3;

export const GRAMMAR_LEVELS = {
  N5: 'N5',
  N4: 'N4',
  N3: 'N3',
  N2: 'N2',
  N1: 'N1',
} as const;

export type GrammarLevel = typeof GRAMMAR_LEVELS[keyof typeof GRAMMAR_LEVELS];

