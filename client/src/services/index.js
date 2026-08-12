import api from './api';

export const authService = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const userService = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  deleteAccount: () => api.delete('/user/account'),
};

export const taskService = {
  getTasks: (params) => api.get('/tasks', { params }),
  getToday: () => api.get('/tasks/today'),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
  complete: (id) => api.post(`/tasks/${id}/complete`),
  skip: (id) => api.post(`/tasks/${id}/skip`),
  missed: (id) => api.post(`/tasks/${id}/missed`),
};

export const aiService = {
  generateSchedule: (data) => api.post('/ai/generate-schedule', data),
  getSchedule: (date) => api.get('/ai/schedule', { params: { date } }),
  reschedule: (data) => api.post('/ai/reschedule', data),
  chat: (message) => api.post('/ai/chat', { message }),
  chatHistory: () => api.get('/ai/chat'),
  dailyReview: (data) => api.post('/ai/daily-review', data),
  getDailyReview: (date) => api.get('/ai/daily-review', { params: { date } }),
  tomorrowPlan: (data) => api.post('/ai/tomorrow-plan', data),
};

export const analyticsService = {
  get: (days = 7) => api.get('/analytics', { params: { days } }),
  calendar: (year, month) => api.get('/analytics/calendar', { params: { year, month } }),
  habits: () => api.get('/analytics/habits'),
  createHabit: (data) => api.post('/analytics/habits', data),
  completeHabit: (id) => api.post(`/analytics/habits/${id}/complete`),
};

export const notificationService = {
  get: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};
