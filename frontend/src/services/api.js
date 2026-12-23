import axios from 'axios';

// API Base URL
const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  cfg => {
    const token = localStorage.getItem('accessToken');

    if (token) {
      cfg.headers.Authorization = `Bearer ${token}`;
    }

    return cfg;
  },
  err => Promise.reject(err)
);

// Token Refresh Management
let refreshing = false;
let queue = [];

const flush = (err, token) => {
  queue.forEach(p =>
    err ? p.reject(err) : p.resolve(token)
  );

  queue = [];
};

// Response Interceptor
api.interceptors.response.use(
  r => r,

  async err => {
    const orig = err.config;

    if (
      orig &&
      err.response?.status === 401 &&
      err.response?.data?.code === 'TOKEN_EXPIRED' &&
      !orig._retry
    ) {
      if (refreshing) {
        return new Promise((res, rej) =>
          queue.push({
            resolve: res,
            reject: rej,
          })
        ).then(token => {
          orig.headers.Authorization = `Bearer ${token}`;
          return api(orig);
        });
      }

      orig._retry = true;
      refreshing = true;

      try {
        const rt = localStorage.getItem('refreshToken');

        const { data } = await axios.post(
          `${API_URL}/auth/refresh`,
          { refreshToken: rt }
        );

        // Support Spring Boot's { success, data } response wrapper
        const tokens = data.data || data;

        localStorage.setItem('accessToken', tokens.accessToken);

        api.defaults.headers.common.Authorization =
          `Bearer ${tokens.accessToken}`;

        flush(null, tokens.accessToken);

        orig.headers.Authorization =
          `Bearer ${tokens.accessToken}`;

        return api(orig);

      } catch (e) {
        flush(e);

        localStorage.clear();

        window.location.href = '/login';

        return Promise.reject(e);

      } finally {
        refreshing = false;
      }
    }

    return Promise.reject(err);
  }
);

export default api;