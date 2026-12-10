export interface Review {
  id: number;
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  period_start: string;
  period_end: string;
  achievements_json: string | null;
  failures_json: string | null;
  lessons_json: string | null;
  ideas_json: string | null;
  metrics_json: string | null;
  next_actions_json: string | null;
  reflection: string | null;
  mood_score: number | null;
  energy_score: number | null;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface ReviewCreate {
  type: string;
  period_start: string;
  period_end: string;
  achievements_json?: string;
  failures_json?: string;
  lessons_json?: string;
  ideas_json?: string;
  metrics_json?: string;
  next_actions_json?: string;
  reflection?: string;
  mood_score?: number;
  energy_score?: number;
}

export interface ReviewUpdate extends Partial<ReviewCreate> {}
