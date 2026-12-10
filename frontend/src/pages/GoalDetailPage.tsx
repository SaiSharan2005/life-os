import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGoal, useUpdateGoal, useDeleteGoal } from '../hooks/useGoals';
import { ArrowLeft, Edit3, Trash2, Target, Save, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export const GoalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const goalId = parseInt(id || '0');
  const { data: response, isLoading, error } = useGoal(goalId);
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editProgress, setEditProgress] = useState(0);

  const goal = response?.data;

  const handleStartEdit = () => {
    if (!goal) return;
    setEditTitle(goal.title);
    setEditDescription(goal.description || '');
    setEditProgress(goal.progress);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!goal) return;
    updateGoal.mutate({
      id: goal.id,
      data: { title: editTitle, description: editDescription, progress: editProgress }
    }, {
      onSuccess: () => setIsEditing(false)
    });
  };

  const handleDelete = () => {
    if (!goal) return;
    if (window.confirm('Delete this goal? This cannot be undone.')) {
      deleteGoal.mutate(goal.id, {
        onSuccess: () => navigate('/goals')
      });
    }
  };

  if (isLoading) return (
    <div className="p-8 space-y-4 animate-pulse max-w-4xl mx-auto">
      <div className="h-8 w-48 bg-secondary/60 rounded-xl" />
      <div className="h-40 bg-secondary/40 rounded-3xl" />
      <div className="h-32 bg-secondary/40 rounded-3xl" />
    </div>
  );

  if (error || !goal) return (
    <div className="p-8 text-destructive border border-destructive/20 rounded-2xl bg-destructive/5 m-8 backdrop-blur-md font-medium">
      Failed to load goal.
    </div>
  );

  const priorityColors: Record<string, string> = {
    low: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    high: 'text-red-400 bg-red-400/10 border-red-400/20',
  };

  const statusColors: Record<string, string> = {
    active: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    completed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    archived: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    paused: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6 h-full overflow-y-auto custom-scrollbar">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Back button */}
      <button
        onClick={() => navigate('/goals')}
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group animate-[fadeInUp_0.4s_ease-out_both]"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Goals
      </button>

      {/* Header Card */}
      <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-xl shadow-black/5 animate-[fadeInUp_0.6s_ease-out_0.05s_both]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-5 flex-1">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-inner">
              <Target size={30} />
            </div>
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full text-2xl font-extrabold bg-background/80 border border-border/50 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground backdrop-blur-sm"
                  autoFocus
                />
              ) : (
                <h1 className="text-2xl font-extrabold text-foreground tracking-tight">{goal.title}</h1>
              )}
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs capitalize px-2.5 py-1 rounded-lg bg-secondary/60 text-muted-foreground border border-border/50 font-semibold tracking-wide">
                  {goal.type}
                </span>
                <span className={cn("text-xs capitalize px-2.5 py-1 rounded-lg border font-semibold tracking-wide", priorityColors[goal.priority] || 'text-muted-foreground bg-secondary border-border')}>
                  {goal.priority} priority
                </span>
                <span className={cn("text-xs capitalize px-2.5 py-1 rounded-lg border font-semibold tracking-wide", statusColors[goal.status] || 'text-muted-foreground bg-secondary border-border')}>
                  {goal.status}
                </span>
                {goal.deadline && (
                  <span className="text-xs font-semibold text-muted-foreground px-2.5 py-1 rounded-lg bg-secondary/60 border border-border/50">
                    📅 {format(new Date(goal.deadline), 'MMM d, yyyy')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm rounded-xl hover:bg-secondary text-muted-foreground transition-colors font-semibold border border-border/50"
                >
                  <X size={16} />
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateGoal.isPending}
                  className="px-4 py-2 text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 font-bold flex items-center gap-2"
                >
                  <Save size={16} /> {updateGoal.isPending ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleStartEdit}
                  className="p-2.5 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all border border-transparent hover:border-border/50"
                >
                  <Edit3 size={18} />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2.5 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all border border-transparent hover:border-destructive/20"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-5 pl-[84px]">
          {isEditing ? (
            <textarea
              value={editDescription}
              onChange={e => setEditDescription(e.target.value)}
              placeholder="Add a description..."
              rows={3}
              className="w-full bg-background/80 border border-border/50 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none font-medium backdrop-blur-sm"
            />
          ) : (
            goal.description
              ? <p className="text-muted-foreground text-sm leading-relaxed font-medium">{goal.description}</p>
              : <p className="text-muted-foreground/40 text-sm italic">No description set.</p>
          )}
        </div>
      </div>

      {/* Progress Card */}
      <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-xl shadow-black/5 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
        <h2 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-5">Progress</h2>
        <div className="flex items-center gap-8">
          <span className="text-6xl font-extrabold tabular-nums bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 shrink-0">{isEditing ? editProgress : goal.progress}%</span>
          <div className="flex-1">
            <div className="w-full bg-secondary/60 rounded-full h-4 overflow-hidden mb-4 border border-border/30 shadow-inner">
              <div
                className="h-4 rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-700 ease-out relative overflow-hidden"
                style={{ width: `${isEditing ? editProgress : goal.progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]" />
              </div>
            </div>
            {isEditing && (
              <div className="space-y-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={editProgress}
                  onChange={e => setEditProgress(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                  <span>0%</span>
                  <span className="text-primary text-sm">{editProgress}%</span>
                  <span>100%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartEdit}
            className="mt-5 text-sm text-primary hover:underline font-bold"
          >
            Update progress →
          </button>
        )}
      </div>

      {/* Status Actions */}
      <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-xl shadow-black/5 animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
        <h2 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-5">Status</h2>
        <div className="flex flex-wrap gap-2">
          {['active', 'achieved', 'archived', 'abandoned'].map(s => (
            <button
              key={s}
              onClick={() => updateGoal.mutate({ id: goal.id, data: { status: s } })}
              className={cn(
                "px-5 py-2.5 text-sm rounded-xl capitalize border font-bold transition-all duration-300",
                goal.status === s
                  ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25'
                  : 'bg-secondary/50 text-muted-foreground border-border/50 hover:text-foreground hover:border-foreground/30 hover:bg-secondary'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};


