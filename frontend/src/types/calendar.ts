export interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  is_all_day: boolean;
  location: string | null;
  color: string;
  is_recurring: boolean;
  recurrence_rule: string | null;
  task_id: number | null;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface CalendarEventCreate {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  is_all_day?: boolean;
  location?: string;
  color?: string;
  task_id?: number;
}

export interface CalendarEventUpdate extends Partial<CalendarEventCreate> {}
