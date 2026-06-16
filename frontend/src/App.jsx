import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Article from './pages/Article';
import ArticleEditor from './pages/ArticleEditor';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">conduit</Link>
          <ul className="navbar-nav">
            <li>
              <Link to="/" className="nav-link">Home</Link>
            </li>
            {user ? (
              <>
                <li>
                  <Link to="/editor" className="nav-link">
                    <i className="ion-compose"></i> New Post
                  </Link>
                </li>
                <li>
                  <Link to={`/profile/${user.username}`} className="nav-link">
                    <img src={user.image || 'https://api.dicebear.com/7.x/miniavs/svg?seed=1'} style={{ width: 26, height: 26, borderRadius: '50%', marginRight: 5 }} />
                    {user.username}
                  </Link>
                </li>
                <li>
                  <span onClick={handleLogout} className="nav-link" style={{ cursor: 'pointer' }}>
                    Sign out
                  </span>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="nav-link">Sign in</Link>
                </li>
                <li>
                  <Link to="/register" className="nav-link">Sign up</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/article/:slug" element={<Article />} />
        <Route path="/editor" element={<ArticleEditor />} />
        <Route path="/editor/:slug" element={<ArticleEditor />} />
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </div>
  );
}

export default App;
