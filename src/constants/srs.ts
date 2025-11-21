/**
 * SRS (Spaced Repetition System) Constants
 *
 * Timing intervals and stages for review scheduling (WaniKani-compliant).
 */

/** WaniKani SRS intervals in milliseconds (exact algorithm) */
export const SRS_INTERVALS_MS: Record<number, number | null> = {
  0: 0, // Lesson (immediate)
  1: 4 * 60 * 60 * 1000, // 4 hours
  2: 8 * 60 * 60 * 1000, // 8 hours
  3: 24 * 60 * 60 * 1000, // 1 day
  4: 2 * 24 * 60 * 60 * 1000, // 2 days
  5: 7 * 24 * 60 * 60 * 1000, // 1 week
  6: 14 * 24 * 60 * 60 * 1000, // 2 weeks
  7: 30 * 24 * 60 * 60 * 1000, // 1 month
  8: 120 * 24 * 60 * 60 * 1000, // 4 months
  9: null, // Burned (never review)
};

/** SRS stage threshold for Guru+ demotion logic */
export const SRS_GURU_THRESHOLD = 5;

/** Maximum SRS stage (burned/mastered) */
export const MAX_SRS_STAGE = 9;

/** Minimum SRS stage (apprentice 1) */
export const MIN_SRS_STAGE = 0;

/** SRS stage names for display */
export const SRS_STAGE_NAMES = {
  0: 'Apprentice 1',
  1: 'Apprentice 2',
  2: 'Apprentice 3',
  3: 'Apprentice 4',
  4: 'Guru 1',
  5: 'Guru 2',
  6: 'Master',
  7: 'Enlightened',
  8: 'Burned',
  9: 'Burned',
} as const;

/** Default batch size for review queue */
export const REVIEW_BATCH_SIZE = 10;

/**
 * @deprecated Use calculateNextReview() instead
 * Legacy constant for backward compatibility (will be removed in v0.3.0)
 */
export const CORRECT_REVIEW_DELAY_MS = 4 * 60 * 60 * 1000;

/**
 * @deprecated Use calculateNextReview() instead
 * Legacy constant for backward compatibility (will be removed in v0.3.0)
 */
export const INCORRECT_REVIEW_DELAY_MS = 1 * 60 * 60 * 1000;

/**
 * Calculate next review timestamp based on SRS stage (WaniKani algorithm)
 * @param srsStage - Current SRS stage (0-9)
 * @returns Timestamp for next review, or null if burned
 */
export function calculateNextReview(srsStage: number): number | null {
  const interval = SRS_INTERVALS_MS[srsStage];
  if (interval === undefined) {
    throw new Error(`Invalid SRS stage: ${srsStage}`);
  }
  if (interval === null) {
    return null;
  }
  return Date.now() + interval;
}

/**
 * Advance SRS stage on correct answer
 * @param currentStage - Current SRS stage
 * @returns New SRS stage (capped at MAX_SRS_STAGE)
 */
export function advanceSRSStage(currentStage: number): number {
  return Math.min(currentStage + 1, MAX_SRS_STAGE);
}

/**
 * Demote SRS stage on incorrect answer (WaniKani algorithm)
 * @param currentStage - Current SRS stage
 * @returns New SRS stage (min 1, special handling for Guru+)
 */
export function demoteSRSStage(currentStage: number): number {
  if (currentStage >= SRS_GURU_THRESHOLD) {
    return Math.max(currentStage - 2, 1);
  }
  return Math.max(currentStage - 1, 1);
}
