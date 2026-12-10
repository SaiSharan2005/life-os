import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoals } from '../hooks/useGoals';
import { useProjects } from '../hooks/useProjects';
import { Goal } from '../types/goal';
import { Target, Plus, Search, Filter, ArrowUpDown, Target as TargetIcon } from 'lucide-react';
import { format } from 'date-fns';
import { GoalFormModal } from '../components/goals/GoalFormModal';

const GoalCard: React.FC<{ goal: Goal, index?: number }> = ({ goal, index = 0 }) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => navigate(`/goals/${goal.id}`)}
      className="group relative bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 cursor-pointer overflow-hidden flex flex-col h-full"
      style={{ animation: `fadeInUp 0.6s ease-out ${0.05 * index}s both` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="flex items-start justify-between mb-5 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-primary shadow-inner bg-primary/10 group-hover:scale-110 transition-transform duration-300 border border-primary/20">
            <Target size={24} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">{goal.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 capitalize font-medium tracking-wide">
              {goal.type} <span className="opacity-50 mx-1">•</span> {goal.priority} priority
            </p>
          </div>
        </div>
      </div>
      
      {goal.description && (
        <p className="text-sm text-muted-foreground/90 font-medium line-clamp-2 mb-6 relative z-10 flex-1">
          {goal.description}
        </p>
      )}

      <div className="mt-auto relative z-10 pt-4">
        <div className="flex justify-between items-end mb-2">
          <span className="text-3xl font-extrabold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70 group-hover:from-primary group-hover:to-primary/70 transition-all duration-300">{goal.progress}%</span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1.5">Progress</span>
        </div>
        <div className="w-full bg-secondary/60 rounded-full h-2 overflow-hidden shadow-inner relative">
          <div 
            className="h-full rounded-full transition-all duration-1000 ease-out bg-primary relative" 
            style={{ width: `${goal.progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]" />
          </div>
        </div>
        {goal.deadline && (
          <div className="flex justify-between items-center mt-3">
            <p className="text-xs font-medium text-muted-foreground">
              Target: <span className="text-foreground/80">{format(new Date(goal.deadline), 'MMM d, yyyy')}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const GoalsPage: React.FC = () => {
  const { data: response, isLoading, error } = useGoals();
  const { data: projectsResponse } = useProjects();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProject, setFilterProject] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('deadline');

  const goals = response?.data || [];
  const projects = projectsResponse?.data || [];

  const goalToProjectIds = useMemo(() => {
    const map = new Map<number, Set<number>>();
    projects.forEach((p: any) => {
      p.goals?.forEach((g: any) => {
        if (!map.has(g.id)) map.set(g.id, new Set());
        map.get(g.id)!.add(p.id);
      });
    });
    return map;
  }, [projects]);

  const filteredAndSortedGoals = useMemo(() => {
    let result = [...goals];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((g: any) => 
        g.title.toLowerCase().includes(query) || 
        g.description?.toLowerCase().includes(query)
      );
    }

    if (filterProject !== 'all') {
      const pid = parseInt(filterProject);
      result = result.filter((g: any) => goalToProjectIds.get(g.id)?.has(pid));
    }

    result.sort((a: any, b: any) => {
      switch (sortBy) {
        case 'deadline':
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case 'progress':
          return (b.progress || 0) - (a.progress || 0);
        case 'priority':
          const pOrder = { high: 3, medium: 2, low: 1 };
          return (pOrder[b.priority as keyof typeof pOrder] || 0) - (pOrder[a.priority as keyof typeof pOrder] || 0);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [goals, searchQuery, filterProject, sortBy, goalToProjectIds]);

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8 min-h-screen">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}} />

      <GoalFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-4 gap-4 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <TargetIcon size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Goals
            </h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Track your long-term objectives and milestones.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          <Plus size={18} strokeWidth={3} /> New Goal
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row gap-4 bg-card/40 backdrop-blur-md p-4 rounded-2xl border border-border/30 shadow-lg shadow-black/5 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
        <div className="relative flex-1 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search goals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-secondary/60 border border-border/50 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-muted-foreground/70"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 sm:w-auto w-full">
          <div className="relative flex-1 sm:w-56 group">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-secondary/60 border border-border/50 rounded-xl text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all cursor-pointer"
            >
              <option value="all">All Projects</option>
              {projects.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 sm:w-56 group">
            <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-secondary/60 border border-border/50 rounded-xl text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all cursor-pointer"
            >
              <option value="deadline">Sort by Deadline</option>
              <option value="progress">Sort by Progress</option>
              <option value="priority">Sort by Priority</option>
              <option value="title">Sort by Title</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i, index) => (
            <div key={i} className="h-64 rounded-2xl bg-secondary/40 backdrop-blur-md border border-border/30 animate-pulse" style={{ animation: `fadeInUp 0.6s ease-out ${0.1 * index}s both` }}></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-destructive border border-destructive/20 rounded-2xl bg-destructive/5 backdrop-blur-md shadow-lg animate-[fadeInUp_0.6s_ease-out_both] font-medium flex items-center justify-center">
          Failed to load goals. Ensure the backend is running.
        </div>
      ) : filteredAndSortedGoals.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border/60 rounded-3xl bg-card/20 backdrop-blur-sm shadow-sm animate-[fadeInUp_0.6s_ease-out_both] flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6 shadow-inner text-muted-foreground">
            <Target size={32} />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-3">No Goals Found</h3>
          <p className="text-muted-foreground mb-8 font-medium max-w-sm mx-auto">
            {goals.length === 0 ? "Define clear, measurable objectives to align your daily tasks and projects." : "No goals match your search or filters."}
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95"
          >
            <Plus size={18} strokeWidth={3} />
            Create Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedGoals.map((goal: any, index: number) => (
            <GoalCard key={goal.id} goal={goal} index={index % 12} />
          ))}
        </div>
      )}
    </div>
  );
};
