import apiClient from './axiosClient';
import type { ApiResponse } from '../types';

interface LoginResponse {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
  role: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<ApiResponse<LoginResponse>>('/api/auth/login', { email, password }),
  logout: () => apiClient.post('/api/auth/logout'),
  me: () => apiClient.get<ApiResponse<LoginResponse>>('/api/auth/me'),
};
