import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

export default {
  me: () => api.get('/me').then(r => r.data),
  register: (email, password) => api.post('/register', { email, password }).then(r => r.data),
  login: (email, password) => api.post('/login', { email, password }).then(r => r.data),
  logout: () => api.post('/logout').then(r => r.data),
  twoFASetup: (email) => api.post('/2fa/setup', { email }).then(r => r.data),
  twoFAVerify: ({ code, email, tempToken }) => api.post('/2fa/verify', { code, email, tempToken }).then(r => r.data),
  forgotPassword: (email) => api.post('/forgot-password', { email }).then(r => r.data),
  resetPassword: (token, password) => api.post('/reset-password', { token, password }).then(r => r.data)
};

