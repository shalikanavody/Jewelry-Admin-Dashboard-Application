import apiClient from './axiosClient';

export const productsApi = {
  list: (params?: Record<string, unknown>) => apiClient.get('/api/products', { params }),
  get: (id: number) => apiClient.get(`/api/products/${id}`),
  create: (data: unknown) => apiClient.post('/api/products', data),
  update: (id: number, data: unknown) => apiClient.put(`/api/products/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/products/${id}`),
};
