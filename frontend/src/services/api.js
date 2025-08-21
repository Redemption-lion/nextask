import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000', // 后端API地址
});

// 请求拦截器，自动添加JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
