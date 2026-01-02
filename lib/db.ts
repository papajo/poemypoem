import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'poemypoem.db');
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      credits INTEGER DEFAULT 10,
      subscription_tier TEXT DEFAULT 'free',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Content table
  db.exec(`
    CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL CHECK(type IN ('poem', 'story', 'coloring_book')),
      input_text TEXT NOT NULL,
      generated_content TEXT NOT NULL,
      metadata TEXT,
      is_favorite INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Reviews table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_id INTEGER NOT NULL,
      user_id INTEGER,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      feedback TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (content_id) REFERENCES content(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Fine-tuning data table
  db.exec(`
    CREATE TABLE IF NOT EXISTS fine_tuning_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_id INTEGER NOT NULL,
      user_id INTEGER,
      original_content TEXT NOT NULL,
      edited_content TEXT NOT NULL,
      feedback TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (content_id) REFERENCES content(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Subscription plans table
  db.exec(`
    CREATE TABLE IF NOT EXISTS subscription_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      tier TEXT UNIQUE NOT NULL,
      price_monthly REAL,
      credits_per_month INTEGER,
      features TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Insert default subscription plans
  const plans = db.prepare('SELECT COUNT(*) as count FROM subscription_plans').get() as { count: number };
  if (plans.count === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO subscription_plans (name, tier, price_monthly, credits_per_month, features)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertPlan.run('Free', 'free', 0, 10, JSON.stringify(['Basic content generation', 'Limited credits']));
    insertPlan.run('Pro', 'pro', 9.99, 100, JSON.stringify(['Unlimited content generation', 'Priority support', 'Advanced fine-tuning']));
    insertPlan.run('Premium', 'premium', 19.99, 500, JSON.stringify(['Unlimited everything', 'Priority support', 'Advanced fine-tuning', 'Bulk generation']));
  }
}

// Initialize on import
initDatabase();

export default db;

