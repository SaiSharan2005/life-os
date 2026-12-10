import React, { useState } from 'react';
import { FocusSession } from '../../types/focus';
import { Task } from '../../types/task';
import { completeFocusSession } from '../../api/focus';
import { useFocusStore } from '../../store/useFocusStore';
import { Check, Clock, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { cn } from '../../lib/utils';

interface FocusCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: FocusSession;
  elapsedMinutes: number;
  preSelectedTasks: Task[];
}

export const FocusCheckoutModal: React.FC<FocusCheckoutModalProps> = ({ 
  isOpen, onClose, session, elapsedMinutes, preSelectedTasks
}) => {
  const { clearSession } = useFocusStore();
  const [notes, setNotes] = useState('');
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>(
    preSelectedTasks.map(t => t.id)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleTask = (taskId: number) => {
    setCompletedTaskIds(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await completeFocusSession(session.id, {
        status: 'completed',
        notes,
        completed_task_ids: completedTaskIds
      });
      clearSession();
      onClose();
    } catch (err) {
      console.error('Failed to complete focus session:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg border-border bg-card text-foreground overflow-hidden p-0">
        {/* Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-blue-500/10 to-transparent px-6 pt-6 pb-5">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_hsl(var(--primary)/0.15)_0%,_transparent_70%)]" />
          <DialogHeader className="relative">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={16} className="text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">Session Complete</span>
            </div>
            <DialogTitle className="text-2xl font-bold text-foreground">Great work! 🎉</DialogTitle>
          </DialogHeader>
          {/* Time Stat */}
          <div className="flex items-center gap-3 mt-4 bg-background/30 backdrop-blur-sm rounded-xl px-4 py-3 border border-border/50 w-fit">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
              <Clock size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground leading-none">{elapsedMinutes}<span className="text-base font-normal text-muted-foreground ml-1">min</span></p>
              <p className="text-xs text-muted-foreground mt-0.5">focused time</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 space-y-5 max-h-[50vh] overflow-y-auto">
          {/* Task List */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Mark Completed Tasks</h3>
            {preSelectedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">No tasks were associated with this session.</p>
            ) : (
              <div className="space-y-2">
                {preSelectedTasks.map(task => {
                  const isChecked = completedTaskIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-150',
                        isChecked
                          ? 'bg-primary/5 border-primary/25'
                          : 'bg-background/30 border-border/60 hover:border-border hover:bg-secondary/40'
                      )}
                    >
                      <Checkbox
                        id={`task-${task.id}`}
                        checked={isChecked}
                        onCheckedChange={() => toggleTask(task.id)}
                        className="shrink-0"
                      />
                      <Label
                        htmlFor={`task-${task.id}`}
                        className={cn(
                          'text-sm cursor-pointer flex-1',
                          isChecked ? 'line-through text-muted-foreground' : 'text-foreground'
                        )}
                      >
                        {task.title}
                      </Label>
                      {isChecked && <Check size={14} className="text-primary shrink-0" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Session Notes <span className="font-normal normal-case">(optional)</span>
            </Label>
            <Textarea
              placeholder="What did you accomplish? Any blockers or insights?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[90px] bg-background/30 border-border/60 focus-visible:ring-primary/50 resize-none"
            />
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border bg-secondary/20 gap-2">
          <Button variant="ghost" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2"
          >
            {isSubmitting ? 'Saving...' : 'Save & Close Session'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
