import apiClient from './axiosClient';

export const usersApi = {
  list: (params?: Record<string, unknown>) => apiClient.get('/api/users', { params }),
  get: (id: number) => apiClient.get(`/api/users/${id}`),
  create: (data: unknown) => apiClient.post('/api/users', data),
  update: (id: number, data: unknown) => apiClient.put(`/api/users/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/users/${id}`),
};
