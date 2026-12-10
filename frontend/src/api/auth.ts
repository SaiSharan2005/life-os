import { apiClient } from './client';
import { SingleResponse } from '../types/common';

export interface User {
  id: number;
  email: string;
  name: string;
  avatar_url: string | null;
  is_active: boolean;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  user: User;
}

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post<SingleResponse<Token>>('/auth/login', { email, password });
    return response.data;
  }
};
