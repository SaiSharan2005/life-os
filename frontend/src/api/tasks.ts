import { apiClient } from './client';
import { Task, TaskCreate, TaskUpdate, TaskDependencyCreate } from '../types/task';
import { PaginatedResponse, SingleResponse } from '../types/common';

export const tasksApi = {
  getAll: async (skip = 0, limit = 100, projectId?: number, status?: string) => {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (projectId) params.append('project_id', projectId.toString());
    if (status) params.append('status', status);
    
    const response = await apiClient.get<PaginatedResponse<Task>>(`/tasks?${params.toString()}`);
    return response.data;
  },

  getToday: async () => {
    const response = await apiClient.get<SingleResponse<Task[]>>('/tasks/today');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<Task>>(`/tasks/${id}`);
    return response.data;
  },

  create: async (data: TaskCreate) => {
    const response = await apiClient.post<SingleResponse<Task>>('/tasks', data);
    return response.data;
  },

  update: async (id: number, data: TaskUpdate) => {
    const response = await apiClient.patch<SingleResponse<Task>>(`/tasks/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/tasks/${id}`);
    return response.data;
  },

  complete: async (id: number) => {
    const response = await apiClient.post<SingleResponse<Task>>(`/tasks/${id}/complete`);
    return response.data;
  },

  addDependency: async (id: number, data: TaskDependencyCreate) => {
    const response = await apiClient.post<SingleResponse<null>>(`/tasks/${id}/dependencies`, data);
    return response.data;
  },
};
