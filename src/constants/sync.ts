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

/** Exponential backoff delays for sync retry (5s, 15s, 30s, 60s) */
export const SYNC_RETRY_DELAYS_MS = [5000, 15000, 30000, 60000] as const;

/** Maximum automatic retry attempts before requiring manual sync */
export const MAX_AUTO_RETRY_ATTEMPTS = 3;

/** Storage key for sync error count */
export const SYNC_ERROR_COUNT_KEY = 'gordia_sync_error_count';

/** Storage key for last sync error message */
export const LAST_SYNC_ERROR_KEY = 'gordia_last_sync_error';

/** Polling interval for sync status updates (10 seconds in milliseconds) */
export const SYNC_STATUS_POLL_INTERVAL_MS = 10000;
