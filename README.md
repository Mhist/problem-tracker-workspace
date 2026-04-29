# Problem Tracker

一个前后端分离的基础工程：

- 前端：`Vue 3 + Vite + TypeScript + shadcn 风格本地组件`
- 后端：`Elysia + Node adapter + JWT + 字段校验`
- 数据层：优先连接真实 PostgreSQL；当前环境没有本地 PostgreSQL 服务时，自动回退到 `pg-mem` 做本地演示和联调

## 目录结构

```text
W:\codexProjectWorkspace
├─ frontend
├─ backend
└─ README.md
```

## 已完成的基础功能

- 登录 / 注册
- 首页每日签到
- 问题记录
- 大文本区填写“最近面临的问题”
- “下一步分析”与“解决方案”录入
- 前后端接口联调
- 后端字段校验
- API smoke test

## 启动方式

### 1. 后端

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

默认地址：`http://127.0.0.1:3000/api`

### 2. 前端

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

默认地址：`http://127.0.0.1:5173`

同一 Wi-Fi 下手机预览地址：`http://192.168.31.15:5173`

页面右下角有二维码按钮，可以扫描当前页面进行手机预览。

## 根目录快捷脚本

```bash
npm run dev:backend
npm run dev:frontend
npm run build
npm run test:api
```

## PostgreSQL 说明

当前这台机器没有安装 PostgreSQL，也没有 Docker，所以后端默认用 `pg-mem` 跑通本地功能和联调。

如果你要切到真实 PostgreSQL：

1. 在本机准备一个 PostgreSQL 数据库
2. 在 [backend/.env.example](backend/.env.example) 同目录创建 `.env`
3. 填写 `DATABASE_URL`
4. 参考 [backend/sql/init.sql](backend/sql/init.sql) 初始化表结构
5. 重启后端

切到真实库后，接口层代码不需要改。

## 主要接口

- `GET /api/openapi`
- `GET /api/openapi/json`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `POST /api/check-ins`
- `POST /api/issues`
- `GET /api/health`

## 联调验证

后端内置了一个 smoke test：

```bash
cd backend
npm run test:api
```

它会依次验证：

1. 健康检查
2. OpenAPI JSON 文档
3. 注册
4. 签到
5. 问题记录
6. 首页数据读取

## OpenAPI 文档

后端使用 Elysia 官方 `@elysiajs/openapi` 插件生成 OpenAPI 3.0 文档，文档 UI 使用默认的 Scalar。

- 文档页面：`http://127.0.0.1:3000/api/openapi`
- JSON 规范：`http://127.0.0.1:3000/api/openapi/json`
- 局域网文档页面：`http://192.168.31.15:3000/api/openapi`

## 页面说明

- `/login`：登录页
- `/register`：注册页
- `/`：首页工作台，包含签到、问题记录、分析和解决方案
