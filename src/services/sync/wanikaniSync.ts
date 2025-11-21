/**
 * WaniKani Sync Service
 *
 * Syncs WaniKani assignments and subjects to local WatermelonDB.
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { getApiKey } from '@/services/auth/storage';
import {
  calculateNextReview,
  advanceSRSStage,
  demoteSRSStage,
} from '@/constants/srs';
import {
  SUBJECTS_BATCH_SIZE,
  API_TIMEOUT_MS,
  LAST_SYNC_TIMESTAMP_KEY,
  FULL_SYNC_INTERVAL_MS,
  SYNC_ERROR_COUNT_KEY,
  LAST_SYNC_ERROR_KEY,
} from '@/constants/sync';
import { logger } from '@/utils/logger';
import { cleanupDuplicateItems } from './cleanupDuplicates';
import { cleanupUnstartedItems } from './cleanupUnstartedItems';
import { cleanupSeedData } from './cleanupSeedData';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://api.wanikani.com/v2';

// Types
interface WaniKaniAssignment {
  id: number;
  subject_id: number;
  subject_type: string;
  srs_stage: number;
  unlocked_at: string | null;
  started_at: string | null;
  passed_at: string | null;
  burned_at: string | null;
  available_at: string | null;
  resurrected_at: string | null;
}

interface WaniKaniSubject {
  id: number;
  object: string;
  data: {
    characters: string | null;
    meanings: Array<{ meaning: string; primary: boolean; accepted_answer: boolean }>;
    readings?: Array<{ reading: string; primary: boolean; type: string }>;
    level: number;
    meaning_mnemonic?: string;
    reading_mnemonic?: string;
    component_subject_ids?: number[];
    amalgamation_subject_ids?: number[];
    auxiliary_meanings?: Array<{ meaning: string; type: string }>;
    parts_of_speech?: string[];
    context_sentences?: Array<{ en: string; ja: string }>;
  };
}

interface SyncResult {
  assignmentsSynced: number;
  subjectsSynced: number;
  errors: string[];
}

/**
 * Main sync function - syncs all available reviews from WaniKani
 * Uses incremental sync strategy to reduce load time
 */
export async function syncWaniKani(forceFullSync: boolean = false): Promise<SyncResult> {
  const apiKey = await getApiKey('wanikani');
  if (!apiKey) {
    throw new Error('WaniKani API key not found');
  }

  const result: SyncResult = {
    assignmentsSynced: 0,
    subjectsSynced: 0,
    errors: [],
  };

  try {
    // 0. Determine sync strategy (full vs incremental)
    const lastSyncTimestamp = await getLastSyncTimestamp();
    const now = Date.now();
    const shouldFullSync = forceFullSync || 
      !lastSyncTimestamp || 
      (now - lastSyncTimestamp) > FULL_SYNC_INTERVAL_MS;

    if (shouldFullSync) {
      logger.info('WaniKaniSync', '🔄 Starting FULL SYNC');
      
      // Cleanup DB before full sync
      const seedRemoved = await cleanupSeedData();
      const duplicatesRemoved = await cleanupDuplicateItems();
      const unstartedRemoved = await cleanupUnstartedItems();
      if (seedRemoved > 0 || duplicatesRemoved > 0 || unstartedRemoved > 0) {
        logger.info('WaniKaniSync', `Cleanup: ${seedRemoved} seed, ${duplicatesRemoved} duplicates, ${unstartedRemoved} unstarted removed`);
      }
    } else {
      logger.info('WaniKaniSync', `⚡ Starting INCREMENTAL SYNC (last: ${new Date(lastSyncTimestamp).toISOString()})`);
    }

    // 1. Fetch assignments (full or incremental)
    const assignments = await fetchAllAssignments(apiKey, shouldFullSync ? null : lastSyncTimestamp);
    result.assignmentsSynced = assignments.length;

    logger.info('WaniKaniSync', `Fetched ${assignments.length} assignments from WaniKani API`);

    if (assignments.length === 0) {
      logger.info('WaniKaniSync', 'No assignments found. This is normal if:');
      logger.info('WaniKaniSync', '  - Your account is new (no lessons/reviews yet)');
      logger.info('WaniKaniSync', '  - All items are locked (level up to unlock more)');
      logger.info('WaniKaniSync', '  - API key is invalid (check Settings)');
      return result;
    }

    // 2. Get unique subject IDs
    const subjectIds = [...new Set(assignments.map(a => a.subject_id))];

    // 3. Check which subjects we need to fetch (not in cache)
    const missingSubjectIds = await getMissingSubjectIds(subjectIds);

    // 4. Fetch missing subjects
    if (missingSubjectIds.length > 0) {
      const subjects = await fetchSubjects(apiKey, missingSubjectIds);
      result.subjectsSynced = subjects.length;

      // 5. Save subjects to database
      await saveSubjectsToDatabase(subjects);
    }

    // 6. Save/update assignments to database
    await saveAssignmentsToDatabase(assignments);

    // 7. Update last sync timestamp
    await saveLastSyncTimestamp(Date.now());
    logger.info('WaniKaniSync', `✅ Sync completed: ${result.assignmentsSynced} assignments, ${result.subjectsSynced} subjects`);

  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(message);
  }

  return result;
}

/**
 * Fetch all assignments with pagination
 * Supports incremental sync via updatedAfter timestamp
 */
async function fetchAllAssignments(
  apiKey: string, 
  updatedAfter: number | null = null
): Promise<WaniKaniAssignment[]> {
  const allAssignments: WaniKaniAssignment[] = [];
  
  // Build query params
  // Use unlocked=true instead of started=true to fetch all available items
  // (started=true excludes items where lesson hasn't been completed yet)
  const params = new URLSearchParams({ unlocked: 'true' });
  if (updatedAfter) {
    // WaniKani API expects ISO 8601 format for updated_after
    const isoTimestamp = new Date(updatedAfter).toISOString();
    params.append('updated_after', isoTimestamp);
  }
  
  let nextUrl: string | null = `${BASE_URL}/assignments?${params.toString()}`;

  while (nextUrl) {
    const response = await fetchWithTimeout(nextUrl, apiKey);
    const json = await response.json();

    const assignments = json.data.map((item: any) => ({
      id: item.id,
      subject_id: item.data.subject_id,
      subject_type: item.data.subject_type,
      srs_stage: item.data.srs_stage,
      unlocked_at: item.data.unlocked_at,
      started_at: item.data.started_at,
      passed_at: item.data.passed_at,
      burned_at: item.data.burned_at,
      available_at: item.data.available_at,
      resurrected_at: item.data.resurrected_at,
    }));

    allAssignments.push(...assignments);

    // Check for next page
    nextUrl = json.pages?.next_url || null;
  }

  return allAssignments;
}

/**
 * Check which subject IDs are missing from local cache
 */
async function getMissingSubjectIds(subjectIds: number[]): Promise<number[]> {
  const reviewItems = database.get<ReviewItem>('review_items');

  const existingItems = await reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('external_id', Q.oneOf(subjectIds.map(String)))
    )
    .fetch();

  const existingIds = new Set(existingItems.map(item => item.externalId));

  return subjectIds.filter(id => !existingIds.has(String(id)));
}

/**
 * Fetch subjects by IDs (batched)
 */
async function fetchSubjects(apiKey: string, subjectIds: number[]): Promise<WaniKaniSubject[]> {
  const allSubjects: WaniKaniSubject[] = [];

  for (let i = 0; i < subjectIds.length; i += SUBJECTS_BATCH_SIZE) {
    const batch = subjectIds.slice(i, i + SUBJECTS_BATCH_SIZE);
    const idsParam = batch.join(',');

    const response = await fetchWithTimeout(
      `${BASE_URL}/subjects?ids=${idsParam}`,
      apiKey
    );
    const json = await response.json();

    const subjects = json.data.map((item: any) => ({
      id: item.id,
      object: item.object,
      data: item.data,
    }));

    allSubjects.push(...subjects);
  }

  return allSubjects;
}

/**
 * Save subjects to WatermelonDB
 */
async function saveSubjectsToDatabase(subjects: WaniKaniSubject[]): Promise<void> {
  await database.write(async () => {
    const reviewItems = database.get<ReviewItem>('review_items');

    for (const subject of subjects) {
      const primaryMeaning = subject.data.meanings.find(m => m.primary)?.meaning ||
                            subject.data.meanings[0]?.meaning || '';

      const primaryReading = subject.data.readings?.find(r => r.primary)?.reading ||
                            subject.data.readings?.[0]?.reading || '';

      // Check if exists
      const existing = await reviewItems
        .query(
          Q.where('source', 'wanikani'),
          Q.where('external_id', String(subject.id))
        )
        .fetch();

      if (existing.length > 0) {
        // Update existing
        await existing[0].update(record => {
          record.characters = subject.data.characters || '';
          record.primaryMeaning = primaryMeaning;
          record.primaryReading = primaryReading;
          record.level = subject.data.level;
          record.dataPayloadString = JSON.stringify(subject.data);
        });
      }       else {
        // Create new - set nextReviewAt to future to exclude from queue until assignment syncs
        await reviewItems.create(record => {
          record.externalId = String(subject.id);
          record.source = 'wanikani';
          record.subjectType = subject.object as any;
          record.characters = subject.data.characters || '';
          record.primaryMeaning = primaryMeaning;
          record.primaryReading = primaryReading;
          record.level = subject.data.level;
          record.dataPayloadString = JSON.stringify(subject.data);
          record.srsStage = 0;
          record.nextReviewAt = Number.MAX_SAFE_INTEGER; // Far future - assignment will set real value
          record.availableAt = Number.MAX_SAFE_INTEGER;
          record.isUnlocked = false;
          record.isBurned = false;
          record.needsSync = false;
          record.meaningCorrect = 0;
          record.meaningIncorrect = 0;
          record.readingCorrect = 0;
          record.readingIncorrect = 0;
          record.totalReviews = 0;
          record.streak = 0;
        });
      }
    }
  });
}

/**
 * Save/update assignments to WatermelonDB
 */
async function saveAssignmentsToDatabase(assignments: WaniKaniAssignment[]): Promise<void> {
  await database.write(async () => {
    const reviewItems = database.get<ReviewItem>('review_items');

    for (const assignment of assignments) {
      const existing = await reviewItems
        .query(
          Q.where('source', 'wanikani'),
          Q.where('external_id', String(assignment.subject_id))
        )
        .fetch();

      if (existing.length > 0) {
        const item = existing[0];

        const wkAvailableAt = assignment.available_at
          ? new Date(assignment.available_at).getTime()
          : 0;
        const localLastReviewed = item.lastReviewedAt || 0;
        const hasLocalChanges = item.needsSync;

        await item.update(record => {
          const wkIsNewerByMargin = wkAvailableAt > (localLastReviewed + 10000);
          const useLocalData = hasLocalChanges || !wkIsNewerByMargin;

          if (useLocalData) {
            logger.debug('SyncConflict', `Keeping local data for ${assignment.subject_id}`);
            // If item has never been reviewed (nextReviewAt still at MAX_SAFE_INTEGER or 0), use WK data
            if (record.nextReviewAt === Number.MAX_SAFE_INTEGER || record.nextReviewAt === 0) {
              record.srsStage = assignment.srs_stage;
              record.nextReviewAt = wkAvailableAt;
              record.availableAt = wkAvailableAt;
            }
          } else {
            logger.debug('SyncConflict', `Using WK data for ${assignment.subject_id}`);
            record.srsStage = assignment.srs_stage;
            record.nextReviewAt = wkAvailableAt;
            record.availableAt = wkAvailableAt;
          }

          record.isUnlocked = assignment.unlocked_at !== null;
          record.isBurned = assignment.burned_at !== null;
        });
      } else {
        logger.warn('SyncAssignment', `Assignment for subject ${assignment.subject_id} found but subject not in DB (should not happen after subject sync)`);
      }
    }
  });
}

/**
 * Get review queue - items available for review (WaniKani)
 */
export async function getReviewQueue(limit: number = 10): Promise<ReviewItem[]> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  // Debug: log total items and unlocked items
  const allItems = await reviewItems.query(Q.where('source', 'wanikani')).fetch();
  const unlockedItems = await reviewItems.query(
    Q.where('source', 'wanikani'),
    Q.where('is_unlocked', true)
  ).fetch();
  logger.debug('ReviewQueue', `Total WK items: ${allItems.length}, Unlocked: ${unlockedItems.length}`);

  const queue = await reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('srs_stage', Q.gt(0)),
      Q.where('next_review_at', Q.lte(now)),
      Q.take(limit)
    )
    .fetch();

  // Log the queue items for debugging
  logger.debug('ReviewQueue', `Found ${queue.length} items for review. Now: ${now}`);
  queue.forEach(item => {
    logger.debug('ReviewQueue', `  - ${item.externalId} (${item.characters}): nextReview=${item.nextReviewAt}, diff=${now - item.nextReviewAt}ms`);
  });

  // Check for duplicates
  const externalIds = queue.map(i => i.externalId);
  const uniqueIds = new Set(externalIds);
  if (externalIds.length !== uniqueIds.size) {
    logger.warn('ReviewQueue', `DUPLICATES DETECTED! ${externalIds.length} items but only ${uniqueIds.size} unique IDs`);
  }

  // Shuffle queue (WaniKani-style: randomize to prevent pattern learning)
  const shuffled = queue.sort(() => Math.random() - 0.5);
  logger.debug('ReviewQueue', 'Queue shuffled to prevent pattern learning');

  return shuffled;
}

/**
 * Get total count of available reviews (WaniKani only)
 */
export async function getReviewCount(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  const totalItems = await reviewItems.query(Q.where('source', 'wanikani')).fetch();
  const unlockedItems = await reviewItems.query(
    Q.where('source', 'wanikani'),
    Q.where('is_unlocked', true)
  ).fetch();
  const burnedItems = await reviewItems.query(
    Q.where('source', 'wanikani'),
    Q.where('is_burned', true)
  ).fetch();

  logger.info('ReviewCount', `Total WK items in DB: ${totalItems.length}`);
  logger.info('ReviewCount', `Unlocked: ${unlockedItems.length}, Burned: ${burnedItems.length}`);

  const items = await reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('srs_stage', Q.gt(0)),
      Q.where('next_review_at', Q.lte(now))
    )
    .fetch();

  // Check for duplicates
  const externalIds = items.map(i => i.externalId);
  const uniqueIds = new Set(externalIds);
  if (externalIds.length !== uniqueIds.size) {
    logger.error('ReviewCount', `DUPLICATES IN AVAILABLE ITEMS: ${externalIds.length} items but ${uniqueIds.size} unique IDs`);
  }

  logger.info('ReviewCount', `Available for review: ${items.length} (displayed to user)`);

  return items.length;
}

/**
 * Submit review to WaniKani API
 */
async function submitReviewToWaniKani(
  subjectId: string,
  meaningIncorrect: number,
  readingIncorrect: number
): Promise<void> {
  const apiKey = await getApiKey('wanikani');
  if (!apiKey) {
    logger.warn('SubmitReview', 'No WaniKani API key found, skipping review submission');
    return;
  }

  try {
    // Get assignment ID for this subject
    const assignmentResponse = await fetch(
      `${BASE_URL}/assignments?subject_ids=${subjectId}&immediately_available_for_review`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Wanikani-Revision': '20170710',
        },
      }
    );

    if (!assignmentResponse.ok) {
      throw new Error(`Failed to get assignment: ${assignmentResponse.status}`);
    }

    const assignmentData = await assignmentResponse.json();
    const assignments = assignmentData.data;

    if (!assignments || assignments.length === 0) {
      logger.warn('SubmitReview', `No assignment found for subject ${subjectId}`);
      return;
    }

    const assignmentId = assignments[0].id;

    // Submit the review
    const reviewResponse = await fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Wanikani-Revision': '20170710',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        review: {
          assignment_id: assignmentId,
          incorrect_meaning_answers: meaningIncorrect,
          incorrect_reading_answers: readingIncorrect,
        },
      }),
    });

    if (!reviewResponse.ok) {
      const errorText = await reviewResponse.text();
      throw new Error(`Failed to submit review: ${reviewResponse.status} - ${errorText}`);
    }

    logger.info('SubmitReview', `Successfully submitted review for subject ${subjectId}`);
  } catch (error) {
    logger.error('SubmitReview', 'Failed to submit review to WaniKani', error);
    throw error;
  }
}

/**
 * Submit a complete review for an item (both meaning and reading)
 * Uses WaniKani-compliant SRS algorithm for stage advancement and intervals
 */
export async function submitCompleteReview(
  itemId: string,
  meaningIncorrect: number,
  readingIncorrect: number
): Promise<void> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const item = await reviewItems.find(itemId);

  const now = Date.now();
  const isFullyCorrect = meaningIncorrect === 0 && readingIncorrect === 0;
  
  const newStage = isFullyCorrect 
    ? advanceSRSStage(item.srsStage)
    : demoteSRSStage(item.srsStage);
  
  const nextReview = calculateNextReview(newStage);

  logger.info('SubmitReview', `Review for ${item.externalId}: stage ${item.srsStage} → ${newStage}, next: ${nextReview ? new Date(nextReview).toISOString() : 'burned'}`);

  await database.write(async () => {
    await item.update(record => {
      record.meaningCorrect += meaningIncorrect === 0 ? 1 : 0;
      record.meaningIncorrect += meaningIncorrect;
      record.readingCorrect += readingIncorrect === 0 ? 1 : 0;
      record.readingIncorrect += readingIncorrect;
      record.totalReviews += 1;
      record.lastReviewedAt = now;
      record.srsStage = newStage;
      record.nextReviewAt = nextReview ?? now + (365 * 24 * 60 * 60 * 1000);
      record.availableAt = nextReview ?? now + (365 * 24 * 60 * 60 * 1000);
      record.isBurned = nextReview === null;
      record.needsSync = true;
    });
  });

  try {
    await submitReviewToWaniKani(
      item.externalId,
      meaningIncorrect,
      readingIncorrect
    );

    logger.info('SubmitReview', `Successfully submitted review for ${item.externalId}`);

    await database.write(async () => {
      await item.update(record => {
        record.needsSync = false;
      });
    });

    logger.info('SubmitReview', 'Triggering sync to get updated SRS data from WaniKani');
    await syncWaniKani();
  } catch (error) {
    logger.error('SubmitReview', `Failed to submit review for ${item.externalId}:`, error);
    logger.warn('SubmitReview', 'Local stats updated, will retry sync later');
  }
}


/**
 * Fetch with timeout helper
 * Supports If-Modified-Since for 304 (Not Modified) responses
 */
async function fetchWithTimeout(
  url: string, 
  apiKey: string, 
  ifModifiedSince?: string
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Wanikani-Revision': '20170710',
  };

  // Add If-Modified-Since for incremental sync optimization
  if (ifModifiedSince) {
    headers['If-Modified-Since'] = ifModifiedSince;
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // 304 Not Modified = no changes, return empty data
    if (response.status === 304) {
      logger.debug('WaniKaniSync', 'Server returned 304 Not Modified, skipping fetch');
      return response;
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Get last sync timestamp from AsyncStorage
 */
async function getLastSyncTimestamp(): Promise<number | null> {
  try {
    const timestamp = await AsyncStorage.getItem(LAST_SYNC_TIMESTAMP_KEY);
    return timestamp ? parseInt(timestamp, 10) : null;
  } catch (error) {
    logger.error('WaniKaniSync', 'Failed to get last sync timestamp', error);
    return null;
  }
}

/**
 * Save last sync timestamp to AsyncStorage
 */
async function saveLastSyncTimestamp(timestamp: number): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_SYNC_TIMESTAMP_KEY, timestamp.toString());
    logger.debug('WaniKaniSync', `Saved last sync timestamp: ${new Date(timestamp).toISOString()}`);
  } catch (error) {
    logger.error('WaniKaniSync', 'Failed to save last sync timestamp', error);
  }
}

export async function clearPendingFlags(): Promise<{ success: number; errors: number }> {
  const apiKey = await getApiKey('wanikani');
  if (!apiKey) {
    throw new Error('WaniKani API key not found');
  }

  const reviewItems = database.get<ReviewItem>('review_items');
  const pending = await reviewItems.query(Q.where('needs_sync', true)).fetch();

  let successCount = 0;
  let errorCount = 0;

  for (const item of pending) {
    try {
      await database.write(async () => {
        await item.update((record) => {
          record.needsSync = false;
        });
      });
      successCount++;
    } catch (error) {
      logger.error('clearPendingFlags', `Failed to clear flag for item ${item.id}`, error);
      errorCount++;
    }
  }

  if (errorCount === 0) {
    await AsyncStorage.setItem(LAST_SYNC_TIMESTAMP_KEY, Date.now().toString());
    await AsyncStorage.setItem(SYNC_ERROR_COUNT_KEY, '0');
    await AsyncStorage.removeItem(LAST_SYNC_ERROR_KEY);
  } else {
    const currentErrorCount = await AsyncStorage.getItem(SYNC_ERROR_COUNT_KEY);
    await AsyncStorage.setItem(
      SYNC_ERROR_COUNT_KEY,
      (parseInt(currentErrorCount || '0', 10) + 1).toString()
    );
    await AsyncStorage.setItem(LAST_SYNC_ERROR_KEY, `Failed to sync ${errorCount} items`);
  }

  return { success: successCount, errors: errorCount };
}
