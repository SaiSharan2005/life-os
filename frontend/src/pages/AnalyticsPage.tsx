import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Zap, Trophy, Target, BarChart2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const AnalyticsPage: React.FC = () => {
  const { data: response, isLoading, error } = useAnalytics();
  
  const data = response?.data;

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8 h-full">
        <div className="h-24 bg-secondary/40 rounded-2xl animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-36 bg-secondary/40 rounded-2xl animate-pulse"></div>)}
        </div>
        <div className="h-96 bg-secondary/40 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-7xl mx-auto flex items-center justify-center h-full">
        <div className="bg-destructive/5 border border-destructive/20 text-destructive p-8 rounded-2xl backdrop-blur-md font-medium text-center shadow-lg">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity size={32} />
          </div>
          Failed to load analytics data.
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8 h-full overflow-y-auto custom-scrollbar relative">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Header */}
      <div className="flex justify-between items-end shrink-0 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <BarChart2 size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Analytics
            </h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Measure your productivity and build consistent habits.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-2xl p-6 shadow-lg shadow-black/5 relative overflow-hidden group animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity size={64} className="text-blue-500" />
          </div>
          <div className="flex items-center gap-3 text-muted-foreground mb-6">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500 border border-blue-500/20 shadow-inner">
              <Activity size={18} />
            </div>
            <h3 className="font-bold text-[13px] uppercase tracking-widest text-foreground/80">Productivity</h3>
          </div>
          <div className="flex items-end gap-3 relative z-10">
            <span className="text-5xl font-extrabold tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/80">{data.productivity_score}</span>
            <span className="text-sm text-muted-foreground font-bold mb-1.5">/ 100</span>
          </div>
        </div>
        
        <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-2xl p-6 shadow-lg shadow-black/5 relative overflow-hidden group animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Zap size={64} className="text-amber-500" />
          </div>
          <div className="flex items-center gap-3 text-muted-foreground mb-6">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20 shadow-inner">
              <Zap size={18} />
            </div>
            <h3 className="font-bold text-[13px] uppercase tracking-widest text-foreground/80">Current Streak</h3>
          </div>
          <div className="flex items-end gap-2 relative z-10">
            <span className="text-5xl font-extrabold tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-amber-500 to-amber-600 drop-shadow-sm">{data.current_streak}</span>
            <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1.5">days</span>
          </div>
        </div>

        <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-2xl p-6 shadow-lg shadow-black/5 relative overflow-hidden group animate-[fadeInUp_0.6s_ease-out_0.2s_both]">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Trophy size={64} className="text-yellow-500" />
          </div>
          <div className="flex items-center gap-3 text-muted-foreground mb-6">
            <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500 border border-yellow-500/20 shadow-inner">
              <Trophy size={18} />
            </div>
            <h3 className="font-bold text-[13px] uppercase tracking-widest text-foreground/80">Longest Streak</h3>
          </div>
          <div className="flex items-end gap-2 relative z-10">
            <span className="text-5xl font-extrabold tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/80">{data.longest_streak}</span>
            <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1.5">days</span>
          </div>
        </div>

        <div className="bg-card/40 backdrop-blur-md border border-border/40 rounded-2xl p-6 shadow-lg shadow-black/5 relative overflow-hidden group animate-[fadeInUp_0.6s_ease-out_0.25s_both]">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target size={64} className="text-emerald-500" />
          </div>
          <div className="flex items-center gap-3 text-muted-foreground mb-6">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 border border-emerald-500/20 shadow-inner">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
            <h3 className="font-bold text-[13px] uppercase tracking-widest text-foreground/80">Total Completed</h3>
          </div>
          <div className="flex items-end gap-2 relative z-10">
            <span className="text-5xl font-extrabold tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-emerald-400 to-emerald-600 drop-shadow-sm">{data.total_completed}</span>
            <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1.5">tasks</span>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-[fadeInUp_0.6s_ease-out_0.3s_both]">
        
        {/* Trend Chart */}
        <div className="lg:col-span-2 bg-card/30 backdrop-blur-md border border-border/30 rounded-3xl p-8 shadow-xl shadow-black/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold tracking-tight text-foreground">30-Day Completion Trend</h2>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary))]"></span>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed Tasks</span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.completion_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.4} />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(str) => format(parseISO(str), 'MMM d')}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 500 }}
                  dy={15}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 500 }}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(var(--card-rgb), 0.8)', 
                    backdropFilter: 'blur(12px)',
                    borderColor: 'hsl(var(--border))', 
                    borderRadius: '1rem', 
                    color: 'hsl(var(--foreground))',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    fontWeight: 600,
                    padding: '12px 16px'
                  }}
                  itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
                  labelFormatter={(str) => format(parseISO(str as string), 'MMMM d, yyyy')}
                  cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.5 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  activeDot={{ r: 6, fill: 'hsl(var(--background))', stroke: 'hsl(var(--primary))', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Placeholder for future breakdown chart */}
        <div className="bg-card/20 backdrop-blur-md border border-border/30 rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
          <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mb-6 shadow-inner border border-border/50 text-muted-foreground group-hover:text-primary group-hover:scale-110 transition-all duration-500">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-3 tracking-tight">Category Breakdown</h3>
          <p className="text-muted-foreground font-medium max-w-[200px] leading-relaxed">
            Connect tasks to categories to see where your time goes. Coming soon.
          </p>
        </div>

      </div>
    </div>
  );
};
