// In production, set VITE_API_URL to the deployed backend (e.g. https://backend.vercel.app/api).
// In dev, falls back to the local backend on port 5001.
const BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5001/api`;

const fetchWithAuth = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      // Token is expired/invalid. Clear it forcefully.
      localStorage.removeItem('token');
      localStorage.removeItem('userEmail');
      window.location.href = '/login';
    }
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};

export const api = {
  auth: {
    signup: (email, password) =>
      fetchWithAuth('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    login: (email, password) =>
      fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
  },
  recipes: {
    getAll: () => fetchWithAuth('/recipes'),
    getById: (id) => fetchWithAuth(`/recipes/${id}`),
    search: (filters) =>
      fetchWithAuth('/recipes/search', {
        method: 'POST',
        body: JSON.stringify(filters), // { cuisine_type, category, ingredients: ["egg"] }
      }),
  },
  likes: {
    toggle: (recipe_id, is_liked) =>
      fetchWithAuth('/likes', {
        method: 'POST',
        body: JSON.stringify({ recipe_id, is_liked }),
      }),
    getCount: (recipe_id) => fetchWithAuth(`/likes/${recipe_id}`),
    getUserLikes: () => fetchWithAuth('/likes/user/me'),
  },
  hot: {
    getHotRecipes: () => fetchWithAuth('/hot'),
  },
  history: {
    getHistory: () => fetchWithAuth('/history'),
    deleteEntry: (id) =>
      fetchWithAuth(`/history/${id}`, {
        method: 'DELETE',
      }),
  },
};
