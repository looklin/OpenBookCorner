import { Router, Request, Response } from 'express';
import { all, get } from '../utils/db.js';
import type { ApiResponse, Activity } from '../types.js';

const router = Router();

// 获取活动动态列表
router.get('/', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const type = req.query.type as string | undefined;
  const offset = (page - 1) * limit;

  let sql = 'SELECT * FROM activities';
  const params: (string | number)[] = [];

  if (type) {
    sql += ' WHERE type = ?';
    params.push(type);
  }

  // 获取总数
  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
  const countResult = get<{ total: number }>(countSql, params);
  const total = countResult?.total || 0;

  // 获取分页数据
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const activities = all<Activity>(sql, params);

  res.json({
    code: 0,
    data: {
      activities,
      total
    }
  } as ApiResponse);
});

export default router;