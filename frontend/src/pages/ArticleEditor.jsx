import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

function ArticleEditor() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [body, setBody] = useState('');
  const [tagList, setTagList] = useState('');
  const [error, setError] = useState('');
  const isEditing = !!slug;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (isEditing) {
      loadArticle();
    }
  }, [slug, user]);

  const loadArticle = async () => {
    try {
      const data = await api.getArticle(slug);
      const article = data.article;
      setTitle(article.title);
      setDescription(article.description);
      setBody(article.body);
      setTagList(article.tagList ? article.tagList.join(' ') : '');
    } catch (err) {
      setError('Failed to load article');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const articleData = {
        title,
        description,
        body,
        tagList: tagList.split(' ').filter(t => t.trim())
      };
      
      if (isEditing) {
        await api.updateArticle(slug, articleData);
      } else {
        await api.createArticle(articleData);
      }
      
      navigate('/');
    } catch (err) {
      setError('Failed to publish article. Please try again.');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            {error && <ul className="error-messages"><li>{error}</li></ul>}
            
            <form onSubmit={handleSubmit}>
              <fieldset>
                <fieldset className="form-group">
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="Article Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </fieldset>

                <fieldset className="form-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="What's this article about?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </fieldset>

                <fieldset className="form-group">
                  <textarea
                    className="form-control"
                    rows="8"
                    placeholder="Write your article (in markdown)"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                  />
                </fieldset>

                <fieldset className="form-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter tags (space separated)"
                    value={tagList}
                    onChange={(e) => setTagList(e.target.value)}
                  />
                </fieldset>

                <button
                  type="submit"
                  className="btn btn-lg pull-xs-right btn-primary"
                >
                  {isEditing ? 'Update Article' : 'Publish Article'}
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArticleEditor;
