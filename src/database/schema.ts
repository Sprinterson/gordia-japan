import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    // ============================================
    // UNIFIED REVIEW ITEMS TABLE
    // Core table that holds both WaniKani and Bunpro items
    // ============================================
    tableSchema({
      name: 'review_items',
      columns: [
        // Identifiers
        { name: 'external_id', type: 'string', isIndexed: true }, // WaniKani subject_id or Bunpro grammar_point_id
        { name: 'source', type: 'string', isIndexed: true }, // 'wanikani' | 'bunpro'
        { name: 'subject_type', type: 'string', isIndexed: true }, // 'radical' | 'kanji' | 'vocabulary' | 'grammar'

        // SRS Data (Unified)
        { name: 'srs_stage', type: 'number', isIndexed: true }, // 0-9 (unified scale)
        { name: 'next_review_at', type: 'number', isIndexed: true }, // timestamp
        { name: 'last_reviewed_at', type: 'number', isOptional: true },
        { name: 'available_at', type: 'number', isIndexed: true }, // when item becomes available

        // Stats
        { name: 'meaning_correct', type: 'number' },
        { name: 'meaning_incorrect', type: 'number' },
        { name: 'reading_correct', type: 'number' },
        { name: 'reading_incorrect', type: 'number' },
        { name: 'total_reviews', type: 'number' },
        { name: 'streak', type: 'number' },

        // Display Data (Quick Access)
        { name: 'characters', type: 'string', isOptional: true }, // 漢字 or grammar title
        { name: 'primary_meaning', type: 'string' },
        { name: 'primary_reading', type: 'string', isOptional: true },
        { name: 'level', type: 'number', isIndexed: true }, // WaniKani level or Bunpro JLPT level

        // Full Data Payload (JSON stringified)
        { name: 'data_payload', type: 'string' }, // Complete item data from API

        // Sync & Status
        { name: 'is_unlocked', type: 'boolean', isIndexed: true },
        { name: 'is_burned', type: 'boolean', isIndexed: true }, // Mastered
        { name: 'needs_sync', type: 'boolean', isIndexed: true }, // Pending upload to server
        { name: 'synced_at', type: 'number', isOptional: true },

        // Timestamps
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // ============================================
    // REVIEW SESSIONS
    // Track review session history
    // ============================================
    tableSchema({
      name: 'review_sessions',
      columns: [
        { name: 'started_at', type: 'number' },
        { name: 'completed_at', type: 'number', isOptional: true },
        { name: 'source', type: 'string' }, // 'wanikani' | 'bunpro' | 'mixed'
        { name: 'total_items', type: 'number' },
        { name: 'correct_count', type: 'number' },
        { name: 'incorrect_count', type: 'number' },
        { name: 'duration_ms', type: 'number', isOptional: true },
        { name: 'needs_sync', type: 'boolean', isIndexed: true },
      ],
    }),

    // ============================================
    // REVIEW ANSWERS
    // Individual answer records for analytics
    // ============================================
    tableSchema({
      name: 'review_answers',
      columns: [
        { name: 'review_item_id', type: 'string', isIndexed: true },
        { name: 'session_id', type: 'string', isIndexed: true },
        { name: 'question_type', type: 'string' }, // 'meaning' | 'reading'
        { name: 'is_correct', type: 'boolean' },
        { name: 'user_answer', type: 'string' },
        { name: 'time_ms', type: 'number' }, // Response time
        { name: 'created_at', type: 'number', isIndexed: true },
        { name: 'needs_sync', type: 'boolean', isIndexed: true },
      ],
    }),

    // ============================================
    // LESSONS QUEUE
    // Items waiting to be learned
    // ============================================
    tableSchema({
      name: 'lesson_items',
      columns: [
        { name: 'review_item_id', type: 'string', isIndexed: true },
        { name: 'position', type: 'number', isIndexed: true }, // Order in queue
        { name: 'is_completed', type: 'boolean', isIndexed: true },
        { name: 'completed_at', type: 'number', isOptional: true },
      ],
    }),

    // ============================================
    // USER SETTINGS & SYNC STATE
    // ============================================
    tableSchema({
      name: 'user_settings',
      columns: [
        { name: 'key', type: 'string', isIndexed: true },
        { name: 'value', type: 'string' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // ============================================
    // SYNC QUEUE
    // Pending operations to sync with servers
    // ============================================
    tableSchema({
      name: 'sync_queue',
      columns: [
        { name: 'operation_type', type: 'string' }, // 'review_submit' | 'lesson_complete'
        { name: 'target_source', type: 'string' }, // 'wanikani' | 'bunpro'
        { name: 'payload', type: 'string' }, // JSON stringified
        { name: 'attempts', type: 'number' },
        { name: 'last_attempt_at', type: 'number', isOptional: true },
        { name: 'error_message', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number', isIndexed: true },
      ],
    }),

    // ============================================
    // CACHED SUBJECTS
    // Full subject data cache for offline access
    // ============================================
    tableSchema({
      name: 'subjects_cache',
      columns: [
        { name: 'external_id', type: 'string', isIndexed: true },
        { name: 'source', type: 'string', isIndexed: true },
        { name: 'subject_type', type: 'string', isIndexed: true },
        { name: 'data', type: 'string' }, // Full JSON payload
        { name: 'fetched_at', type: 'number' },
      ],
    }),
  ],
});

export default schema;
