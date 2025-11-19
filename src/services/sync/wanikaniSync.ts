/**
 * WaniKani Sync Service
 *
 * Syncs WaniKani assignments and subjects to local WatermelonDB.
 */

import { database } from '@/database';
import { ReviewItem } from '@/database/models';
import { Q } from '@nozbe/watermelondb';
import { getApiKey } from '@/services/auth/storage';

const BASE_URL = 'https://api.wanikani.com/v2';
const TIMEOUT_MS = 30000;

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
 */
export async function syncWaniKani(): Promise<SyncResult> {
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
    // 1. Fetch all assignments with available reviews
    const assignments = await fetchAllAssignments(apiKey);
    result.assignmentsSynced = assignments.length;

    if (assignments.length === 0) {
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

  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(message);
  }

  return result;
}

/**
 * Fetch all assignments with pagination
 */
async function fetchAllAssignments(apiKey: string): Promise<WaniKaniAssignment[]> {
  const allAssignments: WaniKaniAssignment[] = [];
  let nextUrl: string | null = `${BASE_URL}/assignments?immediately_available_for_review=true`;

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
  const batchSize = 100;

  for (let i = 0; i < subjectIds.length; i += batchSize) {
    const batch = subjectIds.slice(i, i + batchSize);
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
      } else {
        // Create new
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
          record.nextReviewAt = 0;
          record.availableAt = 0;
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
        await existing[0].update(record => {
          record.srsStage = assignment.srs_stage;
          record.nextReviewAt = assignment.available_at
            ? new Date(assignment.available_at).getTime()
            : 0;
          record.availableAt = assignment.available_at
            ? new Date(assignment.available_at).getTime()
            : 0;
          record.isUnlocked = assignment.unlocked_at !== null;
          record.isBurned = assignment.burned_at !== null;
        });
      }
    }
  });
}

/**
 * Get review queue - items available for review
 */
export async function getReviewQueue(limit: number = 10): Promise<ReviewItem[]> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  return reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('next_review_at', Q.lte(now)),
      Q.take(limit)
    )
    .fetch();
}

/**
 * Get total count of available reviews
 */
export async function getReviewCount(): Promise<number> {
  const reviewItems = database.get<ReviewItem>('review_items');
  const now = Date.now();

  const items = await reviewItems
    .query(
      Q.where('source', 'wanikani'),
      Q.where('is_unlocked', true),
      Q.where('is_burned', false),
      Q.where('next_review_at', Q.lte(now))
    )
    .fetch();

  return items.length;
}

/**
 * Update item after review (local only for MVP)
 */
export async function updateAfterReview(
  itemId: string,
  isCorrect: boolean,
  questionType: 'meaning' | 'reading' = 'meaning'
): Promise<void> {
  await database.write(async () => {
    const reviewItems = database.get<ReviewItem>('review_items');
    const item = await reviewItems.find(itemId);

    await item.update(record => {
      // Update correct/incorrect counter based on question type
      if (isCorrect) {
        if (questionType === 'meaning') {
          record.meaningCorrect += 1;
        } else {
          record.readingCorrect += 1;
        }
        record.streak += 1;
        // Simple SRS: move to next stage, review in 4 hours
        record.srsStage = Math.min(record.srsStage + 1, 9);
        record.nextReviewAt = Date.now() + (4 * 60 * 60 * 1000);
      } else {
        if (questionType === 'meaning') {
          record.meaningIncorrect += 1;
        } else {
          record.readingIncorrect += 1;
        }
        record.streak = 0;
        // Drop SRS stage, review in 1 hour
        record.srsStage = Math.max(record.srsStage - 1, 0);
        record.nextReviewAt = Date.now() + (1 * 60 * 60 * 1000);
      }
      record.totalReviews += 1;
      record.lastReviewedAt = Date.now();
      record.needsSync = true;
    });
  });
}

/**
 * Fetch with timeout helper
 */
async function fetchWithTimeout(url: string, apiKey: string): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Wanikani-Revision': '20170710',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}
