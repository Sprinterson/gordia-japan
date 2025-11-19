import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text, json, children, relation } from '@nozbe/watermelondb/decorators';

// ============================================
// TYPE DEFINITIONS
// ============================================

export type Source = 'wanikani' | 'bunpro';
export type SubjectType = 'radical' | 'kanji' | 'vocabulary' | 'grammar';
export type QuestionType = 'meaning' | 'reading';

// WaniKani Payload Structure
export interface WaniKaniPayload {
  meanings: Array<{ meaning: string; primary: boolean; accepted_answer: boolean }>;
  readings?: Array<{ reading: string; primary: boolean; type: string }>;
  component_subject_ids?: number[];
  amalgamation_subject_ids?: number[];
  meaning_mnemonic?: string;
  reading_mnemonic?: string;
  auxiliary_meanings?: Array<{ meaning: string; type: string }>;
  parts_of_speech?: string[];
  context_sentences?: Array<{ en: string; ja: string }>;
}

// Bunpro Payload Structure
export interface BunproPayload {
  title: string;
  meaning: string;
  structure: string;
  level: string; // N5, N4, N3, N2, N1
  lesson_id: number;
  nuance?: string;
  caution?: string;
  example_sentences: Array<{
    japanese: string;
    english: string;
    audio_url?: string;
  }>;
  related_grammar?: Array<{ id: number; title: string }>;
  alternate_grammar?: Array<{ id: number; title: string }>;
}

export type DataPayload = WaniKaniPayload | BunproPayload;

// ============================================
// MODELS
// ============================================

export class ReviewItem extends Model {
  static table = 'review_items';
  static associations = {
    review_answers: { type: 'has_many' as const, foreignKey: 'review_item_id' },
    lesson_items: { type: 'has_many' as const, foreignKey: 'review_item_id' },
  };

  // Identifiers
  @text('external_id') externalId!: string;
  @text('source') source!: Source;
  @text('subject_type') subjectType!: SubjectType;

  // SRS Data
  @field('srs_stage') srsStage!: number;
  @field('next_review_at') nextReviewAt!: number;
  @field('last_reviewed_at') lastReviewedAt?: number;
  @field('available_at') availableAt!: number;

  // Stats
  @field('meaning_correct') meaningCorrect!: number;
  @field('meaning_incorrect') meaningIncorrect!: number;
  @field('reading_correct') readingCorrect!: number;
  @field('reading_incorrect') readingIncorrect!: number;
  @field('total_reviews') totalReviews!: number;
  @field('streak') streak!: number;

  // Display Data
  @text('characters') characters?: string;
  @text('primary_meaning') primaryMeaning!: string;
  @text('primary_reading') primaryReading?: string;
  @field('level') level!: number;

  // Full Payload
  @text('data_payload') dataPayloadString!: string;

  // Status
  @field('is_unlocked') isUnlocked!: boolean;
  @field('is_burned') isBurned!: boolean;
  @field('needs_sync') needsSync!: boolean;
  @field('synced_at') syncedAt?: number;

  // Timestamps
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  // Relations
  @children('review_answers') answers!: any;
  @children('lesson_items') lessonItems!: any;

  // Computed Properties
  get dataPayload(): DataPayload {
    return JSON.parse(this.dataPayloadString);
  }

  get accuracy(): number {
    const total = this.meaningCorrect + this.meaningIncorrect + this.readingCorrect + this.readingIncorrect;
    if (total === 0) return 0;
    return ((this.meaningCorrect + this.readingCorrect) / total) * 100;
  }

  get isAvailableForReview(): boolean {
    return this.nextReviewAt <= Date.now() && this.isUnlocked && !this.isBurned;
  }

  get srsName(): string {
    const stages = ['Apprentice 1', 'Apprentice 2', 'Apprentice 3', 'Apprentice 4', 'Guru 1', 'Guru 2', 'Master', 'Enlightened', 'Burned'];
    return stages[this.srsStage] || 'Unknown';
  }
}

export class ReviewSession extends Model {
  static table = 'review_sessions';
  static associations = {
    review_answers: { type: 'has_many' as const, foreignKey: 'session_id' },
  };

  @field('started_at') startedAt!: number;
  @field('completed_at') completedAt?: number;
  @text('source') source!: Source | 'mixed';
  @field('total_items') totalItems!: number;
  @field('correct_count') correctCount!: number;
  @field('incorrect_count') incorrectCount!: number;
  @field('duration_ms') durationMs?: number;
  @field('needs_sync') needsSync!: boolean;

  @children('review_answers') answers!: any;

  get accuracy(): number {
    const total = this.correctCount + this.incorrectCount;
    if (total === 0) return 0;
    return (this.correctCount / total) * 100;
  }
}

export class ReviewAnswer extends Model {
  static table = 'review_answers';
  static associations = {
    review_items: { type: 'belongs_to' as const, key: 'review_item_id' },
    review_sessions: { type: 'belongs_to' as const, key: 'session_id' },
  };

  @text('review_item_id') reviewItemId!: string;
  @text('session_id') sessionId!: string;
  @text('question_type') questionType!: QuestionType;
  @field('is_correct') isCorrect!: boolean;
  @text('user_answer') userAnswer!: string;
  @field('time_ms') timeMs!: number;
  @field('created_at') createdAt!: number;
  @field('needs_sync') needsSync!: boolean;

  @relation('review_items', 'review_item_id') reviewItem!: any;
  @relation('review_sessions', 'session_id') session!: any;
}

export class LessonItem extends Model {
  static table = 'lesson_items';
  static associations = {
    review_items: { type: 'belongs_to' as const, key: 'review_item_id' },
  };

  @text('review_item_id') reviewItemId!: string;
  @field('position') position!: number;
  @field('is_completed') isCompleted!: boolean;
  @field('completed_at') completedAt?: number;

  @relation('review_items', 'review_item_id') reviewItem!: any;
}

export class UserSetting extends Model {
  static table = 'user_settings';

  @text('key') key!: string;
  @text('value') value!: string;
  @field('updated_at') updatedAt!: number;
}

export class SyncQueueItem extends Model {
  static table = 'sync_queue';

  @text('operation_type') operationType!: string;
  @text('target_source') targetSource!: Source;
  @text('payload') payload!: string;
  @field('attempts') attempts!: number;
  @field('last_attempt_at') lastAttemptAt?: number;
  @text('error_message') errorMessage?: string;
  @field('created_at') createdAt!: number;
}

export class SubjectCache extends Model {
  static table = 'subjects_cache';

  @text('external_id') externalId!: string;
  @text('source') source!: Source;
  @text('subject_type') subjectType!: SubjectType;
  @text('data') data!: string;
  @field('fetched_at') fetchedAt!: number;
}

// Model Registry for WatermelonDB
export const modelClasses = [
  ReviewItem,
  ReviewSession,
  ReviewAnswer,
  LessonItem,
  UserSetting,
  SyncQueueItem,
  SubjectCache,
];
