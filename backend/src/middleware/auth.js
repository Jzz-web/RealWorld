const jwt = require('jsonwebtoken');
const { db } = require('../database/db');

// 认证中间件
const auth = async (req, res, next) => {
  try {
    console.log('[AUTH] 验证Token...');
    
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Token ')) {
      console.log('[AUTH] 缺少Token或格式错误');
      return res.status(401).json({ 
        errors: { 
          body: ['Unauthorized'] 
        } 
      });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    // 确保数据库已读取
    await db.read();
    
    const user = db.data.users.find(u => u.id === decoded.id);
    
    if (!user) {
      console.log('[AUTH] 用户不存在');
      return res.status(401).json({ 
        errors: { 
          body: ['Unauthorized'] 
        } 
      });
    }
    
    console.log('[AUTH] 认证成功，用户:', user.username);
    req.user = user;
    next();
  } catch (error) {
    console.error('[AUTH] 认证失败:', error.message);
    return res.status(401).json({ 
      errors: { 
        body: ['Unauthorized'] 
      } 
    });
  }
};

// 可选认证中间件
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Token ')) {
      return next();
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    await db.read();
    const user = db.data.users.find(u => u.id === decoded.id);
    
    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    next();
  }
};

module.exports = { auth, optionalAuth };
