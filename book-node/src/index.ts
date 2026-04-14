import express from 'express';
import cors from 'cors';
import * as path from 'path';
import { initDatabase } from './utils/db.js';
import booksRouter from './routes/books.js';
import wishlistRouter from './routes/wishlist.js';
import activitiesRouter from './routes/activities.js';
import bannerRouter from './routes/banner.js';
import uploadRouter from './routes/upload.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（上传的文件）
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// API路由
app.use('/api/books', booksRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/banner', bannerRouter);
app.use('/api/upload', uploadRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'OK', timestamp: Date.now() });
});

// 404处理
app.use((req, res) => {
  res.json({ code: 404, message: '接口不存在' });
});

// 启动服务器
async function start() {
  try {
    // 初始化数据库
    await initDatabase();
    console.log('数据库初始化完成');

    app.listen(PORT, () => {
      console.log(`服务器已启动: http://localhost:${PORT}`);
      console.log(`API文档请参考: API_AND_DATABASE.md`);
    });
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
}

start();