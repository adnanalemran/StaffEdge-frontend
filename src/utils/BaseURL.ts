import axios from 'axios';

export interface HttpError extends Error {
  response?: {
    status?: number;
  };
}
const { NODE_ENV, REACT_APP_SERVER_DEV_URL , REACT_APP_SERVER_PROD_URL } =
  import.meta.env;
const baseURL = NODE_ENV === 'production' ? REACT_APP_SERVER_PROD_URL : REACT_APP_SERVER_DEV_URL || 'https://localhost:7106/api/';
const http = axios.create({
  baseURL,
});

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  },
);

export default http;