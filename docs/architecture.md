# 项目架构说明

## 一、整体架构

本项目采用**前后端分离**架构，基于 RealWorld 规范实现：

```
┌─────────────────┐         ┌─────────────────┐
│   前端 (React)  │ ──────► │  后端 (Express) │
└─────────────────┘         └─────────────────┘
       │                           │
       │                           ▼
       │                   ┌───────────────┐
       │                   │  SQLite 数据库 │
       │                   └───────────────┘
       ▼
  浏览器本地存储
  (localStorage)
```

---

## 二、技术选型及原因

### 前端技术栈
| 技术 | 版本 | 选型原因 |
|------|------|----------|
| React | 18.x | 主流UI框架，组件化开发，生态完善 |
| Vite | 5.x | 新一代构建工具，启动速度快，HMR体验好 |
| React Router | 6.x | 官方推荐路由方案，支持嵌套路由 |
| Context API | - | React内置状态管理，无需额外依赖 |

### 后端技术栈
| 技术 | 版本 | 选型原因 |
|------|------|----------|
| Node.js | 18+ | JavaScript运行时，前后端语言统一 |
| Express | 4.x | 轻量级Web框架，灵活易扩展 |
| SQLite3 | 5.x | 嵌入式数据库，无需额外安装，适合教学项目 |
| JWT | 9.x | 无状态认证，适合前后端分离架构 |
| bcryptjs | 2.x | 密码加密，安全可靠 |
| CORS | 2.x | 跨域资源共享支持 |

---

## 三、前后端交互方式

### 通信协议
- **协议**：HTTP/HTTPS
- **数据格式**：JSON
- **认证方式**：JWT Token（放在 Authorization Header）

### 请求示例
```http
POST /api/users/login
Content-Type: application/json

{
  "user": {
    "email": "test@example.com",
    "password": "password123"
  }
}
```

### 响应格式
遵循 RealWorld 统一响应规范：
```json
{
  "user": {
    "email": "test@example.com",
    "token": "jwt-token-here",
    "username": "testuser",
    "bio": null,
    "image": null
  }
}
```

### 错误格式
```json
{
  "errors": {
    "body": ["错误信息描述"]
  }
}
```

---

## 四、模块划分

### 后端模块划分

```
backend/src/
├── index.js              # 应用入口，中间件配置
├── database/
│   ├── db.js            # 数据库连接
│   └── init.js          # 数据库初始化脚本
├── middleware/
│   └── auth.js          # JWT认证中间件
└── routes/
    ├── users.js         # 用户相关API
    ├── articles.js      # 文章相关API
    └── comments.js      # 评论相关API
```

#### 各模块职责

1. **入口层 (index.js)**
   - 初始化 Express 应用
   - 配置全局中间件（CORS、JSON解析）
   - 挂载路由
   - 启动 HTTP 服务

2. **数据库层 (database/)**
   - 管理数据库连接
   - 初始化表结构
   - 提供数据访问基础

3. **中间件层 (middleware/)**
   - JWT 认证校验
   - 用户信息注入到请求对象

4. **路由层 (routes/)**
   - 定义 API 端点
   - 参数校验
   - 业务逻辑处理
   - 数据库操作
   - 响应格式化

---

### 前端模块划分

```
frontend/src/
├── main.jsx             # 应用入口
├── App.jsx              # 根组件，路由配置
├── index.css            # 全局样式
├── services/
│   └── api.js           # API请求封装
├── contexts/
│   └── AuthContext.jsx  # 认证状态管理
├── components/          # 通用组件（预留）
└── pages/               # 页面组件
    ├── Home.jsx         # 首页/文章列表
    ├── Login.jsx        # 登录页
    ├── Register.jsx     # 注册页
    ├── Article.jsx      # 文章详情页
    └── ArticleEditor.jsx # 文章编辑器
```

#### 各模块职责

1. **入口层 (main.jsx)**
   - 渲染 React 应用
   - 配置 Router、Context 等 Provider

2. **根组件 (App.jsx)**
   - 导航栏
   - 路由配置
   - 全局布局

3. **服务层 (services/)**
   - 统一封装 fetch 请求
   - 自动注入 Token
   - 统一错误处理

4. **状态层 (contexts/)**
   - 管理用户认证状态
   - 提供登录/注册/登出方法
   - 持久化 Token 到 localStorage

5. **页面层 (pages/)**
   - 各页面业务逻辑
   - 表单处理
   - 数据获取与展示
   - 用户交互

---

## 五、核心数据流

### 1. 用户认证流程

```
用户输入账号密码
      ↓
前端调用 api.login()
      ↓
请求携带JSON数据发送到 /api/users/login
      ↓
后端验证邮箱密码
      ↓
验证成功 → 生成JWT Token → 返回用户信息
      ↓
前端保存Token到localStorage
      ↓
更新AuthContext状态
      ↓
跳转至首页
```

### 2. 文章发布流程

```
用户填写文章表单
      ↓
前端验证用户已登录
      ↓
调用 api.createArticle()，自动携带Token
      ↓
后端Auth中间件验证Token
      ↓
验证成功 → 保存文章到数据库
      ↓
返回文章数据
      ↓
前端跳转至首页
```

### 3. 评论流程

```
用户输入评论内容
      ↓
前端检查登录状态
      ↓
调用 api.addComment()
      ↓
后端验证Token和文章存在性
      ↓
保存评论到数据库
      ↓
返回评论数据
      ↓
前端刷新评论列表
```

---

## 六、数据库设计

### 核心表结构

1. **users（用户表）**
   - id: 主键
   - username: 用户名（唯一）
   - email: 邮箱（唯一）
   - password: 加密密码
   - bio: 个人简介
   - image: 头像
   - created_at: 创建时间

2. **articles（文章表）**
   - id: 主键
   - slug: 文章唯一标识
   - title: 标题
   - description: 简介
   - body: 内容
   - author_id: 作者ID（外键）
   - created_at/updated_at: 时间戳

3. **comments（评论表）**
   - id: 主键
   - body: 评论内容
   - article_id: 文章ID（外键）
   - author_id: 作者ID（外键）
   - created_at: 创建时间

4. **favorites（点赞表）**
   - user_id + article_id: 联合主键

5. **follows（关注表）**
   - follower_id + following_id: 联合主键

---

## 七、安全设计

1. **密码安全**
   - 使用 bcryptjs 加密存储
   - 盐值自动生成
   - 哈希迭代次数：10轮

2. **认证安全**
   - JWT Token 有效期：7天
   - Token 不存储敏感信息
   - 所有写操作必须验证 Token

3. **输入安全**
   - 使用参数化查询防止 SQL 注入
   - 后端参数校验
   - 前端表单验证
