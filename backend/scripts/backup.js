/**
 * Automated backup script
 * Usage: node scripts/backup.js
 * Schedule with: node-cron or OS cron job
 * 
 * Creates a MongoDB dump and optionally uploads to Cloudinary/S3
 */

require('dotenv').config({ path: '../.env' });
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');

const BACKUP_DIR = path.join(__dirname, '../backups');
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wedperfect';
const DB_NAME = 'wedperfect';
const MAX_BACKUPS = parseInt(process.env.MAX_BACKUP_FILES || '7'); // Keep last 7 days

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const backupName = `wedperfect_backup_${timestamp}`;
const backupPath = path.join(BACKUP_DIR, backupName);
const archivePath = `${backupPath}.zip`;

/**
 * Ensure backup directory exists
 */
const ensureBackupDir = () => {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
};

/**
 * Run mongodump
 */
const runMongodump = () => {
  return new Promise((resolve, reject) => {
    const cmd = `mongodump --uri="${MONGO_URI}" --out="${backupPath}"`;
    console.log('📦 Running mongodump...');
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`mongodump failed: ${error.message}`));
        return;
      }
      resolve();
    });
  });
};

/**
 * Archive backup folder to ZIP
 */
const archiveBackup = () => {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(archivePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      const sizeMB = (archive.pointer() / 1024 / 1024).toFixed(2);
      console.log(`✅ Archive created: ${backupName}.zip (${sizeMB} MB)`);
      resolve(archivePath);
    });

    archive.on('error', reject);
    archive.pipe(output);
    archive.directory(backupPath, false);
    archive.finalize();
  });
};

/**
 * Clean up old backups (keep only last MAX_BACKUPS)
 */
const cleanOldBackups = () => {
  const files = fs.readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.zip') && f.startsWith('wedperfect_backup_'))
    .map((f) => ({ name: f, time: fs.statSync(path.join(BACKUP_DIR, f)).mtime }))
    .sort((a, b) => b.time - a.time);

  const toDelete = files.slice(MAX_BACKUPS);
  toDelete.forEach(({ name }) => {
    fs.unlinkSync(path.join(BACKUP_DIR, name));
    console.log(`🗑️  Deleted old backup: ${name}`);
  });

  console.log(`📁 Backup retention: keeping last ${MAX_BACKUPS} backups (${files.length - toDelete.length} remaining)`);
};

/**
 * Remove temp dump directory
 */
const cleanup = () => {
  if (fs.existsSync(backupPath)) {
    fs.rmSync(backupPath, { recursive: true, force: true });
  }
};

/**
 * Main backup runner
 */
const runBackup = async () => {
  console.log(`\n🗄️  WedPerfect Database Backup`);
  console.log(`📅 ${new Date().toLocaleString('en-IN')}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    ensureBackupDir();
    await runMongodump();
    const archiveFile = await archiveBackup();
    cleanup(); // Remove temp dump dir
    cleanOldBackups();

    console.log('\n✅ Backup completed successfully!');
    console.log(`📂 Location: ${archiveFile}`);
  } catch (error) {
    console.error(`\n❌ Backup failed: ${error.message}`);
    cleanup();
    process.exit(1);
  }
};

runBackup();
