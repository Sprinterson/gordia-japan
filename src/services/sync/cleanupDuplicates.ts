/**
 * Cleanup utility to remove duplicate items from DB
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { logger } from '@/utils/logger';

export async function cleanupDuplicateItems(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  
  const allItems = await reviewItems
    .query(Q.where('source', 'wanikani'))
    .fetch();

  const itemsByExternalId = new Map<string, ReviewItem[]>();
  
  for (const item of allItems) {
    const list = itemsByExternalId.get(item.externalId) || [];
    list.push(item);
    itemsByExternalId.set(item.externalId, list);
  }

  let deletedCount = 0;

  await database.write(async () => {
    for (const [externalId, items] of itemsByExternalId.entries()) {
      if (items.length > 1) {
        logger.warn('CleanupDuplicates', `Found ${items.length} copies of ${externalId}`);
        
        // Keep the one with most recent data (highest total_reviews or most recent updated_at)
        const sorted = items.sort((a, b) => {
          if (a.totalReviews !== b.totalReviews) {
            return b.totalReviews - a.totalReviews;
          }
          return b.updatedAt.getTime() - a.updatedAt.getTime();
        });

        const toKeep = sorted[0];
        const toDelete = sorted.slice(1);

        for (const item of toDelete) {
          await item.markAsDeleted();
          deletedCount++;
        }

        logger.info('CleanupDuplicates', `Kept ${toKeep.id}, deleted ${toDelete.length} duplicates for ${externalId}`);
      }
    }
  });

  logger.info('CleanupDuplicates', `Cleanup complete: ${deletedCount} duplicates removed`);
  return deletedCount;
}

