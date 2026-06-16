const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, getNextId, now } = require('../database/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 生成用户响应
const generateUserResponse = (user) => {
  return {
    user: {
      email: user.email,
      token: jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' }),
      username: user.username,
      bio: user.bio || '',
      image: user.image || ''
    }
  };
};

// 用户注册
router.post('/users', async (req, res) => {
  try {
    console.log('[POST] /api/users - 用户注册');
    console.log('[POST] 请求体:', JSON.stringify(req.body));

    // 确保数据库已读取
    await db.read();

    // 请求体验证
    if (!req.body || !req.body.user) {
      console.log('[POST] 错误: 请求格式错误');
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const { username, email, password } = req.body.user;

    if (!username || !email || !password) {
      console.log('[POST] 错误: 缺少必填字段');
      return res.status(422).json({ 
        errors: { 
          body: ['Missing required fields'] 
        } 
      });
    }

    // 检查用户是否已存在
    const existingUser = db.data.users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      console.log('[POST] 错误: 用户名或邮箱已存在');
      return res.status(422).json({ 
        errors: { 
          body: ['Username or email already exists'] 
        } 
      });
    }

    // 创建新用户
    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
      id: getNextId('users'),
      username,
      email,
      password: hashedPassword,
      bio: '',
      image: '',
      created_at: now()
    };

    db.data.users.push(newUser);
    await db.write();

    console.log('[POST] 注册成功:', newUser.username);
    const response = generateUserResponse(newUser);
    console.log('[POST] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[POST] /api/users 异常:', error.message);
    console.error(error.stack);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 用户登录
router.post('/users/login', async (req, res) => {
  try {
    console.log('[POST] /api/users/login - 用户登录');
    console.log('[POST] 请求体:', JSON.stringify(req.body));

    await db.read();

    if (!req.body || !req.body.user) {
      console.log('[POST] 错误: 请求格式错误');
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const { email, password } = req.body.user;

    if (!email || !password) {
      console.log('[POST] 错误: 缺少必填字段');
      return res.status(422).json({ 
        errors: { 
          body: ['Missing required fields'] 
        } 
      });
    }

    // 查找用户
    const user = db.data.users.find(u => u.email === email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      console.log('[POST] 错误: 邮箱或密码错误');
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid email or password'] 
        } 
      });
    }

    console.log('[POST] 登录成功:', user.username);
    const response = generateUserResponse(user);
    console.log('[POST] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[POST] /api/users/login 异常:', error.message);
    console.error(error.stack);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 获取当前用户
router.get('/user', auth, (req, res) => {
  try {
    console.log('[GET] /api/user - 获取当前用户:', req.user.username);
    const response = generateUserResponse(req.user);
    console.log('[GET] 响应:', JSON.stringify(response));
    res.json(response);
  } catch (error) {
    console.error('[GET] /api/user 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 更新用户
router.put('/user', auth, async (req, res) => {
  try {
    console.log('[PUT] /api/user - 更新用户:', req.user.username);

    await db.read();

    if (!req.body || !req.body.user) {
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const { email, username, password, bio, image } = req.body.user;
    const userIndex = db.data.users.findIndex(u => u.id === req.user.id);

    if (userIndex === -1) {
      return res.status(404).json({ 
        errors: { 
          body: ['User not found'] 
        } 
      });
    }

    if (email) db.data.users[userIndex].email = email;
    if (username) db.data.users[userIndex].username = username;
    if (password) db.data.users[userIndex].password = bcrypt.hashSync(password, 10);
    if (bio !== undefined) db.data.users[userIndex].bio = bio;
    if (image !== undefined) db.data.users[userIndex].image = image;

    await db.write();

    const response = generateUserResponse(db.data.users[userIndex]);
    res.json(response);

  } catch (error) {
    console.error('[PUT] /api/user 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

module.exports = router;
