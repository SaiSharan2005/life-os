import { apiClient } from './client';
import { FocusSession, FocusSessionCreate, FocusSessionUpdate } from '../types/focus';

export const startFocusSession = async (data: FocusSessionCreate) => {
  const response = await apiClient.post<FocusSession>('/focus/start', data);
  return response.data;
};

export const getActiveFocusSession = async () => {
  const response = await apiClient.get<FocusSession>('/focus/active');
  return response.data;
};

export const completeFocusSession = async (sessionId: number, data: FocusSessionUpdate) => {
  const response = await apiClient.post<FocusSession>(`/focus/${sessionId}/complete`, data);
  return response.data;
};

export const getFocusSessionHistory = async (limit: number = 10) => {
  const response = await apiClient.get<FocusSession[]>('/focus/history', { params: { limit } });
  return response.data;
};
