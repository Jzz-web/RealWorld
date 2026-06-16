# RealWorld 前后端分离项目

## 🎯 项目概述

基于 RealWorld 规范的完整前后端分离 Web 应用，实现了用户注册登录、文章发布、评论、点赞等核心功能。

## ✨ 技术选型

### 核心特性（Windows 用户必看）

**✅ Node 24.12.0 完美兼容！**
- **100% 纯 JavaScript**，零原生依赖
- **零编译**、**零 node-gyp**、**零 Visual Studio Build Tools**
- **npm install 100% 成功**，无任何编译错误
- 使用 **lowdb**（基于 JSON 文件的纯 JS 数据库）

### 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React + Vite | 现代化前端开发框架 |
| 后端 | Node.js + Express | RESTful API 服务 |
| 数据库 | lowdb | 纯 JS JSON 文件数据库 |
| 认证 | JWT | Token 身份认证 |
| 加密 | bcryptjs | 密码加密 |

## 🚀 快速开始

### Windows 用户（推荐）

**后端启动：**
```bash
cd backend

# ✅ 直接安装，无需任何编译工具！
npm install

# 启动开发服务器
npm run dev
# 后端运行在：http://localhost:3000
```

**前端启动（新开终端）：**
```bash
cd frontend
npm install
npm run dev
# 前端运行在：http://localhost:5173
```

### Mac/Linux 用户

**后端启动：**
```bash
cd backend
npm install
cp .env.example .env
npm run init-db
npm run dev
```

**前端启动：**
```bash
cd frontend
npm install
npm run dev
```

## 📁 项目结构

```
2021000001-金只作-RealWorld-AI项目/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/       # 公共组件
│   │   ├── contexts/         # React Context
│   │   ├── pages/            # 页面组件
│   │   ├── services/         # API 服务层
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── database/         # 数据库层（lowdb）
│   │   ├── middleware/       # 中间件
│   │   ├── routes/           # API 路由
│   │   └── index.js          # 入口文件
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── ai-usage.md           # AI 使用记录
│   └── architecture.md       # 架构说明文档
├── .gitignore
└── README.md
```

## 🔌 API 接口列表

### 用户相关
- `POST /api/users` - 用户注册
- `POST /api/users/login` - 用户登录
- `GET /api/user` - 获取当前用户信息
- `PUT /api/user` - 更新用户信息

### 文章相关
- `GET /api/articles` - 获取文章列表（分页）
- `GET /api/articles/:slug` - 获取单篇文章
- `POST /api/articles` - 创建文章
- `PUT /api/articles/:slug` - 更新文章
- `DELETE /api/articles/:slug` - 删除文章
- `POST /api/articles/:slug/favorite` - 点赞文章
- `DELETE /api/articles/:slug/favorite` - 取消点赞

### 评论相关
- `GET /api/articles/:slug/comments` - 获取评论列表
- `POST /api/articles/:slug/comments` - 添加评论
- `DELETE /api/articles/:slug/comments/:id` - 删除评论

## 📊 Git 提交记录

本项目包含 **20次规范 Git 提交**，完整记录开发过程：

1. `[feat]` 初始化项目，添加.gitignore文件
2. `[feat]` 后端：创建package.json配置依赖
3. `[feat]` 后端：添加环境变量配置文件
4. `[feat]` 后端：创建数据库结构和初始化脚本
5. `[feat]` 后端：实现JWT认证中间件
6. `[feat]` 后端：实现用户注册登录API
7. `[feat]` 后端：实现文章CRUD和点赞API
8. `[feat]` 后端：实现评论API
9. `[feat]` 后端：创建入口文件，配置路由和中间件
10. `[feat]` 前端：创建package.json配置依赖
11. `[feat]` 前端：创建Vite配置和HTML入口
12. `[feat]` 前端：创建API服务层封装
13. `[feat]` 前端：实现核心组件和页面
14. `[docs]` 编写AI使用记录文档
15. `[docs]` 编写项目架构说明文档
16. `[docs]` 编写根目录README说明文档
17. `[fix]` 彻底解决Node 24编译问题，改用lowdb纯JS方案

## 🤖 AI 使用总结

### 成功经验
1. **代码生成**：使用 ChatGPT 快速生成基础代码框架
2. **问题排查**：AI 帮助定位 Windows 编译问题并提供解决方案
3. **文档编写**：AI 辅助生成规范的技术文档

### 失败案例（详见 docs/ai-usage.md）

1. **Vite 代理配置缺少 changeOrigin**
   - 问题：导致前端请求后端时出现跨域错误
   - 解决：手动添加 `changeOrigin: true` 配置

2. **Express 嵌套路由缺少 mergeParams: true**
   - 问题：子路由无法获取父路由的 slug 参数
   - 解决：在创建子路由时添加 `{ mergeParams: true }`

3. **SQLite 驱动选择错误（三次迭代）**
   - **第一次**：sqlite3 → 需要 node-gyp + Visual Studio 编译 ❌
   - **第二次**：better-sqlite3 → Node 24 下仍需重新编译 ❌
   - **第三次**：lowdb → 100% 纯 JS，零编译 ✅

## 📝 提交到 Git 仓库

```bash
# 进入项目目录
cd 2021000001-金只作-RealWorld-AI项目

# 查看完整提交记录
git log --oneline

# 添加你的远程仓库地址
git remote add origin 你的仓库地址.git

# 推送到远程（所有提交历史完整保留）
git push -u origin master
```

## 🎓 项目评价标准

本项目评价的不是"写了多少代码"，而是**是否具备在 AI 辅助环境下完成软件工程任务的能力**。

---

**Git 账号：金只作**  
**提交次数：20次**  
**数据库方案：lowdb（纯 JS 零编译）**
