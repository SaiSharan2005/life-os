import React, { useMemo } from 'react';
import { Task } from '../../types/task';
import { useCompleteTask } from '../../hooks/useTasks';
import { useProjects } from '../../hooks/useProjects';
import { format } from 'date-fns';
import {
  Calendar,
  Flag,
  MoreHorizontal,
  Check,
  Pin,
  Clock,
  Tag,
  ListChecks,
  StickyNote,
} from 'lucide-react';
import {
  cn,
} from '../../lib/utils';
import {
  STATUS_LABELS,
  STATUS_STYLES,
  formatMinutes,
  parseChecklist,
} from '../../lib/taskUtils';

interface TaskRowProps {
  task: Task;
  onClick?: (task: Task) => void;
}

export const TaskRow: React.FC<TaskRowProps> = ({ task, onClick }) => {
  const completeTask = useCompleteTask();
  const { data: projectsResponse } = useProjects();

  const projectName = useMemo(() => {
    if (!task.project_id) return null;
    const project = projectsResponse?.data?.find((p: any) => p.id === task.project_id);
    return project?.name || `Project ${task.project_id}`;
  }, [task.project_id, projectsResponse?.data]);

  const checklist = parseChecklist(task.checklist_json);
  const checklistDone = checklist.filter((i) => i.done).length;
  const hasNotes = !!task.notes?.trim();

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (task.status !== 'done') {
      completeTask.mutate(task.id);
    }
  };

  const isOverdue =
    task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';

  const priorityStyles: Record<string, string> = {
    low: 'text-slate-500 bg-slate-500/10 border-slate-500/20',
    medium: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    high: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    urgent: 'text-red-500 bg-red-500/10 border-red-500/20',
  };

  return (
    <div
      onClick={() => onClick && onClick(task)}
      className={cn(
        'group flex items-start gap-4 p-4 border-b border-border/40 hover:bg-secondary/40 transition-all duration-300 cursor-pointer relative',
        task.status === 'done' ? 'opacity-60' : '',
        task.is_pinned && 'bg-primary/[0.03]'
      )}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />

      <button
        onClick={handleComplete}
        className={cn(
          'w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-300 shrink-0 shadow-sm mt-0.5',
          task.status === 'done'
            ? 'bg-primary border-primary text-primary-foreground scale-95'
            : 'border-muted-foreground/40 hover:border-primary hover:bg-primary/10'
        )}
      >
        <Check
          size={14}
          className={cn(
            'transition-all duration-300',
            task.status === 'done' ? 'opacity-100 scale-100' : 'opacity-0 scale-50 text-primary'
          )}
        />
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="flex items-center gap-2">
          {task.is_pinned && (
            <Pin size={13} className="text-primary fill-primary shrink-0" />
          )}
          <span
            className={cn(
              'text-[15px] font-semibold truncate transition-colors duration-300',
              task.status === 'done'
                ? 'line-through text-muted-foreground'
                : 'text-foreground group-hover:text-primary'
            )}
          >
            {task.title}
          </span>
        </div>

        {task.description && (
          <p className="text-xs text-muted-foreground mt-1 truncate max-w-full">
            {task.description}
          </p>
        )}

        <div className="flex items-center flex-wrap gap-2 mt-2 text-[11px] font-medium text-muted-foreground">
          <div
            className={cn(
              'flex items-center gap-1.5 px-2 py-0.5 rounded-md border uppercase tracking-wider',
              STATUS_STYLES[task.status] || STATUS_STYLES.todo
            )}
          >
            <span>{STATUS_LABELS[task.status] || task.status}</span>
          </div>

          {task.due_date && (
            <div
              className={cn(
                'flex items-center gap-1.5 px-2 py-0.5 rounded-md border',
                isOverdue
                  ? 'text-destructive bg-destructive/10 border-destructive/20'
                  : 'text-foreground/70 bg-secondary/50 border-border/50'
              )}
            >
              <Calendar size={11} />
              <span>{format(new Date(task.due_date), 'MMM d')}</span>
            </div>
          )}

          {task.start_date && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <span>Start {format(new Date(task.start_date), 'MMM d')}</span>
            </div>
          )}

          <div
            className={cn(
              'flex items-center gap-1.5 px-2 py-0.5 rounded-md border uppercase tracking-wider',
              priorityStyles[task.priority] || priorityStyles.low
            )}
          >
            <Flag size={11} />
            <span>{task.priority}</span>
          </div>

          {task.category && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <Tag size={11} />
              <span>{task.category}</span>
            </div>
          )}

          {projectName && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <span className="truncate max-w-[140px]">{projectName}</span>
            </div>
          )}

          {task.estimated_minutes != null && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <Clock size={11} />
              <span>{formatMinutes(task.estimated_minutes)}</span>
            </div>
          )}

          {checklist.length > 0 && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <ListChecks size={11} />
              <span>
                {checklistDone}/{checklist.length}
              </span>
            </div>
          )}

          {hasNotes && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-secondary/50 text-foreground/70 border border-border/50">
              <StickyNote size={11} />
              <span>Notes</span>
            </div>
          )}

          {task.is_recurring && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-500 border border-violet-500/20">
              <span>Recurring</span>
            </div>
          )}
        </div>
      </div>

      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 shrink-0 mt-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onClick) onClick(task);
          }}
          className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
    </div>
  );
};
