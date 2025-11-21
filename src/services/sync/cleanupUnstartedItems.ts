/**
 * Cleanup utility to remove items that are unlocked but not started
 * These pollute the review queue with invalid counts
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { logger } from '@/utils/logger';

export async function cleanupUnstartedItems(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  
  const unstartedItems = await reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('is_unlocked', true),
      Q.or(
        Q.where('next_review_at', 0),
        Q.where('next_review_at', Number.MAX_SAFE_INTEGER)
      ),
      Q.where('total_reviews', 0)
    )
    .fetch();

  if (unstartedItems.length === 0) {
    return 0;
  }

  logger.warn('CleanupUnstarted', `Found ${unstartedItems.length} unlocked but unstarted items`);

  let deletedCount = 0;

  await database.write(async () => {
    for (const item of unstartedItems) {
      await item.markAsDeleted();
      deletedCount++;
    }
  });

  logger.info('CleanupUnstarted', `Removed ${deletedCount} unstarted items`);
  return deletedCount;
}

