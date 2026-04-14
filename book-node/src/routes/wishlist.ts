import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { run, get, all, generateId, getTimestamp } from '../utils/db.js';
import type { ApiResponse, WishlistItem, Activity } from '../types.js';

const router = Router();

// 验证schema
const createWishlistSchema = z.object({
  title: z.string().min(1, '书名不能为空'),
  user: z.string().min(1, '许愿者名称不能为空')
});

// 获取心愿列表
router.get('/', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const sort = (req.query.sort as string) || 'votes';
  const offset = (page - 1) * limit;

  const orderBy = sort === 'votes' ? 'votes DESC' : 'created_at DESC';

  // 获取总数
  const countResult = get<{ total: number }>('SELECT COUNT(*) as total FROM wishlist', []);
  const total = countResult?.total || 0;

  // 获取分页数据
  const items = all<WishlistItem>(
    `SELECT * FROM wishlist ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  res.json({
    code: 0,
    data: {
      items,
      total
    }
  } as ApiResponse);
});

// 添加心愿
router.post('/', (req: Request, res: Response) => {
  const result = createWishlistSchema.safeParse(req.body);

  if (!result.success) {
    res.json({
      code: 1,
      message: result.error.errors[0].message
    } as ApiResponse);
    return;
  }

  const { title, user } = result.data;
  const id = generateId();
  const now = getTimestamp();

  // 插入心愿
  run(
    'INSERT INTO wishlist (id, title, user, votes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title, user, 1, now, now]
  );

  // 添加活动记录
  const activityId = generateId();
  run(
    'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [activityId, 'request', user, `许愿《${title}》`, id, now]
  );

  const newItem = get<WishlistItem>('SELECT * FROM wishlist WHERE id = ?', [id]);

  res.json({
    code: 0,
    data: newItem,
    message: '心愿添加成功'
  } as ApiResponse);
});

// 为心愿投票
router.post('/:id/vote', (req: Request, res: Response) => {
  const id = String(req.params.id);

  // 获取用户标识（IP或用户ID）
  const userIdentifier = req.ip || req.socket.remoteAddress || 'unknown';

  const wishlist = get<WishlistItem>('SELECT * FROM wishlist WHERE id = ?', [id]);

  if (!wishlist) {
    res.json({
      code: 1,
      message: '心愿不存在'
    } as ApiResponse);
    return;
  }

  // 检查是否已投票
  const existingVote = get<{ id: number }>(
    'SELECT id FROM wishlist_votes WHERE wishlist_id = ? AND user_identifier = ?',
    [id, userIdentifier]
  );

  if (existingVote) {
    res.json({
      code: 1,
      message: '您已经投过票了'
    } as ApiResponse);
    return;
  }

  const now = getTimestamp();

  // 增加投票数
  run(
    'UPDATE wishlist SET votes = votes + 1, updated_at = ? WHERE id = ?',
    [now, id]
  );

  // 记录投票
  run(
    'INSERT INTO wishlist_votes (wishlist_id, user_identifier, voted_at) VALUES (?, ?, ?)',
    [id, userIdentifier, now]
  );

  const updated = get<WishlistItem>('SELECT * FROM wishlist WHERE id = ?', [id]);

  res.json({
    code: 0,
    data: { votes: updated?.votes || wishlist.votes + 1 },
    message: '投票成功'
  } as ApiResponse);
});

export default router;