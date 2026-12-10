import { apiClient } from './client';
import { KnowledgeItem, KnowledgeFolder, KnowledgeItemCreate, KnowledgeItemUpdate } from '../types/knowledge';
import { PaginatedResponse, SingleResponse } from '../types/common';

export const knowledgeApi = {
  getFolders: async () => {
    const response = await apiClient.get<SingleResponse<KnowledgeFolder[]>>('/knowledge/folders');
    return response.data;
  },

  getAll: async (skip = 0, limit = 100, folderId?: number) => {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (folderId) params.append('folder_id', folderId.toString());
    
    const response = await apiClient.get<PaginatedResponse<KnowledgeItem>>(`/knowledge?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<KnowledgeItem>>(`/knowledge/${id}`);
    return response.data;
  },

  create: async (data: KnowledgeItemCreate) => {
    const response = await apiClient.post<SingleResponse<KnowledgeItem>>('/knowledge', data);
    return response.data;
  },

  update: async (id: number, data: KnowledgeItemUpdate) => {
    const response = await apiClient.patch<SingleResponse<KnowledgeItem>>(`/knowledge/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/knowledge/${id}`);
    return response.data;
  }
};
