import type { GrammarPattern } from '@/data/grammarPatterns';

export type SentenceSegment = {
  text: string;
  type: 'normal' | 'vocab' | 'grammar';
  grammar?: GrammarPattern;
};

export function segmentSentence(
  sentence: string,
  vocab: string,
  grammarMatches: Array<{ pattern: GrammarPattern; match: string; index: number }>
): SentenceSegment[] {
  const segments: SentenceSegment[] = [];

  const vocabIndex = sentence.indexOf(vocab);

  const highlights: Array<{
    start: number;
    end: number;
    type: 'vocab' | 'grammar';
    grammar?: GrammarPattern;
  }> = [];

  if (vocabIndex !== -1) {
    highlights.push({
      start: vocabIndex,
      end: vocabIndex + vocab.length,
      type: 'vocab',
    });
  }

  grammarMatches.forEach((gm) => {
    if (
      vocabIndex !== -1 &&
      ((gm.index >= vocabIndex && gm.index < vocabIndex + vocab.length) ||
        (vocabIndex >= gm.index && vocabIndex < gm.index + gm.match.length))
    ) {
      return;
    }
    highlights.push({
      start: gm.index,
      end: gm.index + gm.match.length,
      type: 'grammar',
      grammar: gm.pattern,
    });
  });

  highlights.sort((a, b) => a.start - b.start);

  let currentPos = 0;
  highlights.forEach((h) => {
    if (h.start > currentPos) {
      segments.push({
        text: sentence.slice(currentPos, h.start),
        type: 'normal',
      });
    }
    segments.push({
      text: sentence.slice(h.start, h.end),
      type: h.type,
      grammar: h.grammar,
    });
    currentPos = h.end;
  });

  if (currentPos < sentence.length) {
    segments.push({ text: sentence.slice(currentPos), type: 'normal' });
  }

  if (segments.length === 0) {
    segments.push({ text: sentence, type: 'normal' });
  }

  return segments;
}
