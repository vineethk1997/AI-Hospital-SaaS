import { api } from './api.js';

export const getDashboardSummary = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const getDashboardAnalytics = async () => {
  const { data } = await api.get('/admin/analytics');
  return data;
};
