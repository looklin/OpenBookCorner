import initSqlJs, { Database } from 'sql.js';
import * as path from 'path';
import * as fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'database.db');

let db: Database | null = null;

const SCHEMA = `
-- 启用外键约束
PRAGMA foreign_keys = ON;

-- 1. 图书表
CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    cover TEXT,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'available',
    contributor TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_created_at ON books(created_at DESC);

-- 2. 图书标签关联表
CREATE TABLE IF NOT EXISTS book_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id TEXT NOT NULL,
    tag TEXT NOT NULL,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_book_tags_book_id ON book_tags(book_id);
CREATE INDEX IF NOT EXISTS idx_book_tags_tag ON book_tags(tag);

-- 3. 借阅记录表
CREATE TABLE IF NOT EXISTS borrow_records (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL,
    borrower_name TEXT NOT NULL,
    borrower_contact TEXT NOT NULL,
    borrow_time INTEGER NOT NULL,
    return_time INTEGER,
    status TEXT NOT NULL DEFAULT 'active',
    review TEXT,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_borrow_records_book_id ON borrow_records(book_id);
CREATE INDEX IF NOT EXISTS idx_borrow_records_status ON borrow_records(status);
CREATE INDEX IF NOT EXISTS idx_borrow_records_borrow_time ON borrow_records(borrow_time DESC);

-- 4. 心愿单表
CREATE TABLE IF NOT EXISTS wishlist (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    user TEXT NOT NULL,
    votes INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wishlist_votes ON wishlist(votes DESC);
CREATE INDEX IF NOT EXISTS idx_wishlist_created_at ON wishlist(created_at DESC);

-- 5. 心愿投票记录表
CREATE TABLE IF NOT EXISTS wishlist_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wishlist_id TEXT NOT NULL,
    user_identifier TEXT NOT NULL,
    voted_at INTEGER NOT NULL,
    FOREIGN KEY (wishlist_id) REFERENCES wishlist(id) ON DELETE CASCADE,
    UNIQUE(wishlist_id, user_identifier)
);

CREATE INDEX IF NOT EXISTS idx_wishlist_votes_wishlist_id ON wishlist_votes(wishlist_id);

-- 6. 活动动态表
CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    user TEXT NOT NULL,
    content TEXT NOT NULL,
    related_id TEXT,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(type);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);

-- 7. 横幅表
CREATE TABLE IF NOT EXISTS banners (
    id TEXT PRIMARY KEY,
    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL,
    uploader_name TEXT NOT NULL,
    message TEXT,
    theme TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_banners_is_active ON banners(is_active);

-- 8. 文件上传记录表
CREATE TABLE IF NOT EXISTS uploads (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    uploader TEXT,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_uploads_file_type ON uploads(file_type);
CREATE INDEX IF NOT EXISTS idx_uploads_created_at ON uploads(created_at DESC);
`;

export async function initDatabase(): Promise<void> {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    // 检查是否需要添加review字段（兼容旧数据库）
    try {
      db.run('ALTER TABLE borrow_records ADD COLUMN review TEXT');
      saveDatabase();
    } catch {
      // 字段已存在，忽略错误
    }
  } else {
    db = new SQL.Database();
    // 执行建表语句（拆分成单条SQL执行）
    const statements = SCHEMA.split(';').filter(s => s.trim());
    for (const stmt of statements) {
      db.run(stmt);
    }
    saveDatabase();
  }
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function saveDatabase(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

export function run(sql: string, params: (string | number | null)[] = []): void {
  const database = getDatabase();
  database.run(sql, params);
  saveDatabase();
}

export function get<T = Record<string, unknown>>(sql: string, params: (string | number | null)[] = []): T | undefined {
  const database = getDatabase();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject() as T;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function all<T = Record<string, unknown>>(sql: string, params: (string | number | null)[] = []): T[] {
  const database = getDatabase();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const results: T[] = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return results;
}

export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function getTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}