/**
 * Bunpro Sync Service
 *
 * Syncs Bunpro grammar reviews to local WatermelonDB.
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { getApiKey } from '@/services/auth/storage';
import { fetchStudyQueue, BunproStudyQueueItem } from '@/services/api/bunpro';

interface SyncResult {
  reviewsSynced: number;
  errors: string[];
}

/**
 * Main sync function - syncs all available reviews from Bunpro
 */
export async function syncBunpro(): Promise<SyncResult> {
  const apiKey = await getApiKey('bunpro');
  if (!apiKey) {
    throw new Error('Bunpro API key not found');
  }

  const result: SyncResult = {
    reviewsSynced: 0,
    errors: [],
  };

  try {
    // Fetch study queue (includes grammar point data)
    const studyQueue = await fetchStudyQueue(apiKey);
    result.reviewsSynced = studyQueue.length;

    if (studyQueue.length === 0) {
      return result;
    }

    // Save to database
    await saveToDatabase(studyQueue);

  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(message);
  }

  return result;
}

/**
 * Save Bunpro items to WatermelonDB
 */
async function saveToDatabase(items: BunproStudyQueueItem[]): Promise<void> {
  await database.write(async () => {
    const reviewItems = database.get<ReviewItem>('review_items');

    for (const item of items) {
      const gp = item.grammar_point;

      // Check if exists
      const existing = await reviewItems
        .query(
          Q.where('source', 'bunpro'),
          Q.where('external_id', String(gp.id))
        )
        .fetch();

      // Parse JLPT level (e.g., "JLPT5" -> 5)
      const level = parseInt(gp.level.replace(/\D/g, '')) || 5;

      // Build data payload
      const dataPayload = {
        title: gp.title,
        meaning: gp.meaning,
        structure: gp.structure,
        level: gp.level,
        lesson_id: gp.lesson_id,
        nuance: gp.nuance,
        caution: gp.caution,
        grammar_order: gp.grammar_order,
      };

      if (existing.length > 0) {
        // Update existing
        await existing[0].update(record => {
          record.characters = gp.title;
          record.primaryMeaning = gp.meaning;
          record.level = level;
          record.dataPayloadString = JSON.stringify(dataPayload);
          record.nextReviewAt = new Date(item.next_review_date).getTime();
          record.availableAt = new Date(item.next_review_date).getTime();
          record.isUnlocked = true;
        });
      } else {
        // Create new
        await reviewItems.create(record => {
          record.externalId = String(gp.id);
          record.source = 'bunpro';
          record.subjectType = 'grammar';
          record.characters = gp.title;
          record.primaryMeaning = gp.meaning;
          record.primaryReading = ''; // Grammar doesn't have readings
          record.level = level;
          record.dataPayloadString = JSON.stringify(dataPayload);
          record.srsStage = 0;
          record.nextReviewAt = new Date(item.next_review_date).getTime();
          record.availableAt = new Date(item.next_review_date).getTime();
          record.isUnlocked = true;
          record.isBurned = false;
          record.needsSync = false;
          record.meaningCorrect = item.times_correct;
          record.meaningIncorrect = item.times_incorrect;
          record.readingCorrect = 0;
          record.readingIncorrect = 0;
          record.totalReviews = item.times_correct + item.times_incorrect;
          record.streak = item.streak;
        });
      }
    }
  });
}

/**
 * Get Bunpro review queue - items available for review
 */
export async function getBunproReviewQueue(limit: number = 10): Promise<ReviewItem[]> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  return reviewItems
    .query(
      Q.where('source', 'bunpro'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('next_review_at', Q.lte(now)),
      Q.take(limit)
    )
    .fetch();
}

/**
 * Get total count of available Bunpro reviews
 */
export async function getBunproReviewCount(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  const items = await reviewItems
    .query(
      Q.where('source', 'bunpro'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('next_review_at', Q.lte(now))
    )
    .fetch();

  return items.length;
}
