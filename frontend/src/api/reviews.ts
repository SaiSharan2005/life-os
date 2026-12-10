import { apiClient } from './client';
import { Review, ReviewCreate, ReviewUpdate } from '../types/review';
import { PaginatedResponse, SingleResponse } from '../types/common';

export const reviewsApi = {
  getAll: async (skip = 0, limit = 100, reviewType?: string) => {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (reviewType) params.append('review_type', reviewType);
    
    const response = await apiClient.get<PaginatedResponse<Review>>(`/reviews?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<Review>>(`/reviews/${id}`);
    return response.data;
  },

  create: async (data: ReviewCreate) => {
    const response = await apiClient.post<SingleResponse<Review>>('/reviews', data);
    return response.data;
  },

  update: async (id: number, data: ReviewUpdate) => {
    const response = await apiClient.patch<SingleResponse<Review>>(`/reviews/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/reviews/${id}`);
    return response.data;
  }
};
