import React, { useState, useEffect, useRef } from 'react';
import { CalendarDays, Trash2, Plus, Pin, X } from 'lucide-react';
import { useCreateTask, useUpdateTask, useDeleteTask, useTasks } from '../../hooks/useTasks';
import { useProjects } from '../../hooks/useProjects';
import { Task, TaskCreate, TaskUpdate } from '../../types/task';
import {
  ChecklistItem,
  parseChecklist,
  serializeChecklist,
  toDateInputValue,
  toIsoDate,
} from '../../lib/taskUtils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { cn } from '../../lib/utils';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: number;
  task?: Task | null;
}

const inputClass = 'bg-secondary/30 border-border/60 focus-visible:ring-primary/50';
const selectTriggerClass = 'bg-secondary/30 border-border/60 focus:ring-primary/50';

export const TaskFormModal: React.FC<TaskFormModalProps> = ({ isOpen, onClose, projectId, task }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [actualMinutes, setActualMinutes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [notes, setNotes] = useState('');
  const [customFieldsJson, setCustomFieldsJson] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [parentTaskId, setParentTaskId] = useState<string>('');
  const [customFieldsError, setCustomFieldsError] = useState('');

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const { data: projectsResponse } = useProjects();
  const { data: tasksResponse } = useTasks(
    selectedProjectId ? parseInt(selectedProjectId, 10) : projectId
  );

  const startDateRef = useRef<HTMLInputElement>(null);
  const dueDateRef = useRef<HTMLInputElement>(null);

  const projects = projectsResponse?.data || [];
  const availableParentTasks = (tasksResponse?.data || []).filter(
    (t: Task) => t.id !== task?.id
  );

  useEffect(() => {
    if (!isOpen) return;

    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority);
      setCategory(task.category || '');
      setSelectedProjectId(task.project_id?.toString() || '');
      setStartDate(toDateInputValue(task.start_date));
      setDueDate(toDateInputValue(task.due_date));
      setEstimatedMinutes(task.estimated_minutes?.toString() || '');
      setActualMinutes(task.actual_minutes?.toString() || '');
      setIsRecurring(task.is_recurring);
      setRecurrenceRule(task.recurrence_rule || '');
      setChecklist(parseChecklist(task.checklist_json));
      setNotes(task.notes || '');
      setCustomFieldsJson(
        task.custom_fields_json
          ? (() => {
              try {
                return JSON.stringify(JSON.parse(task.custom_fields_json), null, 2);
              } catch {
                return task.custom_fields_json;
              }
            })()
          : ''
      );
      setIsPinned(task.is_pinned);
      setParentTaskId(task.parent_task_id?.toString() || '');
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setCategory('');
      setSelectedProjectId(projectId?.toString() || '');
      setStartDate('');
      setDueDate('');
      setEstimatedMinutes('');
      setActualMinutes('');
      setIsRecurring(false);
      setRecurrenceRule('');
      setChecklist([]);
      setNotes('');
      setCustomFieldsJson('');
      setIsPinned(false);
      setParentTaskId('');
    }
    setCustomFieldsError('');
  }, [task, isOpen, projectId]);

  const buildPayload = (): TaskCreate | TaskUpdate => {
    let parsedCustomFields: string | undefined;
    if (customFieldsJson.trim()) {
      try {
        parsedCustomFields = JSON.stringify(JSON.parse(customFieldsJson));
        setCustomFieldsError('');
      } catch {
        setCustomFieldsError('Invalid JSON format');
        throw new Error('Invalid custom fields JSON');
      }
    }

    const base = {
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      category: category.trim() || undefined,
      project_id: selectedProjectId ? parseInt(selectedProjectId, 10) : undefined,
      start_date: toIsoDate(startDate),
      due_date: toIsoDate(dueDate),
      estimated_minutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : undefined,
      is_recurring: isRecurring,
      recurrence_rule: isRecurring && recurrenceRule.trim() ? recurrenceRule.trim() : undefined,
      checklist_json: serializeChecklist(checklist) || undefined,
      notes: notes.trim() || undefined,
      custom_fields_json: parsedCustomFields,
      is_pinned: isPinned,
      parent_task_id: parentTaskId ? parseInt(parentTaskId, 10) : null,
    };

    if (task) {
      // `undefined` is dropped from the JSON, so a field the user emptied would silently
      // keep its old value. Send an explicit null for every clearable field instead.
      const orNull = <T,>(v: T | undefined) => (v === undefined ? null : v);
      return {
        ...base,
        description: orNull(base.description),
        category: orNull(base.category),
        project_id: orNull(base.project_id),
        start_date: orNull(base.start_date),
        due_date: orNull(base.due_date),
        estimated_minutes: orNull(base.estimated_minutes),
        actual_minutes: actualMinutes ? parseInt(actualMinutes, 10) : null,
        recurrence_rule: orNull(base.recurrence_rule),
        checklist_json: orNull(base.checklist_json),
        notes: orNull(base.notes),
        custom_fields_json: orNull(parsedCustomFields),
      } as TaskUpdate;
    }

    return base as TaskCreate;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const payload = buildPayload();

      if (task) {
        updateTask.mutate(
          { id: task.id, data: payload as TaskUpdate },
          { onSuccess: () => onClose() }
        );
      } else {
        createTask.mutate(payload as TaskCreate, {
          onSuccess: () => onClose(),
        });
      }
    } catch {
      // custom fields JSON validation error
    }
  };

  const handleDelete = () => {
    if (task && window.confirm('Delete this task?')) {
      deleteTask.mutate(task.id, { onSuccess: () => onClose() });
    }
  };

  const addChecklistItem = () => {
    setChecklist([...checklist, { text: '', done: false }]);
  };

  const updateChecklistItem = (index: number, updates: Partial<ChecklistItem>) => {
    setChecklist(checklist.map((item, i) => (i === index ? { ...item, ...updates } : item)));
  };

  const removeChecklistItem = (index: number) => {
    setChecklist(checklist.filter((_, i) => i !== index));
  };

  const isPending = createTask.isPending || updateTask.isPending;
  const checklistDone = checklist.filter((i) => i.done).length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border-border bg-card text-foreground p-0">
        <DialogHeader className="px-6 pt-6 pb-2 shrink-0">
          <DialogTitle className="text-lg font-semibold flex items-center gap-2">
            {task ? 'Edit Task' : 'Create New Task'}
            {isPinned && <Pin size={16} className="text-primary fill-primary" />}
          </DialogTitle>
          {task && (
            <p className="text-xs text-muted-foreground font-medium">
              Created {new Date(task.created_at).toLocaleDateString()}
              {task.completed_at && ` · Completed ${new Date(task.completed_at).toLocaleDateString()}`}
            </p>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <Tabs defaultValue="details" className="flex flex-col flex-1 overflow-hidden px-6">
            <TabsList className="w-full shrink-0 bg-secondary/60">
              <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
              <TabsTrigger value="schedule" className="flex-1">Schedule</TabsTrigger>
              <TabsTrigger value="more" className="flex-1">More</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
              <TabsContent value="details" className="mt-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="task-title">Task Title <span className="text-destructive">*</span></Label>
                  <Input
                    id="task-title"
                    required
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Write weekly update"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="task-description">Description</Label>
                  <Textarea
                    id="task-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add more details about this task..."
                    rows={3}
                    className={cn(inputClass, 'resize-none')}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="task-category">Category</Label>
                    <Input
                      id="task-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Work, Personal"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Project</Label>
                    <Select
                      value={selectedProjectId || 'none'}
                      onValueChange={(v) => setSelectedProjectId(v === 'none' ? '' : v)}
                    >
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="No project" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="none">No project</SelectItem>
                        {projects.map((p: any) => (
                          <SelectItem key={p.id} value={p.id.toString()}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <Checkbox
                    id="task-pinned"
                    checked={isPinned}
                    onCheckedChange={(checked) => setIsPinned(checked === true)}
                  />
                  <Label htmlFor="task-pinned" className="cursor-pointer flex items-center gap-1.5 font-normal">
                    <Pin size={14} /> Pin this task
                  </Label>
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="mt-0 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="task-start-date">Start Date</Label>
                    <div className="relative">
                      <Input
                        ref={startDateRef}
                        id="task-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className={cn(inputClass, 'pr-10')}
                      />
                      <button
                        type="button"
                        onClick={() => startDateRef.current?.showPicker()}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                      >
                        <CalendarDays size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="task-due-date">Due Date</Label>
                    <div className="relative">
                      <Input
                        ref={dueDateRef}
                        id="task-due-date"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className={cn(inputClass, 'pr-10')}
                      />
                      <button
                        type="button"
                        onClick={() => dueDateRef.current?.showPicker()}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                      >
                        <CalendarDays size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="task-estimated">Estimated (minutes)</Label>
                    <Input
                      id="task-estimated"
                      type="number"
                      min={0}
                      value={estimatedMinutes}
                      onChange={(e) => setEstimatedMinutes(e.target.value)}
                      placeholder="e.g. 60"
                      className={inputClass}
                    />
                  </div>

                  {task && (
                    <div className="space-y-2">
                      <Label htmlFor="task-actual">Actual (minutes)</Label>
                      <Input
                        id="task-actual"
                        type="number"
                        min={0}
                        value={actualMinutes}
                        onChange={(e) => setActualMinutes(e.target.value)}
                        placeholder="e.g. 45"
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="task-recurring"
                      checked={isRecurring}
                      onCheckedChange={(checked) => setIsRecurring(checked === true)}
                    />
                    <Label htmlFor="task-recurring" className="cursor-pointer font-normal">
                      Recurring task
                    </Label>
                  </div>

                  {isRecurring && (
                    <div className="space-y-2">
                      <Label htmlFor="task-recurrence">Recurrence Rule (RRULE)</Label>
                      <Input
                        id="task-recurrence"
                        value={recurrenceRule}
                        onChange={(e) => setRecurrenceRule(e.target.value)}
                        placeholder="e.g. FREQ=WEEKLY;BYDAY=MO"
                        className={inputClass}
                      />
                      <p className="text-xs text-muted-foreground">
                        Standard iCalendar RRULE format
                      </p>
                    </div>
                  )}
                </div>

                {availableParentTasks.length > 0 && (
                  <div className="space-y-2">
                    <Label>Parent Task (subtask of)</Label>
                    <Select
                      value={parentTaskId || 'none'}
                      onValueChange={(v) => setParentTaskId(v === 'none' ? '' : v)}
                    >
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="None — top-level task" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="none">None — top-level task</SelectItem>
                        {availableParentTasks.map((t: Task) => (
                          <SelectItem key={t.id} value={t.id.toString()}>
                            {t.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="more" className="mt-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Checklist</Label>
                    {checklist.length > 0 && (
                      <span className="text-xs text-muted-foreground font-medium">
                        {checklistDone}/{checklist.length} done
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {checklist.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Checkbox
                          checked={item.done}
                          onCheckedChange={(checked) =>
                            updateChecklistItem(index, { done: checked === true })
                          }
                        />
                        <Input
                          value={item.text}
                          onChange={(e) => updateChecklistItem(index, { text: e.target.value })}
                          placeholder="Checklist item..."
                          className={cn(inputClass, 'flex-1', item.done && 'line-through opacity-60')}
                        />
                        <button
                          type="button"
                          onClick={() => removeChecklistItem(index)}
                          className="p-1.5 text-muted-foreground hover:text-destructive rounded-md transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addChecklistItem}
                      className="w-full border-dashed"
                    >
                      <Plus size={14} className="mr-1.5" /> Add item
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="task-notes">Notes</Label>
                  <Textarea
                    id="task-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes..."
                    rows={3}
                    className={cn(inputClass, 'resize-none')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="task-custom-fields">Custom Fields (JSON)</Label>
                  <Textarea
                    id="task-custom-fields"
                    value={customFieldsJson}
                    onChange={(e) => {
                      setCustomFieldsJson(e.target.value);
                      setCustomFieldsError('');
                    }}
                    placeholder='{"field": "value"}'
                    rows={4}
                    className={cn(inputClass, 'resize-none font-mono text-xs')}
                  />
                  {customFieldsError && (
                    <p className="text-xs text-destructive">{customFieldsError}</p>
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="px-6 py-4 border-t border-border/40 shrink-0 flex items-center justify-between sm:justify-between gap-2">
            <div>
              {task && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleDelete}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive h-9 w-9"
                >
                  <Trash2 size={16} />
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={onClose} className="text-muted-foreground">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !title.trim()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isPending ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
