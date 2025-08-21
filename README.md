# NexTask

NexTask 是一个现代化全栈 TodoList 应用，支持用户注册、登录、任务管理（增删改查）、任务筛选等功能。

## 技术栈
- 后端：Node.js + Express + MongoDB (Mongoose)
- 前端：React + Vite + React Router + Axios
- 云数据库：MongoDB Atlas

---

## 目录结构

```
nextask/
  backend/    # 后端服务
    models/
    routes/
    middleware/
    app.js
    .env.example
    package.json
  frontend/   # 前端应用
    src/
    public/
    package.json
    vite.config.js
    index.html
```

---

## 快速开始

### 1. 克隆项目
```bash
git clone <your-repo-url>
cd nextask
```

### 2. 启动后端
```bash
cd backend
cp .env.example .env # 修改为你的配置
npm install
npm start
```

### 3. 启动前端
```bash
cd ../frontend
npm install
npm run dev
```

---

## 生产部署

### 后端（Render/Railway/Heroku）
- 将 backend 目录部署到云平台。
- 设置环境变量：
  - `PORT`
  - `MONGODB_URI`（推荐使用 MongoDB Atlas 云数据库连接串）
  - `JWT_SECRET`

### 前端（Netlify/Vercel）
- 将 frontend 目录部署到静态托管平台。
- 如需自定义 API 地址，设置 `VITE_API_BASE_URL` 环境变量。

### MongoDB Atlas 配置
1. 注册 [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)。
2. 创建集群、数据库用户，设置网络访问。
3. 获取连接字符串，填入后端 `.env` 的 `MONGODB_URI`。

---

## API 端点

### 用户认证
- `POST /api/auth/register` 注册
- `POST /api/auth/login` 登录

### 任务管理（需认证）
- `GET /api/tasks` 获取所有任务
- `POST /api/tasks` 创建任务
- `PUT /api/tasks/:id` 更新任务
- `DELETE /api/tasks/:id` 删除任务

---

## 环境变量说明
详见 `backend/.env.example`。

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nextask
JWT_SECRET=your_jwt_secret_here
```

---

## 贡献与许可
MIT License
