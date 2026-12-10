import { apiClient } from './client';
import { Goal, GoalCreate, GoalUpdate } from '../types/goal';
import { PaginatedResponse, SingleResponse } from '../types/common';

export const goalsApi = {
  getAll: async (skip = 0, limit = 100, status?: string) => {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (status) params.append('status', status);
    
    const response = await apiClient.get<PaginatedResponse<Goal>>(`/goals?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<Goal>>(`/goals/${id}`);
    return response.data;
  },

  create: async (data: GoalCreate) => {
    const response = await apiClient.post<SingleResponse<Goal>>('/goals', data);
    return response.data;
  },

  update: async (id: number, data: GoalUpdate) => {
    const response = await apiClient.patch<SingleResponse<Goal>>(`/goals/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/goals/${id}`);
    return response.data;
  }
};
