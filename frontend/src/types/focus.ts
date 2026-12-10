import { Task } from './task';

export interface FocusSession {
  id: number;
  user_id: number;
  start_time: string;
  end_time?: string;
  duration_minutes: number;
  status: 'active' | 'completed' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
  tasks?: Task[];
}

export interface FocusSessionCreate {
  duration_minutes: number;
  task_ids?: number[];
}

export interface FocusSessionUpdate {
  status?: 'completed' | 'cancelled';
  notes?: string;
  completed_task_ids?: number[];
}
