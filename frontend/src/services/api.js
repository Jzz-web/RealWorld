const API_BASE = '/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.errors?.body?.[0] || data.message || 'Request failed');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// 统一API - 直接返回响应数据（不含{data: ...}包装）
export const api = {
  register: (user) => request('/users', { method: 'POST', body: JSON.stringify({ user }) }),
  login: (user) => request('/users/login', { method: 'POST', body: JSON.stringify({ user }) }),
  getCurrentUser: () => request('/user'),
  getArticles: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/articles${query ? '?' + query : ''}`);
  },
  getArticle: (slug) => request(`/articles/${slug}`),
  createArticle: (article) => request('/articles', { method: 'POST', body: JSON.stringify({ article }) }),
  updateArticle: (slug, article) => request(`/articles/${slug}`, { method: 'PUT', body: JSON.stringify({ article }) }),
  deleteArticle: (slug) => request(`/articles/${slug}`, { method: 'DELETE' }),
  favoriteArticle: (slug) => request(`/articles/${slug}/favorite`, { method: 'POST' }),
  unfavoriteArticle: (slug) => request(`/articles/${slug}/favorite`, { method: 'DELETE' }),
  getComments: (slug) => request(`/articles/${slug}/comments`),
  addComment: (slug, comment) => request(`/articles/${slug}/comments`, { method: 'POST', body: JSON.stringify({ comment }) }),
  deleteComment: (slug, id) => request(`/articles/${slug}/comments/${id}`, { method: 'DELETE' }),
  getTags: () => request('/tags')
};

// 兼容旧版API - axios风格（返回{data: ...}格式）
export const articlesApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/articles${query ? '?' + query : ''}`).then(data => ({ data }));
  },
  get: (slug) => request(`/articles/${slug}`).then(data => ({ data })),
  create: (article) => request('/articles', { method: 'POST', body: JSON.stringify({ article }) }).then(data => ({ data })),
  update: (slug, article) => request(`/articles/${slug}`, { method: 'PUT', body: JSON.stringify({ article }) }).then(data => ({ data })),
  delete: (slug) => request(`/articles/${slug}`, { method: 'DELETE' }).then(data => ({ data })),
  favorite: (slug) => request(`/articles/${slug}/favorite`, { method: 'POST' }).then(data => ({ data })),
  unfavorite: (slug) => request(`/articles/${slug}/favorite`, { method: 'DELETE' }).then(data => ({ data }))
};

export const commentsApi = {
  getAll: (slug) => request(`/articles/${slug}/comments`).then(data => ({ data })),
  create: (slug, comment) => request(`/articles/${slug}/comments`, { method: 'POST', body: JSON.stringify({ comment }) }).then(data => ({ data })),
  delete: (slug, id) => request(`/articles/${slug}/comments/${id}`, { method: 'DELETE' }).then(data => ({ data }))
};

export const usersApi = {
  register: (user) => request('/users', { method: 'POST', body: JSON.stringify({ user }) }).then(data => ({ data })),
  login: (user) => request('/users/login', { method: 'POST', body: JSON.stringify({ user }) }).then(data => ({ data })),
  getCurrent: () => request('/user').then(data => ({ data })),
  update: (user) => request('/user', { method: 'PUT', body: JSON.stringify({ user }) }).then(data => ({ data }))
};
