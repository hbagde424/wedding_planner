/**
 * database migration script
 * Usage: node scripts/migrate.js
 * 
 * Applies one-time data migrations to the existing MongoDB database.
 * Each migration is idempotent — safe to re-run.
 */

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wedperfect';

// ─── Migration definitions ────────────────────────────────────────────────────
const migrations = [
  {
    name: '001_add_isDeleted_to_weddings',
    async up(db) {
      const result = await db.collection('weddings').updateMany(
        { isDeleted: { $exists: false } },
        { $set: { isDeleted: false } }
      );
      return `Updated ${result.modifiedCount} wedding documents`;
    },
  },
  {
    name: '002_add_rsvpToken_to_guests',
    async up(db) {
      const crypto = require('crypto');
      const guests = await db.collection('guests').find({ rsvpToken: { $exists: false } }).toArray();
      const ops = guests.map((g) => ({
        updateOne: {
          filter: { _id: g._id },
          update: { $set: { rsvpToken: crypto.randomBytes(16).toString('hex') } },
        },
      }));
      if (ops.length > 0) await db.collection('guests').bulkWrite(ops);
      return `Added rsvpToken to ${ops.length} guests`;
    },
  },
  {
    name: '003_add_ticketNumber_to_support',
    async up(db) {
      const tickets = await db.collection('supporttickets').find({ ticketNumber: { $exists: false } }).toArray();
      const ops = tickets.map((t, i) => ({
        updateOne: {
          filter: { _id: t._id },
          update: { $set: { ticketNumber: `WP-${String(i + 1001).padStart(6, '0')}` } },
        },
      }));
      if (ops.length > 0) await db.collection('supporttickets').bulkWrite(ops);
      return `Added ticketNumber to ${ops.length} tickets`;
    },
  },
  {
    name: '004_create_indexes',
    async up(db) {
      await db.collection('guests').createIndex({ rsvpToken: 1 });
      await db.collection('guests').createIndex({ weddingId: 1, rsvpStatus: 1 });
      await db.collection('weddings').createIndex({ userId: 1, status: 1 });
      await db.collection('vendors').createIndex({ category: 1, isApproved: 1 });
      await db.collection('coupons').createIndex({ code: 1 }, { unique: true });
      await db.collection('blogs').createIndex({ slug: 1 }, { unique: true });
      await db.collection('itineraries').createIndex({ weddingId: 1 }, { unique: true });
      return 'Created all required indexes';
    },
  },
];

// ─── Migration runner ─────────────────────────────────────────────────────────
async function runMigrations() {
  console.log('🔄 Starting database migrations...\n');

  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;

    // Create migrations collection if it doesn't exist
    const migrationsCollection = db.collection('_migrations');

    // Get already applied migrations
    const applied = await migrationsCollection.find({}).toArray();
    const appliedNames = new Set(applied.map((m) => m.name));

    let ran = 0, skipped = 0;

    for (const migration of migrations) {
      if (appliedNames.has(migration.name)) {
        console.log(`  ⏭️  Skipping: ${migration.name} (already applied)`);
        skipped++;
        continue;
      }

      console.log(`  🔧 Running: ${migration.name}...`);
      try {
        const result = await migration.up(db);
        await migrationsCollection.insertOne({
          name: migration.name,
          appliedAt: new Date(),
          result,
        });
        console.log(`  ✅ Done: ${migration.name} — ${result}`);
        ran++;
      } catch (error) {
        console.error(`  ❌ Failed: ${migration.name} — ${error.message}`);
        throw error;
      }
    }

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`✅ Migrations complete: ${ran} ran, ${skipped} skipped`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runMigrations();
