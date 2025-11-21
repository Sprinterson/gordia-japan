const sqlite3 = require('better-sqlite3');
const fs = require('fs');

// Trouver le fichier DB le plus récent
const dbPath = process.argv[2] || './db.db'; // Tu devras me donner le vrai path

if (!fs.existsSync(dbPath)) {
  console.log('DB file not found. Please provide the correct path.');
  console.log('Typically in: ~/Library/Developer/CoreSimulator/Devices/[UUID]/data/Containers/Data/Application/[UUID]/Documents/watermelon.db');
  process.exit(1);
}

const db = sqlite3(dbPath);

// Count total items
const total = db.prepare('SELECT COUNT(*) as count FROM review_items WHERE source = "wanikani"').get();
console.log(`Total WaniKani items in DB: ${total.count}`);

// Count unlocked
const unlocked = db.prepare('SELECT COUNT(*) as count FROM review_items WHERE source = "wanikani" AND is_unlocked = 1').get();
console.log(`Unlocked items: ${unlocked.count}`);

// Count burned
const burned = db.prepare('SELECT COUNT(*) as count FROM review_items WHERE source = "wanikani" AND is_burned = 1').get();
console.log(`Burned items: ${burned.count}`);

// Count available now
const now = Date.now();
const available = db.prepare('SELECT COUNT(*) as count FROM review_items WHERE source = "wanikani" AND is_unlocked = 1 AND is_burned = 0 AND next_review_at <= ?').get(now);
console.log(`Available for review NOW: ${available.count}`);

// Check for duplicates
const duplicates = db.prepare(`
  SELECT external_id, COUNT(*) as count 
  FROM review_items 
  WHERE source = "wanikani" 
  GROUP BY external_id 
  HAVING count > 1
`).all();

if (duplicates.length > 0) {
  console.log(`\nDUPLICATES FOUND: ${duplicates.length} external_ids with multiple entries`);
  duplicates.slice(0, 5).forEach(d => {
    console.log(`  - ${d.external_id}: ${d.count} copies`);
  });
}

// Sample of items
console.log('\nSample of 5 items:');
const sample = db.prepare('SELECT external_id, characters, srs_stage, is_unlocked, is_burned, next_review_at FROM review_items WHERE source = "wanikani" LIMIT 5').all();
sample.forEach(item => {
  const available = item.next_review_at <= now ? 'AVAILABLE' : 'FUTURE';
  console.log(`  ${item.characters} (${item.external_id}): SRS ${item.srs_stage}, unlocked=${item.is_unlocked}, burned=${item.is_burned} [${available}]`);
});

db.close();
