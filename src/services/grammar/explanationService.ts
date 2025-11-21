/**
 * Grammar Explanation Service
 *
 * Provides grammar explanations from static JSON descriptions.
 * Uses AsyncStorage for caching (SecureStore reserved for secrets only).
 * Implements LRU memory cache with size limit.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { GrammarExplanation } from '@/data/grammarPatterns';
import { grammarDescriptions } from '@/data/grammarDescriptions';
import { STORAGE_KEYS, CACHE_EXPIRY } from '@/constants/storage';
import { logger } from '@/utils/logger';

const MAX_MEMORY_CACHE_SIZE = 100;

interface CachedExplanation {
  explanation: GrammarExplanation;
  timestamp: number;
}

class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private maxSize: number;

  constructor(maxSize: number) {
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

const grammarExplanationMemoryCache = new LRUCache<string, GrammarExplanation>(
  MAX_MEMORY_CACHE_SIZE
);

export async function getGrammarExplanation(
  grammarName: string,
  level: string
): Promise<GrammarExplanation | null> {
  const cacheKey = `${grammarName}_${level}`;

  if (grammarExplanationMemoryCache.has(cacheKey)) {
    logger.debug('GrammarService', `Memory cache hit: ${cacheKey}`);
    return grammarExplanationMemoryCache.get(cacheKey)!;
  }

  try {
    const cached = await getCachedExplanation(cacheKey);
    if (cached) {
      logger.debug('GrammarService', `Persistent cache hit: ${cacheKey}`);
      grammarExplanationMemoryCache.set(cacheKey, cached);
      return cached;
    }
  } catch (error) {
    logger.error('GrammarService', `Cache read failed for ${cacheKey}`, error);
  }

  const description = grammarDescriptions[grammarName];
  if (description) {
    const explanation: GrammarExplanation = {
      ...description,
      name: grammarName,
    };
    grammarExplanationMemoryCache.set(cacheKey, explanation);

    try {
      await cacheExplanation(cacheKey, explanation);
      logger.debug('GrammarService', `Cached explanation: ${cacheKey}`);
    } catch (error) {
      logger.warn('GrammarService', `Cache write failed for ${cacheKey}`, error);
    }

    return explanation;
  }

  logger.warn('GrammarService', `No description found for ${grammarName}, using fallback`);
  return createFallbackExplanation(grammarName, level);
}

function createFallbackExplanation(
  grammarName: string,
  level: string
): GrammarExplanation {
  return {
    name: grammarName,
    meaning: `${grammarName} is a ${level} grammar point.`,
    structure: grammarName,
    example: '',
    exampleEn: '',
  };
}

async function getCachedExplanation(key: string): Promise<GrammarExplanation | null> {
  try {
    const cacheStr = await AsyncStorage.getItem(STORAGE_KEYS.GRAMMAR_CACHE);
    if (!cacheStr) return null;

    const cache: Record<string, CachedExplanation> = JSON.parse(cacheStr);
    const cached = cache[key];

    if (!cached) return null;

    if (Date.now() - cached.timestamp > CACHE_EXPIRY.GRAMMAR) {
      logger.debug('GrammarService', `Cache expired for ${key}`);
      return null;
    }

    return cached.explanation;
  } catch (error) {
    logger.error('GrammarService', `Failed to read cache for ${key}`, error);
    return null;
  }
}

async function cacheExplanation(key: string, explanation: GrammarExplanation): Promise<void> {
  let cache: Record<string, CachedExplanation> = {};

  try {
    const cacheStr = await AsyncStorage.getItem(STORAGE_KEYS.GRAMMAR_CACHE);
    if (cacheStr) {
      cache = JSON.parse(cacheStr);
    }
  } catch (error) {
    logger.warn('GrammarService', 'Existing cache corrupted, starting fresh', error);
  }

  cache[key] = {
    explanation,
    timestamp: Date.now(),
  };

  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GRAMMAR_CACHE, JSON.stringify(cache));
  } catch (error) {
    logger.error('GrammarService', `Failed to write cache for ${key}`, error);
    throw error;
  }
}

export async function clearGrammarCache(): Promise<void> {
  try {
    grammarExplanationMemoryCache.clear();
    await AsyncStorage.removeItem(STORAGE_KEYS.GRAMMAR_CACHE);
    logger.info('GrammarService', 'Grammar cache cleared');
  } catch (error) {
    logger.error('GrammarService', 'Failed to clear grammar cache', error);
    throw error;
  }
}

export async function saveAIApiKey(key: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(STORAGE_KEYS.AI_API_KEY, key);
    logger.info('GrammarService', 'AI API key saved');
  } catch (error) {
    logger.error('GrammarService', 'Failed to save AI API key', error);
    throw error;
  }
}

export function getCacheStats(): { memorySize: number; maxSize: number } {
  return {
    memorySize: grammarExplanationMemoryCache.size,
    maxSize: MAX_MEMORY_CACHE_SIZE,
  };
}

