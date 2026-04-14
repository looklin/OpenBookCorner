# 社区图书角 - API接口需求与数据库设计文档

## 一、项目概述

| 项目 | 信息 |
|------|------|
| 项目名称 | 社区图书角 (react-example) |
| 技术栈 | React 19 + TypeScript + Vite + TailwindCSS |
| 状态管理 | React Context + useState |
| 当前状态 | 数据仅存在内存中，刷新后丢失 |

---

## 二、数据模型定义

### 1. Book (图书)
```typescript
type Book = {
  id: string;
  title: string;           // 书名
  author: string;          // 作者
  cover: string;           // 封面URL
  description: string;     // 简介
  tags: string[];          // 标签数组
  status: 'available' | 'borrowed';  // 借阅状态
  borrower?: {              // 借阅人信息(可选)
    name: string;           // 姓名
    contact: string;        // 联系方式
    date: number;           // 借阅日期
  };
};
```

### 2. Banner (横幅)
```typescript
type Banner = {
  mediaUrl: string;              // 媒体URL
  mediaType: 'image' | 'video';   // 媒体类型
  uploaderName: string;          // 上传者名称
  message: string;               // 留言
  theme: string;                 // 主题
  uploadTime: number;            // 上传时间
};
```

### 3. Activity (活动动态)
```typescript
type Activity = {
  id: string;
  type: 'request' | 'contribute' | 'borrow' | 'banner';  // 活动类型
  user: string;            // 用户名
  content: string;         // 内容描述
  time: number;            // 时间戳
};
```

### 4. WishlistItem (心愿单)
```typescript
type WishlistItem = {
  id: string;
  title: string;           // 书名
  user: string;            // 许愿用户
  time: number;            // 时间戳
  votes: number;           // 投票数
};
```

---

## 三、API接口需求

### 基础路径: `/api`

### 1. 图书相关接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/books` | GET | 获取图书列表 |
| `/books` | POST | 添加新图书(捐赠) |
| `/books/:id` | GET | 获取单本图书详情 |
| `/books/:id/borrow` | POST | 借阅图书 |
| `/books/:id/return` | POST | 归还图书 |
| `/books/search` | GET | 搜索图书 |

#### 1.1 获取图书列表
```
GET /api/books

Query Parameters:
  - status: string (可选) - 筛选状态: 'available' | 'borrowed'
  - tag: string (可选) - 按标签筛选
  - page: number (可选) - 分页页码，默认1
  - limit: number (可选) - 每页数量，默认20

Response:
{
  "code": 0,
  "data": {
    "books": [
      {
        "id": "string",
        "title": "string",
        "author": "string",
        "cover": "string",
        "description": "string",
        "tags": ["string"],
        "status": "available" | "borrowed",
        "borrower": null | {
          "name": "string",
          "contact": "string",
          "date": 1234567890
        },
        "createdAt": 1234567890,
        "updatedAt": 1234567890
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

#### 1.2 添加新图书(捐赠)
```
POST /api/books

Request Body:
{
  "title": "string",        // 必填
  "author": "string",       // 必填
  "cover": "string",        // 必填，封面URL
  "description": "string",  // 可选
  "tags": ["string"],       // 必填，至少一个标签
  "contributor": "string"   // 必填，捐赠者名称
}

Response:
{
  "code": 0,
  "data": {
    "id": "string",
    "title": "string",
    ...
  },
  "message": "图书添加成功"
}
```

#### 1.3 借阅图书
```
POST /api/books/:id/borrow

Request Body:
{
  "borrowerName": "string",     // 必填
  "borrowerContact": "string"   // 必填
}

Response:
{
  "code": 0,
  "message": "借阅成功"
}
```

#### 1.4 归还图书
```
POST /api/books/:id/return

Response:
{
  "code": 0,
  "message": "归还成功"
}
```

#### 1.5 搜索图书
```
GET /api/books/search

Query Parameters:
  - q: string - 搜索关键词(书名、作者、标签)

Response:
{
  "code": 0,
  "data": {
    "books": [...]
  }
}
```

---

### 2. 心愿单相关接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/wishlist` | GET | 获取心愿列表 |
| `/wishlist` | POST | 添加心愿 |
| `/wishlist/:id/vote` | POST | 为心愿投票 |

#### 2.1 获取心愿列表
```
GET /api/wishlist

Query Parameters:
  - sort: string (可选) - 排序方式: 'votes' | 'time'，默认 'votes'
  - page: number (可选) - 分页页码
  - limit: number (可选) - 每页数量

Response:
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "string",
        "title": "string",
        "user": "string",
        "time": 1234567890,
        "votes": 10
      }
    ],
    "total": 50
  }
}
```

#### 2.2 添加心愿
```
POST /api/wishlist

Request Body:
{
  "title": "string",   // 必填，书名
  "user": "string"     // 必填，许愿者名称
}

Response:
{
  "code": 0,
  "data": {
    "id": "string",
    "title": "string",
    "user": "string",
    "time": 1234567890,
    "votes": 1
  },
  "message": "心愿添加成功"
}
```

#### 2.3 为心愿投票
```
POST /api/wishlist/:id/vote

Response:
{
  "code": 0,
  "data": {
    "votes": 11
  },
  "message": "投票成功"
}
```

---

### 3. 活动动态接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/activities` | GET | 获取活动动态列表 |

```
GET /api/activities

Query Parameters:
  - type: string (可选) - 筛选类型: 'request' | 'contribute' | 'borrow' | 'banner'
  - page: number (可选) - 分页页码
  - limit: number (可选) - 每页数量，默认20

Response:
{
  "code": 0,
  "data": {
    "activities": [
      {
        "id": "string",
        "type": "borrow" | "contribute" | "request" | "banner",
        "user": "string",
        "content": "string",
        "time": 1234567890
      }
    ],
    "total": 100
  }
}
```

---

### 4. 横幅相关接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/banner` | GET | 获取当前横幅 |
| `/banner` | POST | 更新横幅 |

#### 4.1 获取当前横幅
```
GET /api/banner

Response:
{
  "code": 0,
  "data": {
    "id": "string",
    "mediaUrl": "string",
    "mediaType": "image" | "video",
    "uploaderName": "string",
    "message": "string",
    "theme": "string",
    "uploadTime": 1234567890
  }
}
```

#### 4.2 更新横幅
```
POST /api/banner

Request Body:
{
  "mediaUrl": "string",       // 必填
  "mediaType": "image" | "video",  // 必填
  "uploaderName": "string",   // 必填
  "message": "string",        // 必填
  "theme": "string"           // 可选
}

Response:
{
  "code": 0,
  "message": "横幅更新成功"
}
```

---

### 5. 文件上传接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/upload` | POST | 上传文件(图片/视频) |

```
POST /api/upload

Request: multipart/form-data
  - file: File (必填) - 图片或视频文件
  - type: string (可选) - 文件类型: 'cover' | 'banner'，默认 'cover'

Response:
{
  "code": 0,
  "data": {
    "url": "string",      // 文件访问URL
    "filename": "string"  // 文件名
  },
  "message": "上传成功"
}
```

---

### 6. 随机推荐接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/books/random` | GET | 获取随机可借图书 |

```
GET /api/books/random

Response:
{
  "code": 0,
  "data": {
    "id": "string",
    "title": "string",
    ...
  }
}
```

---

## 四、SQLite数据库设计

### 1. 数据库表结构

#### 1.1 books (图书表)

```sql
CREATE TABLE books (
    id TEXT PRIMARY KEY,                -- UUID
    title TEXT NOT NULL,                 -- 书名
    author TEXT NOT NULL,                -- 作者
    cover TEXT,                          -- 封面URL
    description TEXT,                    -- 简介
    status TEXT NOT NULL DEFAULT 'available', -- 状态: available, borrowed
    contributor TEXT,                    -- 捐赠者名称
    created_at INTEGER NOT NULL,         -- 创建时间(Unix时间戳)
    updated_at INTEGER NOT NULL          -- 更新时间(Unix时间戳)
);

-- 创建索引
CREATE INDEX idx_books_status ON books(status);
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_created_at ON books(created_at DESC);
```

#### 1.2 book_tags (图书标签关联表)

```sql
CREATE TABLE book_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id TEXT NOT NULL,               -- 关联图书ID
    tag TEXT NOT NULL,                   -- 标签名称
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_book_tags_book_id ON book_tags(book_id);
CREATE INDEX idx_book_tags_tag ON book_tags(tag);
```

#### 1.3 borrow_records (借阅记录表)

```sql
CREATE TABLE borrow_records (
    id TEXT PRIMARY KEY,                 -- UUID
    book_id TEXT NOT NULL,               -- 关联图书ID
    borrower_name TEXT NOT NULL,         -- 借阅人姓名
    borrower_contact TEXT NOT NULL,      -- 借阅人联系方式
    borrow_time INTEGER NOT NULL,        -- 借阅时间
    return_time INTEGER,                 -- 归还时间(NULL表示未归还)
    status TEXT NOT NULL DEFAULT 'active', -- 状态: active, returned
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_borrow_records_book_id ON borrow_records(book_id);
CREATE INDEX idx_borrow_records_status ON borrow_records(status);
CREATE INDEX idx_borrow_records_borrow_time ON borrow_records(borrow_time DESC);
```

#### 1.4 wishlist (心愿单表)

```sql
CREATE TABLE wishlist (
    id TEXT PRIMARY KEY,                 -- UUID
    title TEXT NOT NULL,                 -- 书名
    user TEXT NOT NULL,                  -- 许愿用户
    votes INTEGER NOT NULL DEFAULT 1,    -- 投票数
    created_at INTEGER NOT NULL,         -- 创建时间
    updated_at INTEGER NOT NULL          -- 更新时间
);

-- 创建索引
CREATE INDEX idx_wishlist_votes ON wishlist(votes DESC);
CREATE INDEX idx_wishlist_created_at ON wishlist(created_at DESC);
```

#### 1.5 wishlist_votes (心愿投票记录表)

```sql
-- 可选：用于记录谁投过票，防止重复投票
CREATE TABLE wishlist_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wishlist_id TEXT NOT NULL,           -- 关联心愿ID
    user_identifier TEXT NOT NULL,       -- 用户标识(IP或用户ID)
    voted_at INTEGER NOT NULL,           -- 投票时间
    FOREIGN KEY (wishlist_id) REFERENCES wishlist(id) ON DELETE CASCADE,
    UNIQUE(wishlist_id, user_identifier) -- 防止同一用户重复投票
);

-- 创建索引
CREATE INDEX idx_wishlist_votes_wishlist_id ON wishlist_votes(wishlist_id);
```

#### 1.6 activities (活动动态表)

```sql
CREATE TABLE activities (
    id TEXT PRIMARY KEY,                 -- UUID
    type TEXT NOT NULL,                  -- 活动类型: request, contribute, borrow, banner, return
    user TEXT NOT NULL,                  -- 用户名
    content TEXT NOT NULL,               -- 内容描述
    related_id TEXT,                     -- 关联ID(图书ID/心愿ID等)
    created_at INTEGER NOT NULL          -- 创建时间
);

-- 创建索引
CREATE INDEX idx_activities_type ON activities(type);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);
```

#### 1.7 banners (横幅表)

```sql
CREATE TABLE banners (
    id TEXT PRIMARY KEY,                 -- UUID
    media_url TEXT NOT NULL,             -- 媒体URL
    media_type TEXT NOT NULL,            -- 媒体类型: image, video
    uploader_name TEXT NOT NULL,         -- 上传者名称
    message TEXT,                        -- 留言
    theme TEXT,                          -- 主题
    is_active INTEGER NOT NULL DEFAULT 1, -- 是否为当前激活横幅
    created_at INTEGER NOT NULL          -- 创建时间
);

-- 创建索引
CREATE INDEX idx_banners_is_active ON banners(is_active);
```

#### 1.8 uploads (文件上传记录表)

```sql
-- 可选：用于管理上传的文件
CREATE TABLE uploads (
    id TEXT PRIMARY KEY,                 -- UUID
    filename TEXT NOT NULL,              -- 文件名
    original_name TEXT NOT NULL,         -- 原始文件名
    file_path TEXT NOT NULL,             -- 存储路径
    file_type TEXT NOT NULL,             -- 文件类型: image, video
    file_size INTEGER NOT NULL,          -- 文件大小(字节)
    uploader TEXT,                       -- 上传者
    created_at INTEGER NOT NULL          -- 上传时间
);

-- 创建索引
CREATE INDEX idx_uploads_file_type ON uploads(file_type);
CREATE INDEX idx_uploads_created_at ON uploads(created_at DESC);
```

---

### 2. 完整建表SQL脚本

```sql
-- 社区图书角数据库初始化脚本
-- SQLite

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
```

---

## 五、数据关系图

```
┌─────────────────┐       ┌─────────────────┐
│     books       │       │    book_tags    │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │◄──────│ book_id (FK)    │
│ title           │       │ tag             │
│ author          │       └─────────────────┘
│ cover           │
│ description     │       ┌─────────────────┐
│ status          │       │ borrow_records  │
│ contributor     │       ├─────────────────┤
│ created_at      │       │ id (PK)         │
│ updated_at      │       │ book_id (FK)    │
└─────────────────┘       │ borrower_name   │
                          │ borrower_contact│
                          │ borrow_time     │
                          │ return_time     │
┌─────────────────┐       │ status          │
│    wishlist     │       └─────────────────┘
├─────────────────┤
│ id (PK)         │       ┌─────────────────┐
│ title           │       │ wishlist_votes  │
│ user            │       ├─────────────────┤
│ votes           │◄──────│ wishlist_id(FK) │
│ created_at      │       │ user_identifier │
│ updated_at      │       │ voted_at        │
└─────────────────┘       └─────────────────┘

┌─────────────────┐       ┌─────────────────┐
│   activities    │       │    banners      │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ type            │       │ media_url       │
│ user            │       │ media_type      │
│ content         │       │ uploader_name   │
│ related_id      │       │ message         │
│ created_at      │       │ theme           │
└─────────────────┘       │ is_active       │
                          │ created_at      │
┌─────────────────┐       └─────────────────┘
│    uploads      │
├─────────────────┤
│ id (PK)         │
│ filename        │
│ original_name   │
│ file_path       │
│ file_type       │
│ file_size       │
│ uploader        │
│ created_at      │
└─────────────────┘
```

---

## 六、API接口汇总表

| 模块 | 接口 | 方法 | 描述 |
|------|------|------|------|
| 图书 | `/api/books` | GET | 获取图书列表 |
| 图书 | `/api/books` | POST | 添加新图书 |
| 图书 | `/api/books/:id` | GET | 获取图书详情 |
| 图书 | `/api/books/:id/borrow` | POST | 借阅图书 |
| 图书 | `/api/books/:id/return` | POST | 归还图书 |
| 图书 | `/api/books/search` | GET | 搜索图书 |
| 图书 | `/api/books/random` | GET | 随机推荐 |
| 心愿 | `/api/wishlist` | GET | 获取心愿列表 |
| 心愿 | `/api/wishlist` | POST | 添加心愿 |
| 心愿 | `/api/wishlist/:id/vote` | POST | 投票 |
| 活动 | `/api/activities` | GET | 获取活动动态 |
| 横幅 | `/api/banner` | GET | 获取当前横幅 |
| 横幅 | `/api/banner` | POST | 更新横幅 |
| 文件 | `/api/upload` | POST | 上传文件 |

---

## 七、后端实现建议

### 推荐技术栈
- **运行时**: Node.js 或 Bun
- **框架**: Express.js / Fastify / Hono
- **数据库**: SQLite (better-sqlite3)
- **文件存储**: 本地存储
- **验证**: Zod / Joi

### 项目结构建议
```
server/
├── src/
│   ├── index.ts           # 入口文件
│   ├── routes/
│   │   ├── books.ts       # 图书路由
│   │   ├── wishlist.ts    # 心愿路由
│   │   ├── activities.ts  # 活动路由
│   │   ├── banner.ts      # 横幅路由
│   │   └── upload.ts      # 上传路由
│   ├── controllers/       # 控制器
│   ├── services/          # 业务逻辑
│   ├── models/            # 数据模型
│   ├── middleware/        # 中间件
│   ├── utils/
│   │   └── db.ts          # 数据库工具
│   └── types/             # 类型定义
├── uploads/               # 上传文件目录
├── data/
│   └── database.db        # SQLite数据库文件
└── package.json
```

---

## 八、前端改造要点

1. **创建API服务层**: 将现有的 store.tsx 中的方法改为调用后端API
2. **添加加载状态**: 为每个API调用添加loading状态
3. **错误处理**: 统一的错误提示机制
4. **数据缓存**: 可使用 React Query 或 SWR 优化请求
5. **文件上传**: 处理图片/视频上传进度和预览

---

*文档生成时间: 2026-04-13*