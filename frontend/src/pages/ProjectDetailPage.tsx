import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProject, useDeleteProject, useUnlinkProjectGoal } from '../hooks/useProjects';
import { useTasks } from '../hooks/useTasks';
import { TaskRow } from '../components/tasks/TaskRow';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { GoalLinkModal } from '../components/goals/GoalLinkModal';
import { ArrowLeft, Edit3, Trash2, Archive, CheckSquare, Target, X, Plus } from 'lucide-react';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const projectId = parseInt(id || '0', 10);
  const { data: response, isLoading, error } = useProject(projectId);
  const { data: tasksResponse } = useTasks(projectId);
  const deleteProject = useDeleteProject();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  
  const { mutate: unlinkGoal } = useUnlinkProjectGoal();

  const project = response?.data;
  const projectTasks = tasksResponse?.data || [];
  const projectGoals = project?.goals || [];

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      deleteProject.mutate(projectId, {
        onSuccess: () => navigate('/projects')
      });
    }
  };

  if (isLoading) return (
    <div className="p-8 space-y-4 animate-pulse max-w-7xl mx-auto">
      <div className="h-8 w-48 bg-secondary/60 rounded-xl" />
      <div className="h-28 bg-secondary/40 rounded-3xl" />
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 h-64 bg-secondary/40 rounded-3xl" />
        <div className="h-64 bg-secondary/40 rounded-3xl" />
      </div>
    </div>
  );

  if (error || !project) return (
    <div className="p-8 text-destructive border border-destructive/20 rounded-2xl bg-destructive/5 m-8 backdrop-blur-md font-medium">
      Failed to load project details.
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full h-full overflow-y-auto custom-scrollbar relative">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      <ProjectFormModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        initialData={project}
      />
      
      <TaskFormModal 
        isOpen={isTaskModalOpen} 
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }} 
        projectId={project.id}
        task={selectedTask}
      />

      <GoalLinkModal 
        isOpen={isGoalModalOpen} 
        onClose={() => setIsGoalModalOpen(false)} 
        projectId={project.id}
      />
      
      {/* Back + Header */}
      <div className="mb-8 animate-[fadeInUp_0.5s_ease-out_both]">
        <button 
          onClick={() => navigate('/projects')}
          className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-semibold transition-colors mb-5 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Projects
        </button>
        
        <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-xl shadow-black/5">
          <div className="flex justify-between items-start gap-4">
            <div className="flex items-center gap-5">
              <div 
                className="w-20 h-20 rounded-2xl shadow-lg flex items-center justify-center text-white text-3xl font-extrabold border border-white/10"
                style={{ backgroundColor: project.color || '#6366f1' }}
              >
                {project.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{project.name}</h1>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="text-xs px-3 py-1 rounded-lg bg-secondary/60 text-muted-foreground border border-border/50 font-bold uppercase tracking-widest">
                    {project.status}
                  </span>
                  <span className="text-xs px-3 py-1 rounded-lg bg-secondary/60 text-muted-foreground border border-border/50 font-bold uppercase tracking-widest">
                    {project.priority} priority
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="p-2.5 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all border border-transparent hover:border-border/50"
              >
                <Edit3 size={18} />
              </button>
              <button className="p-2.5 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all border border-transparent hover:border-border/50">
                <Archive size={18} />
              </button>
              <button 
                onClick={handleDelete}
                className="p-2.5 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all border border-transparent hover:border-destructive/20"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* About */}
          <section className="animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
            <h2 className="text-base font-bold tracking-tight text-foreground mb-3">About</h2>
            <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-5 shadow-sm min-h-[80px]">
              {project.description ? (
                <p className="text-muted-foreground leading-relaxed font-medium">{project.description}</p>
              ) : (
                <p className="text-muted-foreground/50 italic font-medium">No description provided.</p>
              )}
            </div>
          </section>

          {/* Tasks */}
          <section className="animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
                <CheckSquare size={18} className="text-primary" /> Active Tasks
              </h2>
              <button 
                onClick={() => {
                  setSelectedTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="flex items-center gap-1.5 text-sm text-primary font-bold hover:underline"
              >
                <Plus size={16} strokeWidth={3} /> Add Task
              </button>
            </div>
            <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl shadow-sm overflow-hidden min-h-[200px]">
              {projectTasks.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-muted-foreground gap-3">
                  <CheckSquare size={28} className="text-border" />
                  <p className="font-medium text-sm">No active tasks for this project.</p>
                  <button 
                    onClick={() => {
                      setSelectedTask(null);
                      setIsTaskModalOpen(true);
                    }}
                    className="text-sm text-primary hover:underline font-bold"
                  >
                    Add the first task →
                  </button>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-border/30">
                  {projectTasks.map((task: any) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onClick={(t) => {
                        setSelectedTask(t);
                        setIsTaskModalOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          {/* Progress */}
          <section className="bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-5 shadow-sm animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
            <h3 className="font-bold mb-5 text-xs uppercase tracking-widest text-muted-foreground">Progress</h3>
            <div className="flex items-end justify-between mb-3">
              <span className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">{project.progress}%</span>
              <span className="text-sm font-bold text-muted-foreground mb-1">completed</span>
            </div>
            <div className="w-full bg-secondary/60 rounded-full h-3 overflow-hidden border border-border/30 shadow-inner">
              <div 
                className="h-3 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                style={{ width: `${project.progress}%`, backgroundColor: project.color || '#6366f1' }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
            </div>
          </section>

          {/* Connected Goals */}
          <section className="bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-5 shadow-sm animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
            <h3 className="font-bold mb-4 text-xs uppercase tracking-widest text-muted-foreground">Connected Goals</h3>
            <div className="flex flex-col gap-2">
              {projectGoals.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground border border-dashed border-border/50 rounded-xl font-medium">
                  No connected goals yet.
                </div>
              ) : (
                projectGoals.map((goal: any) => (
                  <div key={goal.id} className="group flex items-start justify-between p-3 rounded-xl border border-border/40 bg-background/50 hover:border-primary/30 transition-all">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-sm border border-white/10" style={{ backgroundColor: goal.color || '#10b981' }}>
                        <Target size={12} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">{goal.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5 font-medium">{goal.type} Goal</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (window.confirm('Unlink this goal?')) {
                          unlinkGoal({ projectId: project.id, goalId: goal.id });
                        }
                      }}
                      className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all p-1 rounded"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
              <button 
                onClick={() => setIsGoalModalOpen(true)}
                className="h-10 mt-1 border border-dashed border-border/50 rounded-xl flex items-center justify-center text-xs font-bold text-muted-foreground cursor-pointer hover:bg-secondary hover:text-foreground transition-colors"
              >
                <Plus size={14} className="mr-1.5" /> Link Goal
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};


