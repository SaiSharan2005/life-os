import React, { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { ProjectCard } from '../components/projects/ProjectCard';
import { Plus, FolderKanban } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const { data: response, isLoading, error } = useProjects();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const projects = response?.data || [];

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full relative min-h-screen">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      <ProjectFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <FolderKanban size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Projects
            </h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Manage your active projects and areas of focus.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95"
        >
          <Plus size={18} strokeWidth={3} />
          New Project
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i, index) => (
            <div key={i} className="h-[200px] rounded-2xl bg-secondary/40 backdrop-blur-md border border-border/30" style={{ animation: `fadeInUp 0.6s ease-out ${0.1 * index}s both` }}></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 bg-destructive/10 text-destructive rounded-2xl border border-destructive/20 backdrop-blur-md flex items-center justify-center font-medium shadow-lg animate-[fadeInUp_0.6s_ease-out_both]">
          Failed to load projects. Ensure backend is running.
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border/60 rounded-3xl bg-card/20 backdrop-blur-sm shadow-sm animate-[fadeInUp_0.6s_ease-out_both] flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6 shadow-inner text-muted-foreground">
            <FolderKanban size={32} />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-3">No projects yet</h3>
          <p className="text-muted-foreground mb-8 font-medium max-w-sm">Create your first project to get started organizing your work and hitting your goals.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95"
          >
            <Plus size={18} strokeWidth={3} />
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.map((project: any, index: number) => (
            <div key={project.id} style={{ animation: `fadeInUp 0.6s ease-out ${0.1 * (index % 10)}s both` }}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
