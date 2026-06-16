const express = require('express');
const { db, getNextId, now } = require('../database/db');
const { auth } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// 生成评论响应
const generateCommentResponse = (comment, author) => {
  return {
    comment: {
      id: comment.id,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
      body: comment.body,
      author: {
        username: author.username,
        bio: author.bio || '',
        image: author.image || '',
        following: false
      }
    }
  };
};

// 添加评论
router.post('/', auth, async (req, res) => {
  try {
    console.log('[POST] /api/articles/:slug/comments - 添加评论');

    await db.read();

    const article = db.data.articles.find(a => a.slug === req.params.slug);

    if (!article) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    if (!req.body || !req.body.comment || !req.body.comment.body) {
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const newComment = {
      id: getNextId('comments'),
      body: req.body.comment.body,
      article_id: article.id,
      author_id: req.user.id,
      created_at: now(),
      updated_at: now()
    };

    db.data.comments.push(newComment);
    await db.write();

    const response = generateCommentResponse(newComment, req.user);
    console.log('[POST] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[POST] /api/articles/:slug/comments 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 获取评论列表
router.get('/', async (req, res) => {
  try {
    console.log('[GET] /api/articles/:slug/comments - 获取评论列表');

    await db.read();

    const article = db.data.articles.find(a => a.slug === req.params.slug);

    if (!article) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    const articleComments = db.data.comments
      .filter(c => c.article_id === article.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const commentsWithAuthors = articleComments.map(comment => {
      const author = db.data.users.find(u => u.id === comment.author_id) || { username: 'unknown', bio: '', image: '' };
      return {
        id: comment.id,
        createdAt: comment.created_at,
        updatedAt: comment.updated_at,
        body: comment.body,
        author: {
          username: author.username,
          bio: author.bio || '',
          image: author.image || '',
          following: false
        }
      };
    });

    const response = { comments: commentsWithAuthors };
    console.log('[GET] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[GET] /api/articles/:slug/comments 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 删除评论
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('[DELETE] /api/articles/:slug/comments/:id - 删除评论');

    await db.read();

    const commentId = parseInt(req.params.id);
    const commentIndex = db.data.comments.findIndex(c => c.id === commentId);

    if (commentIndex === -1) {
      return res.status(404).json({ 
        errors: { 
          body: ['Comment not found'] 
        } 
      });
    }

    if (db.data.comments[commentIndex].author_id !== req.user.id) {
      return res.status(403).json({ 
        errors: { 
          body: ['Forbidden'] 
        } 
      });
    }

    db.data.comments.splice(commentIndex, 1);
    await db.write();

    res.json({});

  } catch (error) {
    console.error('[DELETE] /api/articles/:slug/comments/:id 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

module.exports = router;
