import { Database } from '@nozbe/watermelondb';
import { ReviewItem } from './models';

/**
 * Seed the database with mock review items for testing
 * Injects kanji, vocabulary, and grammar items with various SRS stages
 */
export async function seedDatabase(database: Database): Promise<void> {
  await database.write(async () => {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // ============================================
    // KANJI ITEMS (3 items, srs_stage: 2, 5, 8)
    // ============================================
    const kanjiItems = [
      {
        externalId: 'wk_kanji_1',
        characters: '水',
        primaryMeaning: 'water',
        primaryReading: 'みず',
        srsStage: 2,
        level: 1,
        dataPayload: {
          meanings: [{ meaning: 'water', primary: true, accepted_answer: true }],
          readings: [{ reading: 'みず', primary: true, type: 'onyomi' }],
          meaning_mnemonic: 'Water flows down',
          reading_mnemonic: 'Read as みず',
        },
      },
      {
        externalId: 'wk_kanji_2',
        characters: '猫',
        primaryMeaning: 'cat',
        primaryReading: 'ねこ',
        srsStage: 5,
        level: 2,
        dataPayload: {
          meanings: [{ meaning: 'cat', primary: true, accepted_answer: true }],
          readings: [{ reading: 'ねこ', primary: true, type: 'kunyomi' }],
          meaning_mnemonic: 'A cat with fur',
          reading_mnemonic: 'Read as ねこ',
        },
      },
      {
        externalId: 'wk_kanji_3',
        characters: '桜',
        primaryMeaning: 'cherry blossom',
        primaryReading: 'さくら',
        srsStage: 8,
        level: 3,
        dataPayload: {
          meanings: [{ meaning: 'cherry blossom', primary: true, accepted_answer: true }],
          readings: [{ reading: 'さくら', primary: true, type: 'kunyomi' }],
          meaning_mnemonic: 'Beautiful cherry blossoms',
          reading_mnemonic: 'Read as さくら',
        },
      },
    ];

    for (const item of kanjiItems) {
      await database.get<ReviewItem>('review_items').create((record) => {
        record.externalId = item.externalId;
        record.source = 'wanikani';
        record.subjectType = 'kanji';
        record.characters = item.characters;
        record.primaryMeaning = item.primaryMeaning;
        record.primaryReading = item.primaryReading;
        record.srsStage = item.srsStage;
        record.level = item.level;
        record.dataPayloadString = JSON.stringify(item.dataPayload);
        record.nextReviewAt = now - oneDayMs * item.srsStage; // Available for review
        record.availableAt = now - oneDayMs * 10; // Available 10 days ago
        record.isUnlocked = true;
        record.isBurned = false;
        record.needsSync = false;
        record.meaningCorrect = item.srsStage > 0 ? item.srsStage * 2 : 0;
        record.meaningIncorrect = 0;
        record.readingCorrect = item.srsStage > 0 ? item.srsStage * 2 : 0;
        record.readingIncorrect = 0;
        record.totalReviews = item.srsStage * 2;
        record.streak = item.srsStage;
        // Use _raw to bypass @readonly protection for timestamps
        record._raw.created_at = now - oneDayMs * 20;
        record._raw.updated_at = now - oneDayMs * item.srsStage;
      });
    }

    // ============================================
    // VOCABULARY ITEMS (3 items)
    // ============================================
    const vocabItems = [
      {
        externalId: 'wk_vocab_1',
        characters: '学生',
        primaryMeaning: 'student',
        primaryReading: 'がくせい',
        srsStage: 3,
        level: 1,
        dataPayload: {
          meanings: [{ meaning: 'student', primary: true, accepted_answer: true }],
          readings: [{ reading: 'がくせい', primary: true, type: 'onyomi' }],
          parts_of_speech: ['noun'],
          context_sentences: [
            { en: 'I am a student.', ja: '私は学生です。' },
          ],
        },
      },
      {
        externalId: 'wk_vocab_2',
        characters: '先生',
        primaryMeaning: 'teacher',
        primaryReading: 'せんせい',
        srsStage: 4,
        level: 2,
        dataPayload: {
          meanings: [{ meaning: 'teacher', primary: true, accepted_answer: true }],
          readings: [{ reading: 'せんせい', primary: true, type: 'onyomi' }],
          parts_of_speech: ['noun'],
          context_sentences: [
            { en: 'My teacher is kind.', ja: '私の先生は優しいです。' },
          ],
        },
      },
      {
        externalId: 'wk_vocab_3',
        characters: '日本',
        primaryMeaning: 'Japan',
        primaryReading: 'にほん',
        srsStage: 6,
        level: 3,
        dataPayload: {
          meanings: [{ meaning: 'Japan', primary: true, accepted_answer: true }],
          readings: [{ reading: 'にほん', primary: true, type: 'onyomi' }],
          parts_of_speech: ['noun'],
          context_sentences: [
            { en: 'I live in Japan.', ja: '私は日本に住んでいます。' },
          ],
        },
      },
    ];

    for (const item of vocabItems) {
      await database.get<ReviewItem>('review_items').create((record) => {
        record.externalId = item.externalId;
        record.source = 'wanikani';
        record.subjectType = 'vocabulary';
        record.characters = item.characters;
        record.primaryMeaning = item.primaryMeaning;
        record.primaryReading = item.primaryReading;
        record.srsStage = item.srsStage;
        record.level = item.level;
        record.dataPayloadString = JSON.stringify(item.dataPayload);
        record.nextReviewAt = now - oneDayMs * item.srsStage;
        record.availableAt = now - oneDayMs * 10;
        record.isUnlocked = true;
        record.isBurned = false;
        record.needsSync = false;
        record.meaningCorrect = item.srsStage > 0 ? item.srsStage * 2 : 0;
        record.meaningIncorrect = 0;
        record.readingCorrect = item.srsStage > 0 ? item.srsStage * 2 : 0;
        record.readingIncorrect = 0;
        record.totalReviews = item.srsStage * 2;
        record.streak = item.srsStage;
        // Use _raw to bypass @readonly protection for timestamps
        record._raw.created_at = now - oneDayMs * 20;
        record._raw.updated_at = now - oneDayMs * item.srsStage;
      });
    }

    // ============================================
    // GRAMMAR ITEMS (2 items, source: bunpro)
    // ============================================
    const grammarItems = [
      {
        externalId: 'bp_grammar_1',
        characters: 'は (topic marker)',
        primaryMeaning: 'topic particle',
        srsStage: 1,
        level: 5, // N5
        dataPayload: {
          title: 'は (topic marker)',
          meaning: 'Indicates the topic of the sentence',
          structure: 'Noun + は',
          level: 'N5',
          lesson_id: 1,
          example_sentences: [
            {
              japanese: '私は学生です。これは本です。あれは猫です。今日は良い天気です。',
              english: 'I am a student. This is a book. That is a cat. Today is good weather.',
            },
          ],
        },
      },
      {
        externalId: 'bp_grammar_2',
        characters: 'を (object marker)',
        primaryMeaning: 'object particle',
        srsStage: 2,
        level: 5, // N5
        dataPayload: {
          title: 'を (object marker)',
          meaning: 'Marks the direct object of a verb',
          structure: 'Noun + を + Verb',
          level: 'N5',
          lesson_id: 2,
          example_sentences: [
            {
              japanese: '私は本を読みます。彼はコーヒーを飲みます。彼女は音楽を聞きます。',
              english: 'I read a book. He drinks coffee. She listens to music.',
            },
          ],
        },
      },
    ];

    for (const item of grammarItems) {
      await database.get<ReviewItem>('review_items').create((record) => {
        record.externalId = item.externalId;
        record.source = 'bunpro';
        record.subjectType = 'grammar';
        record.characters = item.characters;
        record.primaryMeaning = item.primaryMeaning;
        record.srsStage = item.srsStage;
        record.level = item.level;
        record.dataPayloadString = JSON.stringify(item.dataPayload);
        record.nextReviewAt = now - oneDayMs * item.srsStage;
        record.availableAt = now - oneDayMs * 10;
        record.isUnlocked = true;
        record.isBurned = false;
        record.needsSync = false;
        record.meaningCorrect = item.srsStage > 0 ? item.srsStage * 2 : 0;
        record.meaningIncorrect = 0;
        record.readingCorrect = 0;
        record.readingIncorrect = 0;
        record.totalReviews = item.srsStage * 2;
        record.streak = item.srsStage;
        // Use _raw to bypass @readonly protection for timestamps
        record._raw.created_at = now - oneDayMs * 20;
        record._raw.updated_at = now - oneDayMs * item.srsStage;
      });
    }
  });
}

