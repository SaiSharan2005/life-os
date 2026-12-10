import { apiClient } from './client';
import { Project, ProjectCreate, ProjectUpdate, ProjectTree } from '../types/project';
import { PaginatedResponse, SingleResponse } from '../types/common';

export const projectsApi = {
  getAll: async (skip = 0, limit = 100, status?: string) => {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (status) params.append('status', status);
    
    const response = await apiClient.get<PaginatedResponse<Project>>(`/projects?${params.toString()}`);
    return response.data;
  },
  
  getTree: async () => {
    const response = await apiClient.get<SingleResponse<ProjectTree[]>>('/projects/tree');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<Project>>(`/projects/${id}`);
    return response.data;
  },

  create: async (data: ProjectCreate) => {
    const response = await apiClient.post<SingleResponse<Project>>('/projects', data);
    return response.data;
  },

  update: async (id: number, data: ProjectUpdate) => {
    const response = await apiClient.patch<SingleResponse<Project>>(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/projects/${id}`);
    return response.data;
  },

  archive: async (id: number) => {
    const response = await apiClient.post<SingleResponse<Project>>(`/projects/${id}/archive`);
    return response.data;
  },
  
  unarchive: async (id: number) => {
    const response = await apiClient.post<SingleResponse<Project>>(`/projects/${id}/unarchive`);
    return response.data;
  },

  linkGoal: async (id: number, goalId: number) => {
    const response = await apiClient.post<SingleResponse<null>>(`/projects/${id}/goals/${goalId}`);
    return response.data;
  },

  unlinkGoal: async (id: number, goalId: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/projects/${id}/goals/${goalId}`);
    return response.data;
  }
};
