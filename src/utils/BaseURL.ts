import { useAuthStore } from '@/stores/auth-store';
import axios from 'axios';

export interface HttpError extends Error {
  response?: {
    status?: number;
  };
}
 
const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('Missing VITE_API_BASE_URL in environment.');
}
 

const http = axios.create({
  baseURL,
});

http.interceptors.request.use(
  (config) => {
    const { auth } = useAuthStore.getState();
    const token = auth.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.baseURL = baseURL ;
    } else {
      config.baseURL = baseURL;
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
 
http.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      error.response.data.message === 'Unauthenticated.'
    ) {
      const { auth } = useAuthStore.getState();
      auth.resetAccessToken();
    }
    return Promise.reject(error);
  },
);

export default http;