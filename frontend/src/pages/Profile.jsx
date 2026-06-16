import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('articles');

  useEffect(() => {
    loadProfile();
    loadArticles();
  }, [username, activeTab]);

  const loadProfile = async () => {
    try {
      // 从数据库中查找用户
      const allArticles = await api.getArticles();
      const articleAuthors = (allArticles.articles || []).map(a => a.author);
      const foundAuthor = articleAuthors.find(a => a.username === username);
      
      if (foundAuthor) {
        setProfile({
          username,
          bio: foundAuthor.bio || 'Welcome to my profile!',
          image: foundAuthor.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
          following: false
        });
      } else {
        setProfile({
          username,
          bio: 'Welcome to my profile!',
          image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
          following: false
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      setProfile({
        username,
        bio: 'Welcome to my profile!',
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        following: false
      });
    }
  };

  const loadArticles = async () => {
    try {
      setLoading(true);
      const data = await api.getArticles();
      
      if (activeTab === 'articles') {
        const userArticles = (data.articles || []).filter(
          a => a.author.username === username
        );
        setArticles(userArticles);
      } else {
        // Favorited articles - show all articles for demo
        const favoritedArticles = (data.articles || []).filter(a => a.favorited);
        setArticles(favoritedArticles);
      }
    } catch (err) {
      console.error('Failed to load articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async (article) => {
    if (!user) return;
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

  const isOwnProfile = user && user.username === username;

  if (loading && !profile) {
    return <div className="container" style={{ padding: '2rem' }}>Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img 
                src={profile?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} 
                className="user-img" 
                alt={username} 
              />
              <h4>{username}</h4>
              <p>{profile?.bio || 'This user has not written their bio yet.'}</p>
              {isOwnProfile ? (
                <Link 
                  to="/settings" 
                  className="btn btn-sm btn-outline-secondary action-btn"
                >
                  <i className="ion-gear-a"></i> Edit Profile Settings
                </Link>
              ) : (
                <button
                  className="btn btn-sm btn-outline-secondary action-btn"
                  style={{ cursor: 'pointer' }}
                >
                  <i className="ion-plus-round"></i> Follow {username}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'articles' ? 'active' : ''}`}
                    onClick={() => setActiveTab('articles')}
                  >
                    My Articles
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'favorites' ? 'active' : ''}`}
                    onClick={() => setActiveTab('favorites')}
                  >
                    Favorited Articles
                  </button>
                </li>
              </ul>
            </div>

            {loading ? (
              <p>Loading articles...</p>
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
        </div>
      </div>
    </div>
  );
}

export default Profile;
