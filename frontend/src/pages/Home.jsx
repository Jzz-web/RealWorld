import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('global');
  const [selectedTag, setSelectedTag] = useState(null);

  useEffect(() => {
    loadArticles();
    loadTags();
  }, [activeTab, selectedTag]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const data = await api.getArticles();
      setArticles(data.articles || []);
    } catch (err) {
      console.error('Failed to load articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTags = async () => {
    try {
      const data = await api.getTags();
      setTags(data.tags || []);
    } catch (err) {
      console.error('Failed to load tags:', err);
    }
  };

  const handleFavorite = async (article) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (article.favorited) {
        await api.unfavoriteArticle(article.slug);
      } else {
        await api.favoriteArticle(article.slug);
      }
      loadArticles();
    } catch (err) {
      console.error('Failed to favorite:', err);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="home-page">
      <div className="banner">
        <div className="container">
          <h1>conduit</h1>
          <p>A place to share your knowledge.</p>
        </div>
      </div>

      <div className="container page">
        <div className="row">
          <div className="col-md-9">
            <div className="feed-toggle">
              <ul className="nav nav-pills outline-active">
                {user && (
                  <li className="nav-item">
                    <button
                      className={`nav-link ${activeTab === 'feed' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('feed'); setSelectedTag(null); }}
                    >
                      Your Feed
                    </button>
                  </li>
                )}
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'global' && !selectedTag ? 'active' : ''}`}
                    onClick={() => { setActiveTab('global'); setSelectedTag(null); }}
                  >
                    Global Feed
                  </button>
                </li>
                {selectedTag && (
                  <li className="nav-item">
                    <button className="nav-link active">
                      <i className="ion-pound"></i> {selectedTag}
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {loading ? (
              <div className="article-preview">Loading articles...</div>
            ) : articles.length === 0 ? (
              <div className="article-preview">No articles are here... yet.</div>
            ) : (
              articles.map((article) => (
                <div key={article.slug} className="article-preview">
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
                    <button
                      className={`btn btn-sm pull-xs-right ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => handleFavorite(article)}
                    >
                      <i className="ion-heart"></i> {article.favoritesCount || 0}
                    </button>
                  </div>
                  <Link to={`/article/${article.slug}`} className="preview-link">
                    <h1>{article.title}</h1>
                    <p>{article.description}</p>
                    <span>Read more...</span>
                    <ul className="tag-list">
                      {article.tagList && article.tagList.map((tag) => (
                        <li key={tag} className="tag-default tag-pill tag-outline">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </Link>
                </div>
              ))
            )}
          </div>

          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              <div className="tag-list">
                {tags.length > 0 ? tags.map((tag) => (
                  <a
                    key={tag}
                    href="#"
                    className={`tag-default tag-pill ${selectedTag === tag ? 'active' : ''}`}
                    onClick={(e) => { e.preventDefault(); setSelectedTag(tag); setActiveTab('tag'); }}
                  >
                    {tag}
                  </a>
                )) : (
                  ['javascript', 'react', 'nodejs', 'express', 'css', 'webdev'].map((tag) => (
                    <a
                      key={tag}
                      href="#"
                      className={`tag-default tag-pill ${selectedTag === tag ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); setSelectedTag(tag); setActiveTab('tag'); }}
                    >
                      {tag}
                    </a>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
