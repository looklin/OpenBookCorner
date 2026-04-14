import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { run, get, generateId, getTimestamp } from '../utils/db.js';
import type { ApiResponse, Banner, Activity } from '../types.js';

const router = Router();

// 验证schema
const updateBannerSchema = z.object({
  mediaUrl: z.string().min(1, '媒体URL不能为空'),
  mediaType: z.enum(['image', 'video'], { errorMap: () => ({ message: '媒体类型必须是image或video' }) }),
  uploaderName: z.string().min(1, '上传者名称不能为空'),
  message: z.string().min(1, '留言不能为空'),
  theme: z.string().optional()
});

// 获取当前横幅
router.get('/', (req: Request, res: Response) => {
  const banner = get<Banner>(
    'SELECT * FROM banners WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1',
    []
  );

  if (!banner) {
    res.json({
      code: 0,
      data: null,
      message: '暂无横幅'
    } as ApiResponse);
    return;
  }

  res.json({
    code: 0,
    data: {
      id: banner.id,
      mediaUrl: banner.media_url,
      mediaType: banner.media_type,
      uploaderName: banner.uploader_name,
      message: banner.message,
      theme: banner.theme,
      uploadTime: banner.created_at
    }
  } as ApiResponse);
});

// 更新横幅
router.post('/', (req: Request, res: Response) => {
  const result = updateBannerSchema.safeParse(req.body);

  if (!result.success) {
    res.json({
      code: 1,
      message: result.error.errors[0].message
    } as ApiResponse);
    return;
  }

  const { mediaUrl, mediaType, uploaderName, message, theme } = result.data;
  const now = getTimestamp();

  // 检查上次更新时间，24小时内不能再次更新
  const currentBanner = get<Banner>(
    'SELECT * FROM banners WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1',
    []
  );

  if (currentBanner) {
    const hoursSinceLastUpdate = (now - currentBanner.created_at) / 3600;
    if (hoursSinceLastUpdate < 24) {
      const remainingHours = Math.ceil(24 - hoursSinceLastUpdate);
      res.json({
        code: 1,
        message: `上次更新未超过24小时，还需等待${remainingHours}小时才能再次更新`
      } as ApiResponse);
      return;
    }
  }

  const id = generateId();

  // 将之前的横幅设为非激活
  run('UPDATE banners SET is_active = 0', []);

  // 创建新横幅
  run(
    'INSERT INTO banners (id, media_url, media_type, uploader_name, message, theme, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
    [id, mediaUrl, mediaType, uploaderName, message, theme || null, now]
  );

  // 添加活动记录
  const activityId = generateId();
  run(
    'INSERT INTO activities (id, type, user, content, related_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [activityId, 'banner', uploaderName, message, id, now]
  );

  res.json({
    code: 0,
    message: '横幅更新成功'
  } as ApiResponse);
});

export default router;