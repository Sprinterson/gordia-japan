/**
 * Japanese Utilities Tests
 *
 * Tests for japanese text conversion and comparison functions.
 */

import {
  toHiragana,
  toKatakana,
  toRomaji,
  isHiragana,
  isKatakana,
  isKanji,
  isJapanese,
  isRomaji,
  compareReading,
  compareMeaning,
} from '../japanese';

describe('Japanese Conversion Functions', () => {
  describe('toHiragana', () => {
    it('converts romaji to hiragana', () => {
      expect(toHiragana('mizu')).toBe('みず');
      expect(toHiragana('sensei')).toBe('せんせい');
      expect(toHiragana('konnichiwa')).toBe('こんにちわ');
    });

    it('handles empty string', () => {
      expect(toHiragana('')).toBe('');
    });

    it('preserves hiragana', () => {
      expect(toHiragana('みず')).toBe('みず');
    });
  });

  describe('toKatakana', () => {
    it('converts romaji to katakana', () => {
      expect(toKatakana('mizu')).toBe('ミズ');
      expect(toKatakana('sensei')).toBe('センセイ');
    });

    it('handles empty string', () => {
      expect(toKatakana('')).toBe('');
    });

    it('preserves katakana', () => {
      expect(toKatakana('ミズ')).toBe('ミズ');
    });
  });

  describe('toRomaji', () => {
    it('converts hiragana to romaji', () => {
      expect(toRomaji('みず')).toBe('mizu');
      expect(toRomaji('せんせい')).toBe('sensei');
    });

    it('converts katakana to romaji', () => {
      expect(toRomaji('ミズ')).toBe('mizu');
      expect(toRomaji('センセイ')).toBe('sensei');
    });

    it('handles empty string', () => {
      expect(toRomaji('')).toBe('');
    });

    it('preserves romaji', () => {
      expect(toRomaji('mizu')).toBe('mizu');
    });
  });
});

describe('Japanese Character Detection', () => {
  describe('isHiragana', () => {
    it('detects hiragana', () => {
      expect(isHiragana('みず')).toBe(true);
      expect(isHiragana('せんせい')).toBe(true);
    });

    it('rejects katakana', () => {
      expect(isHiragana('ミズ')).toBe(false);
    });

    it('rejects romaji', () => {
      expect(isHiragana('mizu')).toBe(false);
    });

    it('rejects kanji', () => {
      expect(isHiragana('水')).toBe(false);
    });
  });

  describe('isKatakana', () => {
    it('detects katakana', () => {
      expect(isKatakana('ミズ')).toBe(true);
      expect(isKatakana('センセイ')).toBe(true);
    });

    it('rejects hiragana', () => {
      expect(isKatakana('みず')).toBe(false);
    });

    it('rejects romaji', () => {
      expect(isKatakana('mizu')).toBe(false);
    });
  });

  describe('isKanji', () => {
    it('detects kanji', () => {
      expect(isKanji('水')).toBe(true);
      expect(isKanji('先生')).toBe(true);
    });

    it('rejects hiragana', () => {
      expect(isKanji('みず')).toBe(false);
    });

    it('rejects katakana', () => {
      expect(isKanji('ミズ')).toBe(false);
    });
  });

  describe('isJapanese', () => {
    it('detects Japanese characters', () => {
      expect(isJapanese('水')).toBe(true);
      expect(isJapanese('みず')).toBe(true);
      expect(isJapanese('ミズ')).toBe(true);
      expect(isJapanese('水みず')).toBe(true);
    });

    it('rejects pure romaji', () => {
      expect(isJapanese('mizu')).toBe(false);
    });
  });

  describe('isRomaji', () => {
    it('detects romaji', () => {
      expect(isRomaji('mizu')).toBe(true);
      expect(isRomaji('sensei')).toBe(true);
    });

    it('rejects hiragana', () => {
      expect(isRomaji('みず')).toBe(false);
    });

    it('rejects katakana', () => {
      expect(isRomaji('ミズ')).toBe(false);
    });
  });
});

describe('Comparison Functions', () => {
  describe('compareReading', () => {
    it('compares romaji input to hiragana expected', () => {
      expect(compareReading('mizu', 'みず')).toBe(true);
      expect(compareReading('sensei', 'せんせい')).toBe(true);
    });

    it('handles case insensitivity', () => {
      expect(compareReading('MIZU', 'みず')).toBe(true);
      expect(compareReading('MiZu', 'みず')).toBe(true);
    });

    it('handles whitespace', () => {
      expect(compareReading(' mizu ', 'みず')).toBe(true);
      expect(compareReading('mizu', ' みず ')).toBe(true);
    });

    it('rejects incorrect answers', () => {
      expect(compareReading('kawa', 'みず')).toBe(false);
      expect(compareReading('water', 'みず')).toBe(false);
    });

    it('accepts hiragana input', () => {
      expect(compareReading('みず', 'みず')).toBe(true);
    });

    it('accepts katakana equivalent', () => {
      expect(compareReading('mizu', 'ミズ')).toBe(true);
    });

    it('handles empty strings', () => {
      expect(compareReading('', '')).toBe(true);
      expect(compareReading('mizu', '')).toBe(false);
      expect(compareReading('', 'みず')).toBe(false);
    });
  });

  describe('compareMeaning', () => {
    it('compares English meanings case-insensitively', () => {
      expect(compareMeaning('water', 'water')).toBe(true);
      expect(compareMeaning('Water', 'water')).toBe(true);
      expect(compareMeaning('WATER', 'water')).toBe(true);
    });

    it('handles whitespace', () => {
      expect(compareMeaning(' water ', 'water')).toBe(true);
      expect(compareMeaning('water', ' water ')).toBe(true);
    });

    it('rejects incorrect meanings', () => {
      expect(compareMeaning('fire', 'water')).toBe(false);
      expect(compareMeaning('hot water', 'water')).toBe(false);
    });

    it('handles empty strings', () => {
      expect(compareMeaning('', '')).toBe(true);
      expect(compareMeaning('water', '')).toBe(false);
      expect(compareMeaning('', 'water')).toBe(false);
    });

    it('handles multi-word meanings', () => {
      expect(compareMeaning('hot water', 'hot water')).toBe(true);
      expect(compareMeaning('Hot Water', 'hot water')).toBe(true);
    });
  });
});
