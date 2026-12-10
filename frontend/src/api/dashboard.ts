import { apiClient } from './client';
import { SingleResponse } from '../types/common';
import { Task } from '../types/task';
import { Project } from '../types/project';

export interface DashboardData {
  today_tasks: Task[];
  pending_tasks?: Task[];
  active_projects: Project[];
  deadline_warnings: Task[];
  recent_activity: any[];
  weekly_summary: {
    tasks_completed: number;
    hours_focused: number;
    knowledge_created: number;
  };
}

export const dashboardApi = {
  getOverview: async () => {
    const response = await apiClient.get<SingleResponse<DashboardData>>('/dashboard');
    return response.data;
  },
};
