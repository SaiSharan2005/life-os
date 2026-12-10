import { Goal } from './goal';

export interface Project {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  color: string;
  status: 'active' | 'completed' | 'paused' | 'archived';
  priority: 'low' | 'medium' | 'high';
  progress: number;
  parent_project_id: number | null;
  is_pinned: boolean;
  user_id: number;
  created_at: string;
  updated_at: string;
  goals: Goal[];
}

export interface ProjectTree extends Project {
  sub_projects: ProjectTree[];
}

export interface ProjectCreate {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  status?: string;
  priority?: string;
  parent_project_id?: number;
}

export interface ProjectUpdate extends Partial<ProjectCreate> {
  progress?: number;
  is_pinned?: boolean;
}
