import { useEffect, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import { ReviewItem } from '@/database/models';
import { useDatabase } from '@/database';
import { logger } from '@/utils/logger';

/**
 * Hook to observe review items from WatermelonDB
 * Returns all review items that are available for review
 */
export const useReviewItems = () => {
  const database = useDatabase();
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const subscription = database
      .get<ReviewItem>('review_items')
      .query(Q.where('is_unlocked', true))
      .observe()
      .subscribe({
        next: (reviewItems) => {
          setItems(reviewItems);
          setIsLoading(false);
        },
        error: (error) => {
          logger.error(
            'useReviewItems',
            'Failed to observe review items',
            error
          );
          setIsLoading(false);
        },
      });

    return () => subscription.unsubscribe();
  }, [database]);

  // Calculate available reviews (next_review_at <= now)
  const availableReviews = items.filter(
    (item) => item.nextReviewAt <= Date.now() && !item.isBurned
  );

  return {
    items,
    availableReviews,
    totalCount: items.length,
    availableCount: availableReviews.length,
    isLoading,
  };
};
