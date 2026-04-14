import { Router, Request, Response } from 'express';
import multer from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { run, generateId, getTimestamp } from '../utils/db.js';
import type { ApiResponse } from '../types.js';

const router = Router();

// 确保上传目录存在
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${generateId()}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/ogg'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  }
});

// 上传文件
router.post('/', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    res.json({
      code: 1,
      message: '请选择要上传的文件'
    } as ApiResponse);
    return;
  }

  const fileType = req.file.mimetype.startsWith('video') ? 'video' : 'image';
  const id = generateId();
  const now = getTimestamp();

  // 保存上传记录
  run(
    'INSERT INTO uploads (id, filename, original_name, file_path, file_type, file_size, uploader, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.file.filename, req.file.originalname, req.file.path, fileType, req.file.size, null, now]
  );

  // 返回文件URL
  const url = `/uploads/${req.file.filename}`;

  res.json({
    code: 0,
    data: {
      url,
      filename: req.file.filename
    },
    message: '上传成功'
  } as ApiResponse);
});

// 错误处理
router.use((err: Error, req: Request, res: Response, next: Function) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.json({
        code: 1,
        message: '文件大小超过限制（最大50MB）'
      } as ApiResponse);
      return;
    }
  }
  res.json({
    code: 1,
    message: err.message || '上传失败'
  } as ApiResponse);
});

export default router;