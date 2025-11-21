/**
 * Japanese Text Utilities
 *
 * Conversion functions for romaji, hiragana, and katakana.
 * Uses wanakana library for accurate conversion.
 */

import * as wanakana from 'wanakana';

/**
 * Convert romaji to hiragana
 * @example toHiragana('mizu') → 'みず'
 */
export function toHiragana(input: string): string {
  return wanakana.toHiragana(input);
}

/**
 * Convert romaji to katakana
 * @example toKatakana('mizu') → 'ミズ'
 */
export function toKatakana(input: string): string {
  return wanakana.toKatakana(input);
}

/**
 * Convert Japanese text to romaji
 * @example toRomaji('みず') → 'mizu'
 */
export function toRomaji(input: string): string {
  return wanakana.toRomaji(input);
}

/**
 * Check if string is hiragana
 */
export function isHiragana(input: string): boolean {
  return wanakana.isHiragana(input);
}

/**
 * Check if string is katakana
 */
export function isKatakana(input: string): boolean {
  return wanakana.isKatakana(input);
}

/**
 * Check if string is kanji
 */
export function isKanji(input: string): boolean {
  return wanakana.isKanji(input);
}

/**
 * Check if string contains Japanese characters
 */
export function isJapanese(input: string): boolean {
  return wanakana.isJapanese(input);
}

/**
 * Check if string is romaji
 */
export function isRomaji(input: string): boolean {
  return wanakana.isRomaji(input);
}

/**
 * Compare reading answer (romaji input vs hiragana stored)
 * Converts romaji to hiragana for comparison
 * @example compareReading('mizu', 'みず') → true
 */
export function compareReading(input: string, expected: string): boolean {
  const normalizedInput = toHiragana(input.trim().toLowerCase());
  const normalizedExpected = expected.trim().toLowerCase();

  // Direct hiragana comparison
  if (normalizedInput === normalizedExpected) {
    return true;
  }

  // Also accept katakana equivalent
  if (normalizedInput === wanakana.toHiragana(normalizedExpected)) {
    return true;
  }

  return false;
}

/**
 * Calculate Levenshtein distance between two strings
 * @param a - First string
 * @param b - Second string
 * @returns Edit distance (0 = identical)
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Compare meaning answer with typo tolerance (Levenshtein distance <= 1)
 * @param input - User input
 * @param expected - Expected answer
 * @returns True if answer is correct (with or without typo)
 * @example compareMeaning('water', 'water') → true
 * @example compareMeaning('watter', 'water') → true (typo tolerated)
 * @example compareMeaning('wter', 'water') → true (typo tolerated)
 */
export function compareMeaning(input: string, expected: string): boolean {
  const normalizedInput = input.trim().toLowerCase();
  const normalizedExpected = expected.trim().toLowerCase();

  if (normalizedInput === normalizedExpected) {
    return true;
  }

  const distance = levenshteinDistance(normalizedInput, normalizedExpected);
  return distance <= 1;
}
