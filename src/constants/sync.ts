/**
 * Sync Configuration Constants
 *
 * Settings for API sync operations.
 */

/** Batch size for fetching subjects from WaniKani API */
export const SUBJECTS_BATCH_SIZE = 100;

/** API request timeout (30 seconds in milliseconds) */
export const API_TIMEOUT_MS = 30000;

/** Retry attempts for failed API requests */
export const MAX_RETRY_ATTEMPTS = 3;

/** Delay between retry attempts (2 seconds in milliseconds) */
export const RETRY_DELAY_MS = 2000;

/** Cache expiry for grammar patterns (7 days in milliseconds) */
export const GRAMMAR_CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

/** Storage key for last WaniKani sync timestamp */
export const LAST_SYNC_TIMESTAMP_KEY = 'gordia_last_wanikani_sync';

/** Minimum interval between full syncs (1 hour in milliseconds) */
export const FULL_SYNC_INTERVAL_MS = 60 * 60 * 1000;
