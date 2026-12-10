export interface Task {
  id: number;
  title: string;
  description: string | null;
  project_id: number | null;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string | null;

  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;

  estimated_minutes: number | null;
  actual_minutes: number | null;

  is_recurring: boolean;
  recurrence_rule: string | null;

  checklist_json: string | null;
  notes: string | null;
  custom_fields_json: string | null;

  is_pinned: boolean;
  parent_task_id: number | null;

  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  project_id?: number;
  status?: string;
  priority?: string;
  category?: string;
  start_date?: string;
  due_date?: string;
  estimated_minutes?: number;
  is_recurring?: boolean;
  recurrence_rule?: string;
  checklist_json?: string;
  notes?: string;
  custom_fields_json?: string;
  is_pinned?: boolean;
  parent_task_id?: number;
}

// On update, `null` clears a field; `undefined` leaves it unchanged.
export interface TaskUpdate {
  title?: string;
  description?: string | null;
  project_id?: number | null;
  status?: string;
  priority?: string;
  category?: string | null;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  estimated_minutes?: number | null;
  actual_minutes?: number | null;
  is_recurring?: boolean;
  recurrence_rule?: string | null;
  checklist_json?: string | null;
  notes?: string | null;
  custom_fields_json?: string | null;
  is_pinned?: boolean;
  parent_task_id?: number | null;
}

export interface TaskDependencyCreate {
  dependency_task_id: number;
}
