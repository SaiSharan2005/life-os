import { apiClient } from './client';
import { CalendarEvent, CalendarEventCreate, CalendarEventUpdate } from '../types/calendar';
import { SingleResponse } from '../types/common';

export const calendarApi = {
  getInRange: async (start: string, end: string) => {
    const params = new URLSearchParams({ start, end });
    const response = await apiClient.get<SingleResponse<CalendarEvent[]>>(`/events?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SingleResponse<CalendarEvent>>(`/events/${id}`);
    return response.data;
  },

  create: async (data: CalendarEventCreate) => {
    const response = await apiClient.post<SingleResponse<CalendarEvent>>('/events', data);
    return response.data;
  },

  update: async (id: number, data: CalendarEventUpdate) => {
    const response = await apiClient.patch<SingleResponse<CalendarEvent>>(`/events/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<SingleResponse<null>>(`/events/${id}`);
    return response.data;
  }
};
