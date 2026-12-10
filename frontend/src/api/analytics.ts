import { apiClient } from './client';
import { SingleResponse } from '../types/common';

export interface AnalyticsTrend {
  date: string;
  completed: number;
}

export interface AnalyticsSummary {
  total_completed: number;
  completion_trend: AnalyticsTrend[];
  productivity_score: number;
  current_streak: number;
  longest_streak: number;
}

export const analyticsApi = {
  getSummary: async () => {
    const response = await apiClient.get<SingleResponse<AnalyticsSummary>>('/analytics/summary');
    return response.data;
  }
};
