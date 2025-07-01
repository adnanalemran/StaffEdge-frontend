import axios from 'axios';

// TODO: Replace with your actual config import
// import env from '@/config';
// const { BaseUrl } = env();
const BaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7299';

const http = axios.create({
  baseURL: BaseUrl,
});

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.baseURL = BaseUrl + '/';
    } else {
      config.baseURL = BaseUrl;
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

http.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      (error.response.data.message === 'Unauthenticated.' || error.response.data.message === 'Unauthorized' || error.response.data === 'Unauthorized')
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/sign-in';
    }
    return Promise.reject(error);
  }
);

export default http; 