/**
 * Bunpro Sync Service
 *
 * Note: Bunpro API only returns review counts, not actual grammar items.
 * We can only display the count, not do local reviews.
 */

import { getApiKey } from '@/services/auth/storage';
import { fetchStudyQueueInfo } from '@/services/api/bunpro';

interface SyncResult {
  reviewCount: number;
  errors: string[];
}

/**
 * Fetch Bunpro review count
 * Note: API only provides counts, not actual items for local review
 */
export async function syncBunpro(): Promise<SyncResult> {
  const apiKey = await getApiKey('bunpro');
  if (!apiKey) {
    throw new Error('Bunpro API key not found');
  }

  const result: SyncResult = {
    reviewCount: 0,
    errors: [],
  };

  try {
    const queueInfo = await fetchStudyQueueInfo(apiKey);
    result.reviewCount = queueInfo.reviews_available;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(message);
  }

  return result;
}

/**
 * Get Bunpro review count from API
 * Note: Since API only returns counts, this fetches directly from API
 */
export async function getBunproReviewCount(): Promise<number> {
  const apiKey = await getApiKey('bunpro');
  if (!apiKey) {
    return 0;
  }

  try {
    const queueInfo = await fetchStudyQueueInfo(apiKey);
    return queueInfo.reviews_available;
  } catch {
    return 0;
  }
}
