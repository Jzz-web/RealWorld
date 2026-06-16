require('dotenv').config();
const express = require('express');
const cors = require('cors');
const usersRouter = require('./routes/users');
const articlesRouter = require('./routes/articles');
const commentsRouter = require('./routes/comments');
const tagsRouter = require('./routes/tags');
const { initDB } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== 中间件配置（顺序至关重要）====================
console.log('[SERVER] 配置中间件...');

// 1. CORS - 必须在最前面
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
console.log('[SERVER] CORS配置完成');

// 2. JSON解析 - 必须在路由之前
app.use(express.json({
  limit: '10mb',
  strict: true
}));
console.log('[SERVER] JSON解析中间件配置完成');

// ==================== 初始化数据库 ====================
initDB().then(() => {
  console.log('[SERVER] 数据库初始化成功');
}).catch(err => {
  console.error('[SERVER] 数据库初始化失败:', err);
});

// ==================== 健康检查 ====================
app.get('/api/health', (req, res) => {
  console.log('[GET] /api/health');
  res.json({ status: 'ok' });
});

// ==================== API路由 ====================
console.log('[SERVER] 注册API路由...');
app.use('/api', usersRouter);
app.use('/api/articles', articlesRouter);
app.use('/api/articles/:slug/comments', commentsRouter);
app.use('/api/tags', tagsRouter);

// ==================== 404处理 - 必须在所有路由之后 ====================
app.all('*', (req, res) => {
  console.log('[404] 路由不存在:', req.method, req.url);
  res.status(404).json({ 
    errors: { 
      body: ['API endpoint not found'] 
    } 
  });
});

// ==================== 全局错误处理 - 必须在最后 ====================
app.use((err, req, res, next) => {
  console.error('[GLOBAL ERROR]', err.message);
  console.error(err.stack);
  res.status(500).json({ 
    errors: { 
      body: ['Internal server error'] 
    } 
  });
});

// ==================== 启动服务器 ====================
const server = app.listen(PORT, () => {
  console.log(`[SERVER] 服务器启动成功，监听端口 ${PORT}`);
  console.log(`[SERVER] API地址: http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`[SERVER] 端口 ${PORT} 已被占用。请停止占用该端口的进程，或修改环境变量 PORT。`);
    // 输出更多上下文帮助排查
    console.error(err);
    process.exit(1);
  }
  // 其他错误仍然抛出
  throw err;
});
