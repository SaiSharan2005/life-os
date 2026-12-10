import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../../types/project';
import { Folder, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group relative bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 cursor-pointer overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="flex justify-between items-start mb-5 relative z-10">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-inner group-hover:scale-110 transition-transform duration-300"
            style={{ backgroundColor: project.color || '#6366f1' }}
          >
            <Folder size={22} className="opacity-90" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
              {project.name}
            </h3>
            <span className={cn(
              "text-xs uppercase tracking-widest font-semibold mt-1 inline-block",
              project.status === 'active' ? "text-emerald-500" :
              project.status === 'completed' ? "text-blue-500" : "text-muted-foreground"
            )}>
              {project.status}
            </span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
          <ArrowRight size={14} className="text-primary" />
        </div>
      </div>
      
      {project.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-6 relative z-10 font-medium">
          {project.description}
        </p>
      )}

      <div className="mt-auto relative z-10">
        <div className="flex justify-between text-xs font-bold text-muted-foreground mb-2">
          <span className="uppercase tracking-wider">Progress</span>
          <span style={{ color: project.color || '#6366f1' }}>{project.progress}%</span>
        </div>
        <div className="w-full bg-secondary/60 rounded-full h-2 overflow-hidden shadow-inner">
          <div 
            className="h-full rounded-full transition-all duration-1000 ease-out relative" 
            style={{ width: `${project.progress}%`, backgroundColor: project.color || '#6366f1' }}
          >
            <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]" />
          </div>
        </div>
      </div>
    </div>
  );
};
