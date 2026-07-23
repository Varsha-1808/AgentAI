import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      // Only redirect if not already on login/signup page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/signup') && window.location.pathname !== '/') {
         window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const profileApi = {
  getProfile: () => api.get('/profile/me'),
  updateProfile: (data) => api.put('/profile/me', data),
};

export const opportunitiesApi = {
  getAll: (params) => api.get('/opportunities', { params }),
  getById: (id) => api.get(`/opportunities/${id}`),
  create: (data) => api.post('/opportunities', data),
  update: (id, data) => api.put(`/opportunities/${id}`, data),
  delete: (id) => api.delete(`/opportunities/${id}`),
};

export const recommendationsApi = {
  generate: () => api.post('/recommendations/generate'),
  getAll: () => api.get('/recommendations'),
};

export const applicationsApi = {
  getAll: () => api.get('/applications'),
  create: (data) => api.post('/applications', data),
  update: (id, data) => api.patch(`/applications/${id}`, data),
  delete: (id) => api.delete(`/applications/${id}`),
};

export const resumeApi = {
  analyze: (data) => {
    if (data instanceof FormData) {
      return api.post('/resume/analyze', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/resume/analyze', data);
  },
};

export const notificationsApi = {
  test: (data) => api.post('/notifications/test', data),
  processDeadlines: () => api.post('/notifications/process-deadlines'),
  getLogs: () => api.get('/notifications/logs'),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export default api;
