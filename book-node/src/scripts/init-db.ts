import { initDatabase, get, all, run, generateId, getTimestamp } from '../utils/db.js';

async function seedDatabase() {
  await initDatabase();
  console.log('数据库初始化完成');

  // 检查是否有数据
  const countResult = get<{ total: number }>('SELECT COUNT(*) as total FROM books', []);
  if (countResult && countResult.total > 0) {
    console.log('数据库已有数据，跳过初始化');
    return;
  }

  const now = getTimestamp();

  // 添加示例图书
  const sampleBooks = [
    {
      id: generateId(),
      title: '三体',
      author: '刘慈欣',
      cover: '/assert/book-ai-line.svg',
      description: '地球文明向宇宙发出的第一声啼鸣，以太阳为中心，以光速向宇宙深处飞驰...',
      tags: ['科幻', '中国文学'],
      contributor: '管理员'
    },
    {
      id: generateId(),
      title: '百年孤独',
      author: '加西亚·马尔克斯',
      cover: '/assert/book-ai-line.svg',
      description: '魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事...',
      tags: ['文学', '外国文学', '经典'],
      contributor: '管理员'
    },
    {
      id: generateId(),
      title: '活着',
      author: '余华',
      cover: '/assert/book-ai-line.svg',
      description: '讲述了农村人福贵悲惨的人生遭遇...',
      tags: ['文学', '中国文学', '现实主义'],
      contributor: '管理员'
    },
    {
      id: generateId(),
      title: '小王子',
      author: '圣埃克苏佩里',
      cover: '/assert/book-ai-line.svg',
      description: '以一位飞行员作为故事叙述者，讲述了小王子从自己星球出发前往地球的过程中...',
      tags: ['童话', '外国文学', '经典'],
      contributor: '管理员'
    },
    {
      id: generateId(),
      title: '围城',
      author: '钱钟书',
      cover: '/assert/book-ai-line.svg',
      description: '表现抗战初期中国知识分子的群相...',
      tags: ['文学', '中国文学', '讽刺'],
      contributor: '管理员'
    }
  ];

  for (const book of sampleBooks) {
    run(
      'INSERT INTO books (id, title, author, cover, description, status, contributor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [book.id, book.title, book.author, book.cover, book.description, 'available', book.contributor, now, now]
    );

    for (const tag of book.tags) {
      run('INSERT INTO book_tags (book_id, tag) VALUES (?, ?)', [book.id, tag]);
    }

    // 添加活动记录
    const activityId = generateId();
    run(
      'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [activityId, 'contribute', book.contributor, `捐赠了《${book.title}》`, book.id, now]
    );
  }

  console.log(`已添加 ${sampleBooks.length} 本示例图书`);

  // 添加示例心愿
  const sampleWishlist = [
    { title: '1984', user: '张三' },
    { title: '动物农场', user: '李四' },
    { title: '人类简史', user: '王五' }
  ];

  for (const wish of sampleWishlist) {
    const id = generateId();
    run(
      'INSERT INTO wishlist (id, title, user, votes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, wish.title, wish.user, Math.floor(Math.random() * 10) + 1, now, now]
    );

    const activityId = generateId();
    run(
      'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [activityId, 'request', wish.user, `许愿《${wish.title}》`, id, now]
    );
  }

  console.log(`已添加 ${sampleWishlist.length} 个示例心愿`);

  // 添加示例横幅
  const bannerId = generateId();
  run(
    'INSERT INTO banners (id, media_url, media_type, uploader_name, message, theme, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
    [bannerId, '/assert/book-ai-line.svg', 'image', '管理员', '欢迎来到社区图书角！', '书香社区', now]
  );

  console.log('已添加示例横幅');
  console.log('数据库初始化数据完成！');
}

seedDatabase().catch(console.error);