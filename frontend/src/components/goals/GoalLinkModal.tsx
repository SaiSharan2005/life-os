import React, { useState } from 'react';
import { X, Target, Plus } from 'lucide-react';
import { useGoals } from '../../hooks/useGoals';
import { useLinkProjectGoal } from '../../hooks/useProjects';
import { Goal } from '../../types/goal';
import { GoalFormModal } from './GoalFormModal';

interface GoalLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: number;
}

export const GoalLinkModal: React.FC<GoalLinkModalProps> = ({ isOpen, onClose, projectId }) => {
  const { data: response, isLoading } = useGoals();
  const linkGoal = useLinkProjectGoal();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  if (!isOpen) return null;

  const goals: Goal[] = response?.data || [];
  const filteredGoals = goals.filter((g: Goal) => g.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleLink = (goalId: number) => {
    linkGoal.mutate({ projectId, goalId }, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  return (
    <>
      <GoalFormModal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
      />
      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 ${isCreateOpen ? 'hidden' : ''}`}>
        <div 
          className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
            <h2 className="text-xl font-semibold text-foreground">Link a Goal</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 px-2.5 py-1.5 rounded-md transition-colors"
              >
                <Plus size={14} /> New Goal
              </button>
              <button 
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary p-1.5 rounded-md transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-border shrink-0">
            <input
              type="text"
              placeholder="Search goals..."
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            />
          </div>

          <div className="overflow-y-auto p-4 space-y-2 flex-1">
            {isLoading ? (
              <div className="text-center text-muted-foreground py-4">Loading goals...</div>
            ) : filteredGoals.length === 0 ? (
              <div className="text-center text-muted-foreground py-4">
                <p>No goals found.</p>
                <button 
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-2 text-sm text-primary hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              filteredGoals.map((goal) => (
                <div 
                  key={goal.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/50 transition-colors bg-background"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md flex items-center justify-center text-white bg-primary">
                      <Target size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">{goal.title}</h4>
                      <p className="text-xs text-muted-foreground capitalize">{goal.type} · {goal.priority} priority</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleLink(goal.id)}
                    disabled={linkGoal.isPending}
                    className="text-xs font-medium px-3 py-1.5 bg-secondary hover:bg-primary hover:text-primary-foreground text-secondary-foreground rounded-md transition-colors disabled:opacity-50"
                  >
                    Link
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};
