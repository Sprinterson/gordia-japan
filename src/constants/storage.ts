/**
 * Storage Keys Constants
 *
 * Centralized storage keys for SecureStore and AsyncStorage.
 */

export const STORAGE_KEYS = {
  AI_API_KEY: 'gordia_ai_api_key',
  GRAMMAR_CACHE: 'gordia_grammar_cache',
} as const;

export const CACHE_EXPIRY = {
  GRAMMAR: 7 * 24 * 60 * 60 * 1000,
} as const;

