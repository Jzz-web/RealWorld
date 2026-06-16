import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

function Article() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticle();
    loadComments();
  }, [slug]);

  const loadArticle = async () => {
    try {
      const data = await api.getArticle(slug);
      setArticle(data.article);
    } catch (err) {
      console.error('Failed to load article:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const data = await api.getComments(slug);
      setComments(data.comments || []);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  };

  const handleDeleteArticle = async () => {
    try {
      await api.deleteArticle(slug);
      navigate('/');
    } catch (err) {
      console.error('Failed to delete article:', err);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (article.favorited) {
        await api.unfavoriteArticle(slug);
      } else {
        await api.favoriteArticle(slug);
      }
      loadArticle();
    } catch (err) {
      console.error('Failed to favorite:', err);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (article.author.following) {
        await api.unfollowUser(article.author.username);
      } else {
        await api.followUser(article.author.username);
      }
      loadArticle();
    } catch (err) {
      console.error('Failed to follow:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await api.addComment(slug, { body: newComment });
      setNewComment('');
      loadComments();
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.deleteComment(slug, commentId);
      loadComments();
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return <div className="article-page">Loading article...</div>;
  }

  if (!article) {
    return <div className="article-page">Article not found</div>;
  }

  const isAuthor = user && user.username === article.author.username;

  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>

          <div className="article-meta">
            <Link to={`/profile/${article.author.username}`}>
              <img 
                src={article.author.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author.username}`} 
                alt={article.author.username} 
              />
            </Link>
            <div className="info">
              <Link to={`/profile/${article.author.username}`} className="author">
                {article.author.username}
              </Link>
              <span className="date">{formatDate(article.createdAt)}</span>
            </div>

            {isAuthor ? (
              <>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => navigate(`/editor/${slug}`)}
                >
                  <i className="ion-edit"></i> Edit Article
                </button>
                <button 
                  className="btn btn-sm btn-outline-danger"
                  onClick={handleDeleteArticle}
                >
                  <i className="ion-trash-a"></i> Delete Article
                </button>
              </>
            ) : (
              <>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={handleFollow}
                >
                  <i className="ion-plus-round"></i>
                  &nbsp; {article.author.following ? 'Unfollow' : 'Follow'} {article.author.username}
                </button>
                <button 
                  className={`btn btn-sm ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={handleFavorite}
                >
                  <i className="ion-heart"></i>
                  &nbsp; {article.favorited ? 'Unfavorite' : 'Favorite'} Article ({article.favoritesCount || 0})
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container page">
        <div className="row article-content">
          <div className="col-md-12">
            <p>{article.body}</p>
          </div>
        </div>

        <hr />

        <div className="article-actions">
          <div className="article-meta">
            <Link to={`/profile/${article.author.username}`}>
              <img 
                src={article.author.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author.username}`} 
                alt={article.author.username} 
              />
            </Link>
            <div className="info">
              <Link to={`/profile/${article.author.username}`} className="author">
                {article.author.username}
              </Link>
              <span className="date">{formatDate(article.createdAt)}</span>
            </div>

            {isAuthor ? (
              <>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => navigate(`/editor/${slug}`)}
                >
                  <i className="ion-edit"></i> Edit Article
                </button>
                <button 
                  className="btn btn-sm btn-outline-danger"
                  onClick={handleDeleteArticle}
                >
                  <i className="ion-trash-a"></i> Delete Article
                </button>
              </>
            ) : (
              <>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={handleFollow}
                >
                  <i className="ion-plus-round"></i>
                  &nbsp; {article.author.following ? 'Unfollow' : 'Follow'} {article.author.username}
                </button>
                <button 
                  className={`btn btn-sm ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={handleFavorite}
                >
                  <i className="ion-heart"></i>
                  &nbsp; {article.favorited ? 'Unfavorite' : 'Favorite'} Article ({article.favoritesCount || 0})
                </button>
              </>
            )}
          </div>
        </div>

        <div className="row">
          <div className="col-xs-12 col-md-8 offset-md-2">
            <div className="comment-section">
              {user ? (
                <form className="comment-form" onSubmit={handleAddComment}>
                  <textarea
                    className="form-control"
                    placeholder="Write a comment..."
                    rows="3"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <div className="card-footer">
                    <img 
                      src={user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} 
                      alt={user.username} 
                    />
                    <button type="submit" className="btn btn-sm btn-primary">
                      Post Comment
                    </button>
                  </div>
                </form>
              ) : (
                <p style={{ textAlign: 'center', marginBottom: '1rem' }}>
                  <Link to="/login">Sign in</Link> or <Link to="/register">sign up</Link> to add comments.
                </p>
              )}

              {comments.map((comment) => (
                <div key={comment.id} className="comment">
                  <div className="card-block">
                    <p className="card-text">{comment.body}</p>
                  </div>
                  <div className="card-footer">
                    <Link to={`/profile/${comment.author.username}`}>
                      <img 
                        src={comment.author.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.username}`} 
                        alt={comment.author.username} 
                      />
                    </Link>
                    <Link to={`/profile/${comment.author.username}`} className="comment-author">
                      {comment.author.username}
                    </Link>
                    <span className="date-posted">{formatDate(comment.createdAt)}</span>
                    {user && user.username === comment.author.username && (
                      <span className="mod-options" onClick={() => handleDeleteComment(comment.id)}>
                        <i className="ion-trash-a"></i>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Article;
