import apiClient from './axiosClient';

export const messagesApi = {
  list: (params?: Record<string, unknown>) => apiClient.get('/api/messages', { params }),
  get: (id: number) => apiClient.get(`/api/messages/${id}`),
  reply: (id: number, replyBody: string) => apiClient.post(`/api/messages/${id}/reply`, { replyBody }),
};
