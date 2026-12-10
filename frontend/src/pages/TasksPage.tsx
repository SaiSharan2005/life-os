import React, { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { TaskRow } from '../components/tasks/TaskRow';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { Plus, ListFilter, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Task } from '../types/task';
import { cn } from '../lib/utils';

export const TasksPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [sortByDueDate, setSortByDueDate] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  const [page, setPage] = useState(0);
  const { data: response, isLoading, error } = useTasks(undefined, filter !== 'all' ? filter : undefined, page);
  const totalPages = response?.pagination?.total_pages ?? 1;
  const totalTasks = response?.pagination?.total ?? 0;

  const tasks = React.useMemo(() => {
    const list = response?.data || [];
    if (!sortByDueDate) return list;
    return [...list].sort((a, b) => {
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
  }, [response?.data, sortByDueDate]);

  const handleOpenModal = (task?: Task) => {
    setSelectedTask(task || null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-[1000px] mx-auto w-full min-h-screen">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <CheckCircle2 size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Tasks
            </h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Your action items and to-dos.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95"
        >
          <Plus size={18} strokeWidth={3} />
          New Task
        </button>
      </div>

      {/* Controls row */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
        {/* Segmented Control */}
        <div className="flex items-center p-1 bg-secondary/60 rounded-xl border border-border/50 backdrop-blur-sm">
          <button 
            onClick={() => { setFilter('all'); setPage(0); }}
            className={cn(
              "px-5 py-2 text-sm rounded-lg transition-all duration-300 font-semibold flex items-center gap-2",
              filter === 'all' 
                ? "bg-background text-foreground shadow-sm shadow-black/5" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ListFilter size={16} className={filter === 'all' ? 'text-primary' : ''} />
            All Tasks
          </button>
          <button 
            onClick={() => { setFilter('todo'); setPage(0); }}
            className={cn(
              "px-5 py-2 text-sm rounded-lg transition-all duration-300 font-semibold flex items-center gap-2",
              filter === 'todo' 
                ? "bg-background text-foreground shadow-sm shadow-black/5" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Circle size={16} className={filter === 'todo' ? 'text-blue-500' : ''} />
            Pending
          </button>
          <button 
            onClick={() => { setFilter('done'); setPage(0); }}
            className={cn(
              "px-5 py-2 text-sm rounded-lg transition-all duration-300 font-semibold flex items-center gap-2",
              filter === 'done' 
                ? "bg-background text-foreground shadow-sm shadow-black/5" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <CheckCircle2 size={16} className={filter === 'done' ? 'text-emerald-500' : ''} />
            Completed
          </button>
        </div>

        <button
          onClick={() => setSortByDueDate((prev) => !prev)}
          className={cn(
            'flex items-center gap-2 text-sm px-4 py-2 rounded-xl transition-colors font-medium border',
            sortByDueDate
              ? 'text-primary bg-primary/10 border-primary/20'
              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80 border-transparent hover:border-border/50'
          )}
        >
          <Clock size={16} /> {sortByDueDate ? 'Sorted by Due Date' : 'Sort by Due Date'}
        </button>
      </div>

      {/* Main List Container */}
      <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-2xl shadow-xl shadow-black/5 overflow-hidden animate-[fadeInUp_0.6s_ease-out_0.2s_both]">
        {isLoading ? (
          <div className="divide-y divide-border/30">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="p-5 flex gap-4 animate-pulse">
                <div className="w-6 h-6 rounded-md border-2 border-border/50 bg-secondary/50 shrink-0"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-secondary/50 rounded w-2/3"></div>
                  <div className="h-3 bg-secondary/40 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4 text-destructive shadow-inner">
              <CheckCircle2 size={32} />
            </div>
            <p className="text-lg font-semibold text-destructive">Failed to load tasks</p>
            <p className="text-sm text-destructive/70 mt-1">Please ensure the backend is running.</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-secondary/40 rounded-full flex items-center justify-center mb-6 text-muted-foreground shadow-inner border border-border/50">
              {filter === 'done' ? <CheckCircle2 size={36} className="text-emerald-500/50" /> : <Circle size={36} />}
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-3">No tasks found</h3>
            <p className="text-muted-foreground font-medium mb-6">
              {filter === 'todo' ? "You're all caught up on pending tasks!" : 
               filter === 'done' ? "You haven't completed any tasks yet." : 
               "Your task list is empty. Time to plan something!"}
            </p>
            {filter !== 'done' && (
              <button 
                onClick={() => handleOpenModal()}
                className="bg-primary/10 hover:bg-primary/20 text-primary px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-colors border border-primary/20"
              >
                <Plus size={18} strokeWidth={3} />
                Create a Task
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            {tasks.map((task: any, index: number) => (
              <div key={task.id} style={{ animation: `fadeInUp 0.4s ease-out ${0.1 * index}s both` }}>
                <TaskRow task={task} onClick={handleOpenModal} />
              </div>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>{totalTasks} tasks · page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 rounded-lg border border-border/50 font-semibold hover:bg-secondary disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-4 py-2 rounded-lg border border-border/50 font-semibold hover:bg-secondary disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <TaskFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        task={selectedTask}
      />
    </div>
  );
};
