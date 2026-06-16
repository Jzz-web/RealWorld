const express = require('express');
const { db } = require('../database/db');

const router = express.Router();

// 获取所有标签
router.get('/', async (req, res) => {
  try {
    console.log('[GET] /api/tags - 获取标签列表');

    await db.read();

    const tags = db.data.tags.map(t => t.name);
    const response = { tags };
    console.log('[GET] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[GET] /api/tags 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

module.exports = router;
