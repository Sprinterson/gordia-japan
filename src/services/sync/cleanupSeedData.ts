/**
 * Cleanup utility to remove hardcoded seed data
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { logger } from '@/utils/logger';

export async function cleanupSeedData(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  
  const seedPrefixes = ['wk_kanji_', 'wk_vocab_', 'wk_grammar_'];
  
  let deletedCount = 0;

  for (const prefix of seedPrefixes) {
    const items = await reviewItems
      .query(
        Q.where('source', 'wanikani'),
        Q.where('external_id', Q.like(`${prefix}%`))
      )
      .fetch();

    if (items.length > 0) {
      logger.warn('CleanupSeed', `Found ${items.length} seed items with prefix ${prefix}`);

      await database.write(async () => {
        for (const item of items) {
          await item.markAsDeleted();
          deletedCount++;
        }
      });
    }
  }

  if (deletedCount > 0) {
    logger.info('CleanupSeed', `Removed ${deletedCount} seed items`);
  }

  return deletedCount;
}

