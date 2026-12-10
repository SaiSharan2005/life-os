import React, { useState } from 'react';
import { startOfWeek, endOfWeek, format, addDays, isSameDay } from 'date-fns';
import { useCalendarEvents } from '../hooks/useCalendar';
import { useTasks } from '../hooks/useTasks';
import { useGoals } from '../hooks/useGoals';
import { CalendarEvent } from '../types/calendar';
import { Task } from '../types/task';
import { Goal } from '../types/goal';
import { ChevronLeft, ChevronRight, Plus, CheckSquare, Trophy, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';

// Task status colors
const taskStatusColors: Record<string, string> = {
  todo:        'bg-slate-500/20 text-slate-400 border-slate-500/30',
  in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  done:        'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
  cancelled:   'bg-slate-500/10 text-slate-500 border-slate-500/20',
};

// Task status labels
const taskStatusLabels: Record<string, string> = {
  todo:        'To Do',
  in_progress: 'In Progress',
  done:        'Done',
  cancelled:   'Cancelled',
};

// Goal status colors
const goalStatusColors: Record<string, string> = {
  active:    'bg-purple-500/20 text-purple-400 border-purple-500/30',
  completed: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
  archived:  'bg-slate-500/20 text-slate-400 border-slate-500/30',
  paused:    'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

// Hex to rgba helper for events
const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
  const endDate = endOfWeek(currentDate, { weekStartsOn: 1 });
  
  const { data: eventsResponse } = useCalendarEvents(
    startDate.toISOString(),
    endDate.toISOString()
  );
  const { data: tasksResponse } = useTasks();
  const { data: goalsResponse } = useGoals();
  
  const events: CalendarEvent[] = eventsResponse?.data || [];
  const allTasks: Task[] = tasksResponse?.data || [];
  const allGoals: Goal[] = goalsResponse?.data || [];

  // Show ALL tasks that have a due_date (all statuses)
  const tasksWithDueDate = allTasks.filter(t => t.due_date);
  // Show all goals that have a deadline
  const goalsWithDeadline = allGoals.filter(g => g.deadline);
  
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
  const hours = Array.from({ length: 24 }).map((_, i) => i);

  const getEventsForDayAndHour = (day: Date, hour: number) => {
    return events.filter((e: CalendarEvent) => {
      const eventStart = new Date(e.start_time);
      return isSameDay(eventStart, day) && eventStart.getHours() === hour;
    });
  };

  const getTasksForDay = (day: Date) =>
    tasksWithDueDate.filter(t => isSameDay(new Date(t.due_date!), day));

  const getGoalsForDay = (day: Date) =>
    goalsWithDeadline.filter(g => isSameDay(new Date(g.deadline!), day));

  const handlePrevWeek = () => setCurrentDate(addDays(currentDate, -7));
  const handleNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  const handleToday = () => setCurrentDate(new Date());

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
      
      {/* Header */}
      <div className="h-24 border-b border-border/40 flex items-center justify-between px-8 shrink-0 bg-card/40 backdrop-blur-xl shadow-sm z-20">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <CalendarIcon size={24} />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Calendar
            </h1>
          </div>
          
          <div className="flex items-center gap-1 bg-secondary/60 rounded-xl p-1 border border-border/50 backdrop-blur-sm shadow-inner">
            <button 
              onClick={handlePrevWeek} 
              className="p-2 hover:bg-background rounded-lg text-muted-foreground hover:text-foreground transition-all hover:shadow-sm"
              title="Previous Week"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={handleToday} 
              className="px-4 py-2 hover:bg-background rounded-lg text-sm font-bold transition-all hover:shadow-sm"
            >
              Today
            </button>
            <button 
              onClick={handleNextWeek} 
              className="p-2 hover:bg-background rounded-lg text-muted-foreground hover:text-foreground transition-all hover:shadow-sm"
              title="Next Week"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <span className="text-xl font-bold text-foreground/80">{format(currentDate, 'MMMM yyyy')}</span>
        </div>

        <div className="flex items-center gap-6">
          {/* Legend */}
          <div className="hidden xl:flex items-center gap-4 text-xs font-medium text-muted-foreground bg-secondary/30 px-4 py-2 rounded-xl border border-border/30">
            <span className="font-bold text-foreground">Tasks:</span>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-slate-500/20 border border-slate-500/30"></div>
              <span>To Do</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-blue-500/20 border border-blue-500/30"></div>
              <span>Active</span>
            </div>
            <div className="w-px h-4 bg-border/50 mx-1"></div>
            <span className="font-bold text-foreground">Goals:</span>
            <div className="flex items-center gap-1.5">
              <Trophy size={12} className="text-purple-400" />
              <span>Deadline</span>
            </div>
          </div>
          
          <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95 flex items-center gap-2">
            <Plus size={18} strokeWidth={3} /> New Event
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto flex bg-background/50 relative z-10 custom-scrollbar">
        {/* Time Sidebar */}
        <div className="w-16 shrink-0 border-r border-border/40 bg-card/20 backdrop-blur-md">
          {/* Spacer matching day header area */}
          <div className="border-b border-border/40 bg-card/40 backdrop-blur-md sticky top-0 z-20">
            <div className="h-16"></div>
            <div className="h-10 border-t border-border/30"></div>
            <div className="h-10 border-t border-border/30"></div>
          </div>
          {hours.map(hour => (
            <div key={hour} className="h-20 relative border-b border-transparent">
              <span className="absolute -top-3 right-3 text-[11px] font-semibold text-muted-foreground bg-background/80 px-1.5 py-0.5 rounded backdrop-blur-sm">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </span>
            </div>
          ))}
        </div>

        {/* Days Columns */}
        <div className="flex-1 flex min-w-[900px]">
          {weekDays.map((day, index) => {
            const isToday = isSameDay(day, new Date());
            const dayTasks = getTasksForDay(day);
            const dayGoals = getGoalsForDay(day);

            return (
              <div 
                key={day.toISOString()} 
                className={cn(
                  "flex-1 border-r border-border/30 flex flex-col relative",
                  isToday ? "bg-primary/[0.02]" : "hover:bg-secondary/10 transition-colors"
                )}
                style={{ animation: `fadeInUp 0.6s ease-out ${0.05 * index}s both` }}
              >
                {isToday && <div className="absolute inset-0 border-x border-primary/20 pointer-events-none" />}
                
                {/* Day Header */}
                <div className={cn(
                  "border-b border-border/40 shrink-0 sticky top-0 z-20 backdrop-blur-md",
                  isToday ? "bg-primary/5" : "bg-card/40"
                )}>
                  {/* Day name & number */}
                  <div className="h-16 flex flex-col items-center justify-center gap-1 relative overflow-hidden">
                    {isToday && <div className="absolute top-0 w-full h-1 bg-primary" />}
                    <span className={cn(
                      "text-xs uppercase font-bold tracking-wider",
                      isToday ? "text-primary" : "text-muted-foreground"
                    )}>
                      {format(day, 'EEE')}
                    </span>
                    <span className={cn(
                      "text-xl font-bold w-9 h-9 flex items-center justify-center rounded-full transition-all",
                      isToday ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "text-foreground"
                    )}>
                      {format(day, 'd')}
                    </span>
                  </div>

                  {/* Tasks strip */}
                  <div className="min-h-[40px] border-t border-border/30 px-1.5 py-1 flex flex-wrap gap-1.5 items-start">
                    {dayTasks.map(task => (
                      <div
                        key={task.id}
                        title={`[${taskStatusLabels[task.status] || task.status}] ${task.title}`}
                        className={cn(
                          "flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all hover:scale-[1.02] border shadow-sm",
                          taskStatusColors[task.status] || taskStatusColors.todo,
                          task.status === 'done' ? 'opacity-50' : 'hover:shadow-md'
                        )}
                      >
                        <CheckSquare size={12} className={task.status === 'done' ? 'opacity-50' : ''} />
                        <span className="truncate max-w-[90px]">{task.title}</span>
                      </div>
                    ))}
                    {dayTasks.length === 0 && <div className="h-6" />}
                  </div>

                  {/* Goals strip */}
                  <div className="min-h-[40px] border-t border-border/30 px-1.5 py-1 flex flex-wrap gap-1.5 items-start">
                    {dayGoals.map(goal => (
                      <div
                        key={goal.id}
                        title={`[Goal: ${goal.status}] ${goal.title}`}
                        className={cn(
                          "flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all hover:scale-[1.02] border shadow-sm",
                          goalStatusColors[goal.status] || goalStatusColors.active,
                          "hover:shadow-md"
                        )}
                      >
                        <Trophy size={12} />
                        <span className="truncate max-w-[90px]">{goal.title}</span>
                      </div>
                    ))}
                    {dayGoals.length === 0 && <div className="h-6" />}
                  </div>
                </div>
                
                {/* Timed Calendar Events */}
                <div className="flex-1 relative">
                  {hours.map(hour => (
                    <div key={hour} className="h-20 border-b border-border/30 group/hour hover:bg-secondary/30 transition-colors relative">
                      {getEventsForDayAndHour(day, hour).map((event: CalendarEvent) => {
                        const color = event.color || '#3b82f6';
                        return (
                          <div 
                            key={event.id}
                            className="absolute left-1.5 right-1.5 rounded-lg p-2 text-xs shadow-sm overflow-hidden z-10 hover:z-30 cursor-pointer transition-all duration-300 hover:scale-[1.02] border group/event"
                            style={{ 
                              top: '4px', 
                              minHeight: '72px', 
                              backgroundColor: hexToRgba(color, 0.15),
                              borderColor: hexToRgba(color, 0.3),
                              borderLeftWidth: '4px',
                              borderLeftColor: color,
                            }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover/event:opacity-100 transition-opacity pointer-events-none" />
                            <div className="font-bold truncate text-foreground mb-0.5">{event.title}</div>
                            <div className="font-medium" style={{ color: color }}>{format(new Date(event.start_time), 'h:mm a')}</div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};


