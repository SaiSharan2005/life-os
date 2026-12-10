import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { TaskRow } from '../components/tasks/TaskRow';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { ProjectCard } from '../components/projects/ProjectCard';
import { FocusTimerWidget } from '../components/focus/FocusTimerWidget';
import { format } from 'date-fns';
import { Target, Zap, CheckCircle2, Clock, Plus, ArrowRight, AlertTriangle, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { cn } from '../lib/utils';

const StatCard: React.FC<{
  icon: React.ElementType;
  value: string;
  label: string;
  iconClass: string;
  bgClass: string;
  trend?: string;
  delay?: number;
}> = ({ icon: Icon, value, label, iconClass, bgClass, trend, delay = 0 }) => (
  <Card 
    className={cn(
      "border-border/30 bg-card/40 backdrop-blur-md hover:bg-card/60 transition-all duration-300 group overflow-hidden relative shadow-lg hover:shadow-xl",
    )}
    style={{ animation: `fadeInUp 0.6s ease-out ${delay}s both` }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner shrink-0 group-hover:scale-110 transition-transform duration-300', bgClass)}>
          <Icon size={24} className={iconClass} />
        </div>
        {trend && (
          <Badge variant="secondary" className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
            {trend}
          </Badge>
        )}
      </div>
      <div className="mt-5">
        <p className="text-4xl font-extrabold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
          {value}
        </p>
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mt-1.5">{label}</p>
      </div>
    </CardContent>
  </Card>
);

export const DashboardPage: React.FC = () => {
  const { data: response, isLoading, error } = useDashboard();
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);
  const navigate = useNavigate();
  
  const data = response?.data;
  const today = new Date();

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-pulse">
        <div className="h-12 w-64 bg-secondary/50 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-secondary/30 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-[400px] bg-secondary/30 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <div className="h-[200px] bg-secondary/30 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-7xl mx-auto w-full">
        <Card className="border-destructive/30 bg-destructive/5 backdrop-blur-md">
          <CardContent className="p-8 flex items-center gap-4 text-destructive justify-center">
            <AlertTriangle size={24} className="animate-pulse" />
            <span className="text-lg font-medium">Failed to load dashboard. Please ensure the backend is running.</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8 min-h-screen">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <p className="text-sm text-primary font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
            <Activity size={16} className="animate-pulse" />
            {format(today, 'EEEE, MMMM d')}
          </p>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-primary/80">
            Good {today.getHours() < 12 ? 'Morning' : today.getHours() < 18 ? 'Afternoon' : 'Evening'} 👋
          </h1>
        </div>
        <Button
          onClick={() => setIsQuickCaptureOpen(true)}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/25 gap-2 rounded-xl transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={18} strokeWidth={3} />
          <span className="font-semibold">Quick Capture</span>
          <kbd className="hidden sm:inline-block text-[10px] bg-primary-foreground/20 rounded px-1.5 py-0.5 font-mono ml-2">⌘N</kbd>
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={CheckCircle2}
          value={String(data.weekly_summary.tasks_completed)}
          label="Tasks Done This Week"
          iconClass="text-emerald-400"
          bgClass="bg-emerald-500/10 border border-emerald-500/20"
          delay={0.1}
        />
        <StatCard
          icon={Clock}
          value={`${data.weekly_summary.hours_focused}h`}
          label="Hours Focused"
          iconClass="text-blue-400"
          bgClass="bg-blue-500/10 border border-blue-500/20"
          delay={0.2}
        />
        <StatCard
          icon={Target}
          value={data.weekly_summary.goal_progress != null ? `${data.weekly_summary.goal_progress}%` : '—'}
          label="Goal Progress"
          iconClass="text-amber-400"
          bgClass="bg-amber-500/10 border border-amber-500/20"
          delay={0.3}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Focus */}
          <Card className="border-border/30 bg-card/40 backdrop-blur-md shadow-xl rounded-2xl overflow-hidden" style={{ animation: `fadeInUp 0.6s ease-out 0.4s both` }}>
            <CardHeader className="flex flex-row items-center justify-between py-5 px-6 border-b border-border/40 bg-card/50">
              <CardTitle className="text-lg font-bold flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Zap size={20} className="text-primary" />
                </div>
                Today's Focus
              </CardTitle>
              <Button onClick={() => navigate('/calendar')} variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10 text-sm h-9 gap-2 rounded-lg font-medium">
                View Calendar <ArrowRight size={15} />
              </Button>
            </CardHeader>
            <CardContent className="p-0 max-h-[500px] overflow-y-auto custom-scrollbar">
              {data.today_tasks.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-secondary/30 flex items-center justify-center mb-4 border border-border/50">
                    <Zap size={24} className="text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium text-foreground">No tasks scheduled</p>
                  <p className="text-sm text-muted-foreground mt-1">Take a break or add something new!</p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-border/20 p-2">
                  {data.today_tasks.map((task: any) => (
                    <div key={task.id} className="p-2 hover:bg-secondary/20 rounded-xl transition-colors">
                      <TaskRow task={task} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Projects */}
          <div style={{ animation: `fadeInUp 0.6s ease-out 0.5s both` }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold flex items-center gap-2">
                Active Projects
              </h2>
              <Button onClick={() => navigate('/projects')} variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10 text-sm h-9 gap-2 rounded-lg font-medium">
                View All <ArrowRight size={15} />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.active_projects.length === 0 ? (
                <div className="col-span-full p-12 text-center border border-dashed border-border/60 rounded-2xl text-muted-foreground bg-card/20 backdrop-blur-sm">
                  <p className="font-medium">No active projects</p>
                  <Button variant="link" onClick={() => navigate('/projects')} className="mt-2 text-primary">Start one now</Button>
                </div>
              ) : (
                data.active_projects.map((project: any) => (
                  <div key={project.id} className="transition-transform hover:-translate-y-1 duration-300">
                     <ProjectCard project={project} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          {/* Focus Timer */}
          <div style={{ animation: `fadeInUp 0.6s ease-out 0.4s both` }} className="relative z-10">
             <FocusTimerWidget pendingTasks={data.pending_tasks || []} />
          </div>

          {/* Deadline Warnings */}
          <Card className={cn(
            'overflow-hidden border backdrop-blur-md rounded-2xl shadow-lg',
            data.deadline_warnings.length > 0 ? 'border-destructive/30 bg-destructive/5' : 'border-border/30 bg-card/40'
          )} style={{ animation: `fadeInUp 0.6s ease-out 0.5s both` }}>
            <CardHeader className="flex flex-row items-center justify-between py-4 px-6 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className={cn('p-1.5 rounded-lg', data.deadline_warnings.length > 0 ? 'bg-destructive/10' : 'bg-secondary')}>
                  <AlertTriangle size={16} className={data.deadline_warnings.length > 0 ? 'text-destructive' : 'text-muted-foreground'} />
                </div>
                <CardTitle className={cn('text-base font-bold', data.deadline_warnings.length > 0 ? 'text-destructive' : 'text-foreground')}>
                  Approaching Deadlines
                </CardTitle>
              </div>
              {data.deadline_warnings.length > 0 && (
                <Badge variant="destructive" className="ml-auto text-xs px-2 py-0.5 rounded-full animate-pulse shadow-sm shadow-destructive/20">{data.deadline_warnings.length}</Badge>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {data.deadline_warnings.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3 text-emerald-500">
                    <CheckCircle2 size={20} />
                  </div>
                  All caught up!
                </div>
              ) : (
                <div className="flex flex-col p-2">
                  {data.deadline_warnings.map((task: any) => (
                    <div key={task.id} className="p-1 hover:bg-secondary/20 rounded-lg transition-colors">
                      <TaskRow task={task} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-border/30 bg-card/40 backdrop-blur-md shadow-lg rounded-2xl overflow-hidden" style={{ animation: `fadeInUp 0.6s ease-out 0.6s both` }}>
            <CardHeader className="py-4 px-6 border-b border-border/40">
              <CardTitle className="text-base font-bold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {data.recent_activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No recent activity.</p>
              ) : (
                <div className="relative border-l-2 border-primary/20 ml-3 space-y-6">
                  {data.recent_activity.map((activity: any, index: number) => (
                    <div key={activity.id} className="relative pl-6" style={{ animation: `fadeInUp 0.4s ease-out ${0.6 + index * 0.1}s both` }}>
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1.5 ring-4 ring-background shadow-sm shadow-primary/50" />
                      <p className="text-sm text-foreground/90 leading-snug">
                        You <span className="font-semibold text-primary">{activity.action}</span> a {activity.entity_type}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium mt-1">
                        {format(new Date(activity.created_at), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <TaskFormModal 
        isOpen={isQuickCaptureOpen} 
        onClose={() => setIsQuickCaptureOpen(false)} 
      />
    </div>
  );
};
