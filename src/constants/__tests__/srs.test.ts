/**
 * SRS Functions Tests
 *
 * Tests for WaniKani-compliant SRS stage calculation and intervals.
 */

import {
  calculateNextReview,
  advanceSRSStage,
  demoteSRSStage,
  SRS_INTERVALS_MS,
  SRS_GURU_THRESHOLD,
  MAX_SRS_STAGE,
  MIN_SRS_STAGE,
} from '../srs';

describe('calculateNextReview', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01T00:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('calculates immediate review for stage 0 (lesson)', () => {
    const result = calculateNextReview(0);
    expect(result).toBe(Date.now());
  });

  it('calculates 4 hour review for stage 1', () => {
    const expected = Date.now() + 4 * 60 * 60 * 1000;
    expect(calculateNextReview(1)).toBe(expected);
  });

  it('calculates 8 hour review for stage 2', () => {
    const expected = Date.now() + 8 * 60 * 60 * 1000;
    expect(calculateNextReview(2)).toBe(expected);
  });

  it('calculates 1 day review for stage 3', () => {
    const expected = Date.now() + 24 * 60 * 60 * 1000;
    expect(calculateNextReview(3)).toBe(expected);
  });

  it('calculates 2 days review for stage 4', () => {
    const expected = Date.now() + 2 * 24 * 60 * 60 * 1000;
    expect(calculateNextReview(4)).toBe(expected);
  });

  it('calculates 1 week review for stage 5 (Guru 1)', () => {
    const expected = Date.now() + 7 * 24 * 60 * 60 * 1000;
    expect(calculateNextReview(5)).toBe(expected);
  });

  it('calculates 2 weeks review for stage 6 (Guru 2)', () => {
    const expected = Date.now() + 14 * 24 * 60 * 60 * 1000;
    expect(calculateNextReview(6)).toBe(expected);
  });

  it('calculates 1 month review for stage 7 (Master)', () => {
    const expected = Date.now() + 30 * 24 * 60 * 60 * 1000;
    expect(calculateNextReview(7)).toBe(expected);
  });

  it('calculates 4 months review for stage 8 (Enlightened)', () => {
    const expected = Date.now() + 120 * 24 * 60 * 60 * 1000;
    expect(calculateNextReview(8)).toBe(expected);
  });

  it('returns null for stage 9 (burned)', () => {
    expect(calculateNextReview(9)).toBeNull();
  });

  it('throws error for invalid stage (negative)', () => {
    expect(() => calculateNextReview(-1)).toThrow('Invalid SRS stage: -1');
  });

  it('throws error for invalid stage (too high)', () => {
    expect(() => calculateNextReview(10)).toThrow('Invalid SRS stage: 10');
  });
});

describe('advanceSRSStage', () => {
  it('advances from stage 0 to 1', () => {
    expect(advanceSRSStage(0)).toBe(1);
  });

  it('advances from stage 4 to 5 (Apprentice to Guru)', () => {
    expect(advanceSRSStage(4)).toBe(5);
  });

  it('advances from stage 7 to 8 (Master to Enlightened)', () => {
    expect(advanceSRSStage(7)).toBe(8);
  });

  it('advances from stage 8 to 9 (Enlightened to Burned)', () => {
    expect(advanceSRSStage(8)).toBe(9);
  });

  it('caps at MAX_SRS_STAGE (9)', () => {
    expect(advanceSRSStage(9)).toBe(MAX_SRS_STAGE);
  });

  it('handles all intermediate stages correctly', () => {
    for (let stage = 0; stage < MAX_SRS_STAGE; stage++) {
      expect(advanceSRSStage(stage)).toBe(stage + 1);
    }
  });
});

describe('demoteSRSStage', () => {
  it('demotes stage 1 to 1 (floor at MIN)', () => {
    expect(demoteSRSStage(1)).toBe(1);
  });

  it('demotes stage 2 to 1 (Apprentice 2)', () => {
    expect(demoteSRSStage(2)).toBe(1);
  });

  it('demotes stage 3 to 2 (Apprentice 3)', () => {
    expect(demoteSRSStage(3)).toBe(2);
  });

  it('demotes stage 4 to 3 (Apprentice 4)', () => {
    expect(demoteSRSStage(4)).toBe(3);
  });

  it('demotes stage 5 to 3 (Guru 1 -> Apprentice 3, -2)', () => {
    expect(demoteSRSStage(5)).toBe(3);
  });

  it('demotes stage 6 to 4 (Guru 2 -> Apprentice 4, -2)', () => {
    expect(demoteSRSStage(6)).toBe(4);
  });

  it('demotes stage 7 to 5 (Master -> Guru 1, -2)', () => {
    expect(demoteSRSStage(7)).toBe(5);
  });

  it('demotes stage 8 to 6 (Enlightened -> Guru 2, -2)', () => {
    expect(demoteSRSStage(8)).toBe(6);
  });

  it('demotes stage 9 to 7 (Burned -> Master, -2)', () => {
    expect(demoteSRSStage(9)).toBe(7);
  });

  it('applies -1 penalty for stages below Guru threshold', () => {
    for (let stage = 1; stage < SRS_GURU_THRESHOLD; stage++) {
      const expected = Math.max(stage - 1, 1);
      expect(demoteSRSStage(stage)).toBe(expected);
    }
  });

  it('applies -2 penalty for stages at or above Guru threshold', () => {
    for (let stage = SRS_GURU_THRESHOLD; stage <= MAX_SRS_STAGE; stage++) {
      const expected = Math.max(stage - 2, 1);
      expect(demoteSRSStage(stage)).toBe(expected);
    }
  });

  it('never demotes below stage 1', () => {
    expect(demoteSRSStage(0)).toBe(1);
    expect(demoteSRSStage(1)).toBe(1);
    expect(demoteSRSStage(5)).toBeGreaterThanOrEqual(1);
  });
});

describe('SRS_INTERVALS_MS', () => {
  it('has exactly 10 entries (stages 0-9)', () => {
    expect(Object.keys(SRS_INTERVALS_MS)).toHaveLength(10);
  });

  it('has increasing intervals until burned', () => {
    const intervals = Object.values(SRS_INTERVALS_MS);
    for (let i = 1; i < intervals.length - 1; i++) {
      const prev = intervals[i - 1];
      const current = intervals[i];
      if (prev !== null && current !== null) {
        expect(current).toBeGreaterThan(prev);
      }
    }
  });

  it('has null for burned stage only', () => {
    expect(SRS_INTERVALS_MS[9]).toBeNull();
    for (let i = 0; i < 9; i++) {
      expect(SRS_INTERVALS_MS[i]).not.toBeNull();
    }
  });
});
