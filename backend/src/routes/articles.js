const express = require('express');
const { db, getNextId, now } = require('../database/db');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// 生成slug
const slugify = (title) => {
  return title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).substring(2, 8);
};

// 生成文章响应
const generateArticleResponse = (article, author, favorited = false, favoritesCount = 0, tagList = []) => {
  return {
    article: {
      slug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagList,
      createdAt: article.created_at,
      updatedAt: article.updated_at,
      favorited,
      favoritesCount,
      author: {
        username: author.username,
        bio: author.bio || '',
        image: author.image || '',
        following: false
      }
    }
  };
};

// 获取文章标签
const getArticleTags = (articleId) => {
  const articleTagRelations = db.data.articleTags.filter(at => at.article_id === articleId);
  const tagIds = articleTagRelations.map(at => at.tag_id);
  return db.data.tags.filter(t => tagIds.includes(t.id)).map(t => t.name);
};

// 创建文章
router.post('/', auth, async (req, res) => {
  try {
    console.log('[POST] /api/articles - 创建文章');
    console.log('[POST] 请求体:', JSON.stringify(req.body));

    await db.read();

    if (!req.body || !req.body.article) {
      console.log('[POST] 错误: 请求格式错误');
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const { title, description, body, tagList = [] } = req.body.article;

    if (!title || !description || !body) {
      console.log('[POST] 错误: 缺少必填字段');
      return res.status(422).json({ 
        errors: { 
          body: ['Missing required fields'] 
        } 
      });
    }

    const slug = slugify(title);
    const newArticle = {
      id: getNextId('articles'),
      slug,
      title,
      description,
      body,
      author_id: req.user.id,
      created_at: now(),
      updated_at: now()
    };

    db.data.articles.push(newArticle);

    // 处理标签
    for (const tagName of tagList) {
      let tag = db.data.tags.find(t => t.name === tagName);
      if (!tag) {
        tag = {
          id: getNextId('tags'),
          name: tagName
        };
        db.data.tags.push(tag);
      }
      const existingRelation = db.data.articleTags.find(
        at => at.article_id === newArticle.id && at.tag_id === tag.id
      );
      if (!existingRelation) {
        db.data.articleTags.push({
          id: getNextId('articleTags'),
          article_id: newArticle.id,
          tag_id: tag.id
        });
      }
    }

    await db.write();

    console.log('[POST] 文章创建成功:', newArticle.title);
    const response = generateArticleResponse(newArticle, req.user, false, 0, tagList);
    console.log('[POST] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[POST] /api/articles 异常:', error.message);
    console.error(error.stack);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 获取文章列表
router.get('/', optionalAuth, async (req, res) => {
  try {
    console.log('[GET] /api/articles - 获取文章列表');
    console.log('[GET] 查询参数:', JSON.stringify(req.query));

    await db.read();

    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const tag = req.query.tag;

    let sortedArticles = [...db.data.articles].sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );

    // 按标签筛选
    if (tag) {
      const tagObj = db.data.tags.find(t => t.name === tag);
      if (tagObj) {
        const articleIds = db.data.articleTags
          .filter(at => at.tag_id === tagObj.id)
          .map(at => at.article_id);
        sortedArticles = sortedArticles.filter(a => articleIds.includes(a.id));
      } else {
        sortedArticles = [];
      }
    }

    const paginatedArticles = sortedArticles.slice(offset, offset + limit);

    const articlesWithAuthors = paginatedArticles.map(article => {
      const author = db.data.users.find(u => u.id === article.author_id) || { username: 'unknown', bio: '', image: '' };
      const favoritesCount = db.data.favorites.filter(f => f.article_id === article.id).length;
      const favorited = req.user ? 
        db.data.favorites.some(f => f.user_id === req.user.id && f.article_id === article.id) : 
        false;
      const tagList = getArticleTags(article.id);

      return {
        slug: article.slug,
        title: article.title,
        description: article.description,
        body: article.body,
        tagList,
        createdAt: article.created_at,
        updatedAt: article.updated_at,
        favorited,
        favoritesCount,
        author: {
          username: author.username,
          bio: author.bio || '',
          image: author.image || '',
          following: false
        }
      };
    });

    const response = {
      articles: articlesWithAuthors,
      articlesCount: sortedArticles.length
    };

    console.log('[GET] 返回文章数量:', articlesWithAuthors.length);
    console.log('[GET] 响应:', JSON.stringify(response).substring(0, 200) + '...');
    res.json(response);

  } catch (error) {
    console.error('[GET] /api/articles 异常:', error.message);
    console.error(error.stack);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 获取单篇文章
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    console.log('[GET] /api/articles/:slug - 获取文章:', req.params.slug);

    await db.read();

    const article = db.data.articles.find(a => a.slug === req.params.slug);

    if (!article) {
      console.log('[GET] 错误: 文章不存在');
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    const author = db.data.users.find(u => u.id === article.author_id) || { username: 'unknown', bio: '', image: '' };
    const favoritesCount = db.data.favorites.filter(f => f.article_id === article.id).length;
    const favorited = req.user ? 
      db.data.favorites.some(f => f.user_id === req.user.id && f.article_id === article.id) : 
      false;
    const tagList = getArticleTags(article.id);

    const response = generateArticleResponse(article, author, favorited, favoritesCount, tagList);
    console.log('[GET] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[GET] /api/articles/:slug 异常:', error.message);
    console.error(error.stack);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 更新文章
router.put('/:slug', auth, async (req, res) => {
  try {
    console.log('[PUT] /api/articles/:slug - 更新文章:', req.params.slug);

    await db.read();

    const articleIndex = db.data.articles.findIndex(a => a.slug === req.params.slug);

    if (articleIndex === -1) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    if (db.data.articles[articleIndex].author_id !== req.user.id) {
      return res.status(403).json({ 
        errors: { 
          body: ['Forbidden'] 
        } 
      });
    }

    if (!req.body || !req.body.article) {
      return res.status(422).json({ 
        errors: { 
          body: ['Invalid request format'] 
        } 
      });
    }

    const { title, description, body } = req.body.article;

    if (title) db.data.articles[articleIndex].title = title;
    if (description) db.data.articles[articleIndex].description = description;
    if (body) db.data.articles[articleIndex].body = body;
    db.data.articles[articleIndex].updated_at = now();

    await db.write();

    const tagList = getArticleTags(db.data.articles[articleIndex].id);
    const response = generateArticleResponse(db.data.articles[articleIndex], req.user, false, 0, tagList);
    res.json(response);

  } catch (error) {
    console.error('[PUT] /api/articles/:slug 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 删除文章
router.delete('/:slug', auth, async (req, res) => {
  try {
    console.log('[DELETE] /api/articles/:slug - 删除文章:', req.params.slug);

    await db.read();

    const articleIndex = db.data.articles.findIndex(a => a.slug === req.params.slug);

    if (articleIndex === -1) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    if (db.data.articles[articleIndex].author_id !== req.user.id) {
      return res.status(403).json({ 
        errors: { 
          body: ['Forbidden'] 
        } 
      });
    }

    const articleId = db.data.articles[articleIndex].id;
    db.data.comments = db.data.comments.filter(c => c.article_id !== articleId);
    db.data.favorites = db.data.favorites.filter(f => f.article_id !== articleId);
    db.data.articleTags = db.data.articleTags.filter(at => at.article_id !== articleId);

    db.data.articles.splice(articleIndex, 1);
    await db.write();

    res.json({});

  } catch (error) {
    console.error('[DELETE] /api/articles/:slug 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 点赞文章
router.post('/:slug/favorite', auth, async (req, res) => {
  try {
    console.log('[POST] /api/articles/:slug/favorite - 点赞文章:', req.params.slug);

    await db.read();

    const article = db.data.articles.find(a => a.slug === req.params.slug);

    if (!article) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    const existingFavorite = db.data.favorites.find(
      f => f.user_id === req.user.id && f.article_id === article.id
    );

    if (!existingFavorite) {
      db.data.favorites.push({
        id: getNextId('favorites'),
        user_id: req.user.id,
        article_id: article.id,
        created_at: now()
      });
      await db.write();
    }

    const author = db.data.users.find(u => u.id === article.author_id) || { username: 'unknown', bio: '', image: '' };
    const favoritesCount = db.data.favorites.filter(f => f.article_id === article.id).length;
    const tagList = getArticleTags(article.id);

    const response = generateArticleResponse(article, author, true, favoritesCount, tagList);
    console.log('[POST] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[POST] /api/articles/:slug/favorite 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

// 取消点赞
router.delete('/:slug/favorite', auth, async (req, res) => {
  try {
    console.log('[DELETE] /api/articles/:slug/favorite - 取消点赞:', req.params.slug);

    await db.read();

    const article = db.data.articles.find(a => a.slug === req.params.slug);

    if (!article) {
      return res.status(404).json({ 
        errors: { 
          body: ['Article not found'] 
        } 
      });
    }

    db.data.favorites = db.data.favorites.filter(
      f => !(f.user_id === req.user.id && f.article_id === article.id)
    );
    await db.write();

    const author = db.data.users.find(u => u.id === article.author_id) || { username: 'unknown', bio: '', image: '' };
    const favoritesCount = db.data.favorites.filter(f => f.article_id === article.id).length;
    const tagList = getArticleTags(article.id);

    const response = generateArticleResponse(article, author, false, favoritesCount, tagList);
    console.log('[DELETE] 响应:', JSON.stringify(response));
    res.json(response);

  } catch (error) {
    console.error('[DELETE] /api/articles/:slug/favorite 异常:', error.message);
    res.status(500).json({ 
      errors: { 
        body: ['Internal server error'] 
      } 
    });
  }
});

module.exports = router;
