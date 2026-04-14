import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { run, get, all, generateId, getTimestamp } from '../utils/db.js';
import type { ApiResponse, Book, BookTag, BorrowRecord, Activity } from '../types.js';

const router = Router();

// 验证schema
const createBookSchema = z.object({
  title: z.string().min(1, '书名不能为空'),
  author: z.string().min(1, '作者不能为空'),
  cover: z.string().min(1, '封面URL不能为空'),
  description: z.string().optional().default(''),
  tags: z.array(z.string()).min(1, '至少需要一个标签'),
  contributor: z.string().min(1, '捐赠者名称不能为空')
});

const borrowBookSchema = z.object({
  borrowerName: z.string().min(1, '借阅人姓名不能为空'),
  borrowerContact: z.string().min(1, '联系方式不能为空')
});

const returnBookSchema = z.object({
  review: z.string().min(10, '读书心得至少需要10个字').max(500, '读书心得不能超过500字').optional()
});

// 获取图书列表
router.get('/', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string | undefined;
  const tag = req.query.tag as string | undefined;
  const offset = (page - 1) * limit;

  let sql = `
    SELECT b.* FROM books b
  `;
  const params: (string | number | null)[] = [];
  const conditions: string[] = [];

  if (status) {
    conditions.push('b.status = ?');
    params.push(status);
  }

  if (tag) {
    sql += ` JOIN book_tags bt ON b.id = bt.book_id`;
    conditions.push('bt.tag = ?');
    params.push(tag);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  // 获取总数
  const countSql = sql.replace('SELECT b.*', 'SELECT COUNT(*) as total');
  const countResult = get<{ total: number }>(countSql, params);
  const total = countResult?.total || 0;

  // 获取分页数据
  sql += ` ORDER BY b.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const books = all<Book>(sql, params);

  // 获取每本书的标签
  const booksWithTags = books.map(book => {
    const tags = all<BookTag>('SELECT tag FROM book_tags WHERE book_id = ?', [book.id]);
    return {
      ...book,
      tags: tags.map(t => t.tag)
    };
  });

  // 获取借阅信息
  const result = booksWithTags.map(book => {
    let borrower = null;
    if (book.status === 'borrowed') {
      const record = get<BorrowRecord>(
        'SELECT * FROM borrow_records WHERE book_id = ? AND status = ?',
        [book.id, 'active']
      );
      if (record) {
        borrower = {
          name: record.borrower_name,
          contact: record.borrower_contact,
          date: record.borrow_time
        };
      }
    }
    return {
      ...book,
      borrower
    };
  });

  res.json({
    code: 0,
    data: {
      books: result,
      total,
      page,
      limit
    }
  } as ApiResponse);
});

// 搜索图书
router.get('/search', (req: Request, res: Response) => {
  const q = (req.query.q as string || '').trim();

  if (!q) {
    res.json({
      code: 0,
      data: { books: [] }
    } as ApiResponse);
    return;
  }

  const keyword = `%${q}%`;

  // 搜索书名、作者、标签
  const booksByTitle = all<Book>(
    'SELECT * FROM books WHERE title LIKE ? OR author LIKE ?',
    [keyword, keyword]
  );

  const booksByTag = all<Book & { tag: string }>(
    `SELECT b.* FROM books b JOIN book_tags bt ON b.id = bt.book_id WHERE bt.tag LIKE ?`,
    [keyword]
  );

  // 合并去重
  const bookMap = new Map<string, Book>();
  [...booksByTitle, ...booksByTag].forEach(book => {
    bookMap.set(book.id, book);
  });

  const books = Array.from(bookMap.values());

  // 获取标签和借阅信息
  const result = books.map(book => {
    const tags = all<BookTag>('SELECT tag FROM book_tags WHERE book_id = ?', [book.id]);
    let borrower = null;
    if (book.status === 'borrowed') {
      const record = get<BorrowRecord>(
        'SELECT * FROM borrow_records WHERE book_id = ? AND status = ?',
        [book.id, 'active']
      );
      if (record) {
        borrower = {
          name: record.borrower_name,
          contact: record.borrower_contact,
          date: record.borrow_time
        };
      }
    }
    return {
      ...book,
      tags: tags.map(t => t.tag),
      borrower
    };
  });

  res.json({
    code: 0,
    data: { books: result }
  } as ApiResponse);
});

// 随机推荐
router.get('/random', (req: Request, res: Response) => {
  const book = get<Book>(
    "SELECT * FROM books WHERE status = 'available' ORDER BY RANDOM() LIMIT 1",
    []
  );

  if (!book) {
    res.json({
      code: 1,
      message: '暂无可借图书'
    } as ApiResponse);
    return;
  }

  const tags = all<BookTag>('SELECT tag FROM book_tags WHERE book_id = ?', [book.id]);

  res.json({
    code: 0,
    data: {
      ...book,
      tags: tags.map(t => t.tag)
    }
  } as ApiResponse);
});

// 获取单本图书详情
router.get('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);

  const book = get<Book>('SELECT * FROM books WHERE id = ?', [id]);

  if (!book) {
    res.json({
      code: 1,
      message: '图书不存在'
    } as ApiResponse);
    return;
  }

  const tags = all<BookTag>('SELECT tag FROM book_tags WHERE book_id = ?', [id]);
  let borrower = null;

  if (book.status === 'borrowed') {
    const record = get<BorrowRecord>(
      'SELECT * FROM borrow_records WHERE book_id = ? AND status = ?',
      [id, 'active']
    );
    if (record) {
      borrower = {
        name: record.borrower_name,
        contact: record.borrower_contact,
        date: record.borrow_time
      };
    }
  }

  // 获取该图书所有的读后感
  const reviews = all<BorrowRecord>(
    "SELECT * FROM borrow_records WHERE book_id = ? AND review IS NOT NULL AND review != '' ORDER BY return_time DESC",
    [id]
  ).map(r => ({
    name: r.borrower_name,
    review: r.review,
    date: r.return_time
  }));

  res.json({
    code: 0,
    data: {
      ...book,
      tags: tags.map(t => t.tag),
      borrower,
      reviews
    }
  } as ApiResponse);
});

// 添加新图书
router.post('/', (req: Request, res: Response) => {
  const result = createBookSchema.safeParse(req.body);

  if (!result.success) {
    res.json({
      code: 1,
      message: result.error.errors[0].message
    } as ApiResponse);
    return;
  }

  const { title, author, cover, description, tags, contributor } = result.data;
  const id = generateId();
  const now = getTimestamp();

  // 插入图书
  run(
    'INSERT INTO books (id, title, author, cover, description, status, contributor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, title, author, cover, description || null, 'available', contributor, now, now]
  );

  // 插入标签
  tags.forEach(tag => {
    run('INSERT INTO book_tags (book_id, tag) VALUES (?, ?)', [id, tag]);
  });

  // 添加活动记录
  const activityId = generateId();
  run(
    'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [activityId, 'contribute', contributor, `捐赠了《${title}》`, id, now]
  );

  // 返回新创建的图书
  const newBook = get<Book>('SELECT * FROM books WHERE id = ?', [id]);
  const bookTags = all<BookTag>('SELECT tag FROM book_tags WHERE book_id = ?', [id]);

  res.json({
    code: 0,
    data: {
      ...newBook,
      tags: bookTags.map(t => t.tag)
    },
    message: '图书添加成功'
  } as ApiResponse);
});

// 借阅图书
router.post('/:id/borrow', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const result = borrowBookSchema.safeParse(req.body);

  if (!result.success) {
    res.json({
      code: 1,
      message: result.error.errors[0].message
    } as ApiResponse);
    return;
  }

  const { borrowerName, borrowerContact } = result.data;
  const book = get<Book>('SELECT * FROM books WHERE id = ?', [id]);

  if (!book) {
    res.json({
      code: 1,
      message: '图书不存在'
    } as ApiResponse);
    return;
  }

  if (book.status !== 'available') {
    res.json({
      code: 1,
      message: '该图书已被借出'
    } as ApiResponse);
    return;
  }

  const now = getTimestamp();
  const recordId = generateId();

  // 更新图书状态
  run(
    "UPDATE books SET status = 'borrowed', updated_at = ? WHERE id = ?",
    [now, id]
  );

  // 创建借阅记录
  run(
    'INSERT INTO borrow_records (id, book_id, borrower_name, borrower_contact, borrow_time, status) VALUES (?, ?, ?, ?, ?, ?)',
    [recordId, id, borrowerName, borrowerContact, now, 'active']
  );

  // 添加活动记录
  const activityId = generateId();
  run(
    'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [activityId, 'borrow', borrowerName, `借阅了《${book.title}》`, id, now]
  );

  res.json({
    code: 0,
    message: '借阅成功'
  } as ApiResponse);
});

// 归还图书
router.post('/:id/return', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const result = returnBookSchema.safeParse(req.body);

  if (!result.success) {
    res.json({
      code: 1,
      message: result.error.errors[0].message
    } as ApiResponse);
    return;
  }

  const { review } = result.data;
  const book = get<Book>('SELECT * FROM books WHERE id = ?', [id]);

  if (!book) {
    res.json({
      code: 1,
      message: '图书不存在'
    } as ApiResponse);
    return;
  }

  if (book.status !== 'borrowed') {
    res.json({
      code: 1,
      message: '该图书未被借出'
    } as ApiResponse);
    return;
  }

  const now = getTimestamp();

  // 更新图书状态
  run(
    "UPDATE books SET status = 'available', updated_at = ? WHERE id = ?",
    [now, id]
  );

  // 更新借阅记录（包含读书心得）
  run(
    "UPDATE borrow_records SET status = 'returned', return_time = ?, review = ? WHERE book_id = ? AND status = 'active'",
    [now, review || null, id]
  );

  // 添加活动记录
  const record = get<BorrowRecord>(
    "SELECT * FROM borrow_records WHERE book_id = ? AND status = 'returned' ORDER BY return_time DESC LIMIT 1",
    [id]
  );

  if (record) {
    const activityId = generateId();
    const content = review 
      ? `归还了《${book.title}》，心得：「${review.substring(0, 100)}${review.length > 100 ? '...' : ''}」`
      : `归还了《${book.title}》`;
    run(
      'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [activityId, 'return', record.borrower_name, content, id, now]
    );
  }

  res.json({
    code: 0,
    message: '归还成功'
  } as ApiResponse);
});

export default router;