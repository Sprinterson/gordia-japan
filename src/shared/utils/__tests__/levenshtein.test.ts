/**
 * Levenshtein Distance Tests
 *
 * Tests for typo tolerance in meaning validation.
 */

import { levenshteinDistance, compareMeaning } from '../japanese';

describe('levenshteinDistance', () => {
  it('returns 0 for identical strings', () => {
    expect(levenshteinDistance('water', 'water')).toBe(0);
    expect(levenshteinDistance('test', 'test')).toBe(0);
    expect(levenshteinDistance('', '')).toBe(0);
  });

  it('calculates distance for single character insertion', () => {
    expect(levenshteinDistance('watter', 'water')).toBe(1);
    expect(levenshteinDistance('waterr', 'water')).toBe(1);
    expect(levenshteinDistance('wwer', 'wer')).toBe(1);
  });

  it('calculates distance for single character deletion', () => {
    expect(levenshteinDistance('wter', 'water')).toBe(1);
    expect(levenshteinDistance('waer', 'water')).toBe(1);
    expect(levenshteinDistance('wate', 'water')).toBe(1);
  });

  it('calculates distance for single character substitution', () => {
    expect(levenshteinDistance('warer', 'water')).toBe(1);
    expect(levenshteinDistance('wxter', 'water')).toBe(1);
    expect(levenshteinDistance('watkr', 'water')).toBe(1);
  });

  it('calculates distance for multiple edits', () => {
    expect(levenshteinDistance('watr', 'water')).toBe(1);
    expect(levenshteinDistance('watrr', 'water')).toBe(1);
    expect(levenshteinDistance('wtr', 'water')).toBe(2);
  });

  it('handles empty strings', () => {
    expect(levenshteinDistance('', 'water')).toBe(5);
    expect(levenshteinDistance('water', '')).toBe(5);
  });

  it('handles completely different strings', () => {
    expect(levenshteinDistance('abc', 'xyz')).toBe(3);
    expect(levenshteinDistance('fire', 'water')).toBe(4);
  });

  it('is case-sensitive', () => {
    expect(levenshteinDistance('Water', 'water')).toBe(1);
    expect(levenshteinDistance('WATER', 'water')).toBe(5);
  });
});

describe('compareMeaning with typo tolerance', () => {
  describe('exact matches', () => {
    it('accepts exact match', () => {
      expect(compareMeaning('water', 'water')).toBe(true);
      expect(compareMeaning('teacher', 'teacher')).toBe(true);
    });

    it('handles case insensitivity', () => {
      expect(compareMeaning('Water', 'water')).toBe(true);
      expect(compareMeaning('WATER', 'water')).toBe(true);
      expect(compareMeaning('WaTeR', 'water')).toBe(true);
    });

    it('handles whitespace', () => {
      expect(compareMeaning(' water ', 'water')).toBe(true);
      expect(compareMeaning('water', ' water ')).toBe(true);
      expect(compareMeaning('  water  ', '  water  ')).toBe(true);
    });
  });

  describe('typo tolerance (distance = 1)', () => {
    it('accepts single character insertion typo', () => {
      expect(compareMeaning('watter', 'water')).toBe(true);
      expect(compareMeaning('waterr', 'water')).toBe(true);
      expect(compareMeaning('wwwater', 'water')).toBe(false); // distance 2
    });

    it('accepts single character deletion typo', () => {
      expect(compareMeaning('wter', 'water')).toBe(true);
      expect(compareMeaning('waer', 'water')).toBe(true);
      expect(compareMeaning('wate', 'water')).toBe(true);
    });

    it('accepts single character substitution typo', () => {
      expect(compareMeaning('warer', 'water')).toBe(true);
      expect(compareMeaning('wxter', 'water')).toBe(true);
      expect(compareMeaning('watkr', 'water')).toBe(true);
    });

    it('handles typo with case insensitivity', () => {
      expect(compareMeaning('Watter', 'water')).toBe(true);
      expect(compareMeaning('WTER', 'water')).toBe(true);
    });

    it('handles typo with whitespace', () => {
      expect(compareMeaning(' watter ', 'water')).toBe(true);
      expect(compareMeaning('wter', ' water ')).toBe(true);
    });
  });

  describe('rejection (distance > 1)', () => {
    it('rejects multiple character errors', () => {
      expect(compareMeaning('watrr', 'water')).toBe(true); // distance 1
      expect(compareMeaning('wtr', 'water')).toBe(false); // distance 2
      expect(compareMeaning('wxyzr', 'water')).toBe(false);
    });

    it('rejects completely different words', () => {
      expect(compareMeaning('fire', 'water')).toBe(false);
      expect(compareMeaning('teacher', 'water')).toBe(false);
      expect(compareMeaning('abc', 'xyz')).toBe(false);
    });

    it('rejects empty string when expected is not empty', () => {
      expect(compareMeaning('', 'water')).toBe(false);
      expect(compareMeaning('water', '')).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('accepts empty strings matching', () => {
      expect(compareMeaning('', '')).toBe(true);
    });

    it('handles multi-word meanings', () => {
      expect(compareMeaning('hot water', 'hot water')).toBe(true);
      expect(compareMeaning('Hot Water', 'hot water')).toBe(true);
    });

    it('accepts typo in multi-word meanings (distance 1)', () => {
      expect(compareMeaning('hot watter', 'hot water')).toBe(true);
      expect(compareMeaning('hot waer', 'hot water')).toBe(true);
    });

    it('accepts multi-word with distance = 1', () => {
      expect(compareMeaning('hot watr', 'hot water')).toBe(true); // distance 1
      expect(compareMeaning('ht water', 'hot water')).toBe(true); // distance 1
    });

    it('handles single character words', () => {
      expect(compareMeaning('a', 'a')).toBe(true);
      expect(compareMeaning('a', 'b')).toBe(true); // distance 1
      expect(compareMeaning('', 'a')).toBe(true); // distance 1
    });
  });
});

