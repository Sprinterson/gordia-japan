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
 * Compare meaning answer (case-insensitive English)
 * @example compareMeaning('Water', 'water') → true
 */
export function compareMeaning(input: string, expected: string): boolean {
  return input.trim().toLowerCase() === expected.trim().toLowerCase();
}
