import apiClient from './axiosClient';

export const settingsApi = {
  get: () => apiClient.get('/api/settings'),
  update: (data: Record<string, string>) => apiClient.put('/api/settings', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.put('/api/settings/change-password', { currentPassword, newPassword }),
};
