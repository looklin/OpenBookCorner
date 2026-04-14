# Book Node - 社区图书角后台服务

社区图书角的后台API服务，使用 Node.js + Express + SQLite 构建。

## 技术栈

- **运行时**: Node.js
- **框架**: Express.js
- **数据库**: SQLite (sql.js - 纯JavaScript实现)
- **验证**: Zod
- **文件上传**: Multer

## 项目结构

```
book-node/
├── src/
│   ├── index.ts           # 入口文件
│   ├── types.ts           # 类型定义
│   ├── routes/
│   │   ├── books.ts       # 图书路由 (7个接口)
│   │   ├── wishlist.ts    # 心愿路由 (3个接口)
│   │   ├── activities.ts  # 活动路由 (1个接口)
│   │   ├── banner.ts      # 横幅路由 (2个接口)
│   │   └── upload.ts      # 上传路由 (1个接口)
│   ├── utils/
│   │   └── db.ts          # 数据库工具
│   └── scripts/
│       └── init-db.ts     # 数据库初始化脚本
├── uploads/               # 上传文件目录
├── data/
│   └── database.db        # SQLite数据库文件
├── package.json
├── tsconfig.json
└── README.md
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npm run init-db
```

这将创建SQLite数据库并添加示例数据（5本图书、3个心愿、1个横幅）。

### 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:3001 启动。

### 构建生产版本

```bash
npm run build
npm run start
```

---

## 生产环境部署

### 一、构建产物

执行 `npm run build` 后，生成的文件位于 `dist/` 目录：

```
dist/
├── index.js           # 入口文件
├── types.js           # 类型定义
├── routes/
│   ├── books.js
│   ├── wishlist.js
│   ├── activities.js
│   ├── banner.js
│   └── upload.js
├── utils/
│   └── db.js
└── scripts/
│   └── init-db.js
```

**需要上传到服务器的文件：**
- `dist/` 目录（编译后的代码）
- `package.json`（依赖声明）
- `data/` 目录（可选，如需保留现有数据）

### 二、服务器部署步骤

#### 1. 创建目录

```bash
mkdir -p /home/book/backend
mkdir -p /home/book/backend/uploads
mkdir -p /home/book/backend/data
```

#### 2. 上传文件

```bash
# 上传编译产物
scp -r dist/* user@server:/home/book/backend/dist/

# 上传package.json
scp package.json user@server:/home/book/backend/

# 上传现有数据（可选）
scp -r data/* user@server:/home/book/backend/data/
```

#### 3. 安装生产依赖

```bash
cd /home/book/backend
npm install --production
```

仅安装运行所需依赖，不包含开发工具（tsx、typescript等）。

#### 4. 初始化数据库（新部署时）

如果服务器上没有数据库文件，需要初始化：

```bash
# 方法1：直接运行编译后的脚本
node dist/scripts/init-db.js

# 方法2：从本地上传已初始化的数据库
scp data/database.db user@server:/home/book/backend/data/
```

### 三、运行方式

#### 方式1：直接运行

```bash
cd /home/book/backend
node dist/index.js
```

#### 方式2：使用PM2（推荐）

PM2是Node.js进程管理工具，支持自动重启、日志管理、开机自启。

```bash
# 安装PM2（如未安装）
npm install -g pm2

# 启动服务
cd /home/book/backend
pm2 start dist/index.js --name book-api

# 查看状态
pm2 status

# 查看日志
pm2 logs book-api

# 重启服务
pm2 restart book-api

# 停止服务
pm2 stop book-api
```

**开机自启配置：**

```bash
# 保存当前PM2进程列表
pm2 save

# 生成开机启动脚本（按提示执行输出的命令）
pm2 startup
```

#### 方式3：指定端口运行

```bash
# 方式1：命令行参数
pm2 start dist/index.js --name book-api -- --port 3001

# 方式2：环境变量
PORT=3001 pm2 start dist/index.js --name book-api
```

### 四、服务器目录结构

部署完成后的目录结构：

```
/home/book/backend/
├── dist/                   # 编译后的代码
│   ├── index.js
│   ├── routes/
│   ├── utils/
│   └── scripts/
│
├── node_modules/           # 生产依赖
│   ├── express/
│   ├── sql.js/
│   ├── cors/
│   ├── multer/
│   ├── uuid/
│   └── zod/
│
├── data/                   # 数据目录
│   └── database.db         # SQLite数据库
│
├── uploads/                # 上传文件目录
│   ├── xxx.jpg             # 用户上传的图片
│   └── xxx.mp4             # 用户上传的视频
│
└── package.json            # 依赖声明
```

### 五、常用运维命令

#### PM2命令

| 命令 | 说明 |
|------|------|
| `pm2 status` | 查看所有进程状态 |
| `pm2 logs book-api` | 查看日志 |
| `pm2 restart book-api` | 重启服务 |
| `pm2 stop book-api` | 停止服务 |
| `pm2 delete book-api` | 删除进程 |
| `pm2 monit` | 实时监控 |

#### 数据库备份

```bash
# 手动备份
cp /home/book/backend/data/database.db /home/book/backend/data/database.db.bak

# 定时备份（crontab）
# 每天2点备份
0 2 * * * cp /home/book/backend/data/database.db /home/book/backend/data/backup/db_$(date +\%Y\%m\%d).db
```

#### 日志查看

```bash
# PM2日志
pm2 logs book-api --lines 100

# 日志文件位置
~/.pm2/logs/book-api-out.log
~/.pm2/logs/book-api-error.log
```

### 六、健康检查

```bash
# 本地检查
curl http://localhost:3001/api/health

# 通过nginx检查
curl http://localhost/book-api/api/health
```

---

## API接口

### 基础路径: `/api`

| 模块 | 接口 | 方法 | 描述 |
|------|------|------|------|
| **图书** | `/books` | GET | 获取图书列表（支持分页、状态筛选、标签筛选） |
| | `/books` | POST | 添加新图书（捐赠） |
| | `/books/:id` | GET | 获取图书详情 |
| | `/books/:id/borrow` | POST | 借阅图书 |
| | `/books/:id/return` | POST | 归还图书 |
| | `/books/search` | GET | 搜索图书（书名、作者、标签） |
| | `/books/random` | GET | 随机推荐可借图书 |
| **心愿** | `/wishlist` | GET | 获取心愿列表（支持排序） |
| | `/wishlist` | POST | 添加心愿 |
| | `/wishlist/:id/vote` | POST | 为心愿投票 |
| **活动** | `/activities` | GET | 获取活动动态列表 |
| **横幅** | `/banner` | GET | 获取当前横幅 |
| | `/banner` | POST | 更新横幅 |
| **文件** | `/upload` | POST | 上传文件（图片/视频，最大50MB） |
| **健康检查** | `/health` | GET | 服务健康状态 |

### API响应格式

```json
{
  "code": 0,           // 0表示成功，非0表示失败
  "data": {},          // 返回数据
  "message": "string"  // 提示信息
}
```

---

## 配置

可通过环境变量配置：

- `PORT` - 服务端口，默认 3001

---

## 开发说明

- 数据库使用sql.js（纯JavaScript实现的SQLite），无需安装编译工具
- 数据库文件存储在 `data/database.db`
- 每次数据库操作后会自动保存到文件
- 上传的文件存储在 `uploads/` 目录

---

## Nginx配置示例

```nginx
# 图书角API代理
# 注意：location和proxy_pass都要加斜杠！
# 这样请求 /book-api/api/books 会被转发到 localhost:3001/api/books
location /book-api/ {
    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_pass http://localhost:3001/;
}

# 上传文件静态服务
location /book-uploads/ {
    alias /home/book/backend/uploads;
    expires 30d;
}
```

完整配置见 `nginx.config` 文件。