export interface ChecklistItem {
  text: string;
  done: boolean;
}

export function parseChecklist(json: string | null): ChecklistItem[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChecklistItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.text === 'string' &&
        typeof item.done === 'boolean'
    );
  } catch {
    return [];
  }
}

export function serializeChecklist(items: ChecklistItem[]): string | null {
  const valid = items.filter((item) => item.text.trim());
  return valid.length > 0 ? JSON.stringify(valid) : null;
}

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toISOString().split('T')[0];
}

export function toIsoDate(dateStr: string): string | undefined {
  if (!dateStr) return undefined;
  return new Date(dateStr).toISOString();
}

export function formatMinutes(minutes: number | null): string {
  if (minutes == null) return '';
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
  cancelled: 'Cancelled',
};

export const STATUS_STYLES: Record<string, string> = {
  todo: 'text-slate-500 bg-slate-500/10 border-slate-500/20',
  in_progress: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  done: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  cancelled: 'text-muted-foreground bg-secondary/50 border-border/50',
};
