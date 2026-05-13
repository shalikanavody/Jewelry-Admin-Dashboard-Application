import apiClient from './axiosClient';

export const paymentsApi = {
  list: (params?: Record<string, unknown>) => apiClient.get('/api/payments', { params }),
  get: (id: number) => apiClient.get(`/api/payments/${id}`),
  updateStatus: (id: number, status: string) => apiClient.put(`/api/payments/${id}/status`, { status }),
  refund: (id: number, data: { amount: number; reason: string }) =>
    apiClient.post(`/api/payments/${id}/refund`, data),
  history: (params?: Record<string, unknown>) => apiClient.get('/api/payments/history', { params }),
};
