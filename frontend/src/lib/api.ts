import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (email: string, password: string, name: string) =>
    api.post('/auth/register', { email, password, name }),
  
  logout: () => api.post('/auth/logout'),
  
  getProfile: () => api.get('/auth/profile'),
};

export const projectsAPI = {
  getAll: () => api.get('/projects'),
  
  getById: (id: string) => api.get(`/projects/${id}`),
  
  create: (data: { name: string; canvasData: string; thumbnail: string }) =>
    api.post('/projects', data),
  
  update: (id: string, data: { name?: string; canvasData?: string; thumbnail?: string }) =>
    api.put(`/projects/${id}`, data),
  
  delete: (id: string) => api.delete(`/projects/${id}`),
};

export const uploadAPI = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
};

export const aiAPI = {
  removeBackground: async (imageUrl: string) => {
    const response = await api.post('/ai/remove-background', { imageUrl });
    return response.data;
  },
  
  upscale: async (imageUrl: string, scale: number = 2) => {
    const response = await api.post('/ai/upscale', { imageUrl, scale });
    return response.data;
  },
  
  generativeFill: async (imageUrl: string, mask: string, prompt: string) => {
    const response = await api.post('/ai/generative-fill', {
      imageUrl,
      mask,
      prompt,
    });
    return response.data;
  },
  
  outpaint: async (imageUrl: string, direction: string, prompt: string) => {
    const response = await api.post('/ai/outpaint', {
      imageUrl,
      direction,
      prompt,
    });
    return response.data;
  },
};
