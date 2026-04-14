import { initDatabase, getDatabase, saveDatabase } from '../utils/db.js';

async function migrate() {
  await initDatabase();
  const db = getDatabase();

  // 检查 review 字段是否已存在
  const columns = db.exec("PRAGMA table_info(borrow_records)");
  const hasReview = columns[0]?.values?.some((col: unknown[]) => col[1] === 'review');

  if (hasReview) {
    console.log('review 字段已存在，无需迁移');
    return;
  }

  // 添加 review 字段
  try {
    db.run('ALTER TABLE borrow_records ADD COLUMN review TEXT');
    saveDatabase();
    console.log('成功添加 review 字段');
  } catch (err) {
    console.error('添加字段失败:', err);
  }
}

migrate().catch(console.error);