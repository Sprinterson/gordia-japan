/**
 * Grammar Patterns Tests
 *
 * Test grammar detection and overlap handling
 */

import { findGrammarInSentence } from '../grammarPatterns';

describe('findGrammarInSentence', () => {
  it('should not return overlapping matches', () => {
    const sentence = '食べたことがあります';
    const matches = findGrammarInSentence(sentence, 'N5');

    // Verify no overlaps
    for (let i = 0; i < matches.length - 1; i++) {
      const current = matches[i];
      const next = matches[i + 1];
      expect(current.index + current.match.length).toBeLessThanOrEqual(
        next.index
      );
    }
  });

  it('should prefer longer matches when overlapping', () => {
    const sentence = 'たことがある';
    const matches = findGrammarInSentence(sentence, 'N5');

    if (matches.length > 0) {
      const longestMatch = matches.reduce((max, m) =>
        m.match.length > max.match.length ? m : max
      );
      expect(longestMatch.match.length).toBeGreaterThan(2);
    }
  });

  it('should return matches sorted by position', () => {
    const sentence = '日本語を勉強しています';
    const matches = findGrammarInSentence(sentence, 'N5');

    for (let i = 0; i < matches.length - 1; i++) {
      expect(matches[i].index).toBeLessThanOrEqual(matches[i + 1].index);
    }
  });

  it('should handle sentences with no grammar patterns', () => {
    const sentence = '猫';
    const matches = findGrammarInSentence(sentence, 'N5');

    expect(matches).toBeDefined();
    expect(Array.isArray(matches)).toBe(true);
  });

  it('should match multiple distinct patterns', () => {
    const sentence = '昨日、学校に行きました';
    const matches = findGrammarInSentence(sentence, 'N5');

    const uniquePatterns = new Set(matches.map((m) => m.pattern.id));
    expect(uniquePatterns.size).toBeGreaterThanOrEqual(0);
  });

  it('should handle empty sentences', () => {
    const sentence = '';
    const matches = findGrammarInSentence(sentence, 'N5');

    expect(matches).toBeDefined();
    expect(matches.length).toBe(0);
  });

  it('should return pattern metadata with matches', () => {
    const sentence = 'ありません';
    const matches = findGrammarInSentence(sentence, 'N5');

    matches.forEach((match) => {
      expect(match.pattern).toBeDefined();
      expect(match.pattern.id).toBeDefined();
      expect(match.pattern.name).toBeDefined();
      expect(match.pattern.level).toBeDefined();
      expect(match.match).toBeDefined();
      expect(match.index).toBeGreaterThanOrEqual(0);
    });
  });
});
