import apiClient from './axiosClient';

export const dashboardApi = {
  getStats: () => apiClient.get('/api/dashboard/stats'),
  getRecentActivity: () => apiClient.get('/api/dashboard/recent-activity'),
  getRevenueChart: (days = 7) => apiClient.get(`/api/dashboard/revenue-chart?days=${days}`),
  getOrderStatusChart: () => apiClient.get('/api/dashboard/order-status-chart'),
  getTopProducts: () => apiClient.get('/api/dashboard/top-products'),
  getMonthlyRevenue: () => apiClient.get('/api/dashboard/monthly-revenue'),
  getCategoryDistribution: () => apiClient.get('/api/dashboard/category-distribution'),
};
