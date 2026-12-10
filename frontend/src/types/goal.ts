export interface Goal {
  id: number;
  title: string;
  description: string | null;
  type: string;
  status: string;
  priority: string;
  progress: number;
  deadline: string | null;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface GoalCreate {
  title: string;
  description?: string;
  type?: string;
  status?: string;
  priority?: string;
  deadline?: string;
}

export interface GoalUpdate extends Partial<GoalCreate> {
  progress?: number;
}
