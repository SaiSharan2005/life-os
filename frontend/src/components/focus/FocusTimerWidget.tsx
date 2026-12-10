import React, { useEffect, useState } from 'react';
import { Play, Square, CheckCircle2 } from 'lucide-react';
import { useFocusStore } from '../../store/useFocusStore';
import { startFocusSession, getActiveFocusSession } from '../../api/focus';
import { FocusCheckoutModal } from './FocusCheckoutModal';
import { Task } from '../../types/task';

interface FocusTimerWidgetProps {
  pendingTasks: Task[];
}

export const FocusTimerWidget: React.FC<FocusTimerWidgetProps> = ({ pendingTasks }) => {
  const { activeSession, timeRemaining, isRunning, setActiveSession, tick, setIsRunning } = useFocusStore();
  
  const [duration, setDuration] = useState(60);
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch active session on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const session = await getActiveFocusSession();
        if (session) {
          setActiveSession(session);
        }
      } catch (err) {
        // No active session (404) is normal
      }
    };
    fetchSession();
  }, [setActiveSession]);

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, tick]);

  const handleStart = async () => {
    setIsLoading(true);
    try {
      const session = await startFocusSession({
        duration_minutes: duration,
        task_ids: selectedTaskIds
      });
      setActiveSession(session);
    } catch (err) {
      console.error('Failed to start focus session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsCheckoutOpen(true);
  };

  const toggleTask = (taskId: number) => {
    if (selectedTaskIds.includes(taskId)) {
      setSelectedTaskIds(selectedTaskIds.filter(id => id !== taskId));
    } else {
      setSelectedTaskIds([...selectedTaskIds, taskId]);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Circular progress calculations
  const totalSeconds = activeSession ? activeSession.duration_minutes * 60 : duration * 60;
  const currentSeconds = activeSession ? timeRemaining : duration * 60;
  
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (currentSeconds / totalSeconds) * circumference;

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col items-center">
      <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
        <CheckCircle2 className="text-primary" size={18} /> Focus Mode
      </h3>

      {/* Circular Timer Display */}
      <div className="relative w-28 h-28 flex items-center justify-center mb-4">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-muted fill-none"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-primary fill-none transition-all duration-1000 ease-linear"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-xl font-bold tabular-nums">
            {formatTime(currentSeconds)}
          </span>
          {activeSession && (
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              {timeRemaining === 0 ? "Done!" : "Remaining"}
            </span>
          )}
        </div>
      </div>

      {!activeSession ? (
        <div className="w-full space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Duration (min)</label>
            <input 
              type="number" 
              value={duration} 
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full bg-background border border-input rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              min={1}
              max={240}
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium mb-1.5">Tasks (Optional)</label>
            <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1 custom-scrollbar">
              {pendingTasks.length === 0 ? (
                <p className="text-[10px] text-muted-foreground">No pending tasks.</p>
              ) : (
                pendingTasks.map(task => (
                  <label key={task.id} className="flex items-start gap-1.5 cursor-pointer text-xs">
                    <input 
                      type="checkbox" 
                      className="mt-0.5 rounded text-primary focus:ring-primary w-3 h-3"
                      checked={selectedTaskIds.includes(task.id)}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span className="leading-tight text-foreground line-clamp-1">{task.title}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <button 
            onClick={handleStart}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground py-2 rounded font-medium text-xs transition-colors"
          >
            <Play size={14} fill="currentColor" /> Start Focus
          </button>
        </div>
      ) : (
        <div className="w-full">
          <button 
            onClick={handleStop}
            className="w-full flex items-center justify-center gap-1.5 bg-destructive/10 hover:bg-destructive/20 text-destructive py-2 rounded font-medium text-xs transition-colors"
          >
            <Square size={14} fill="currentColor" /> End Session
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && activeSession && (
        <FocusCheckoutModal 
          isOpen={isCheckoutOpen} 
          onClose={() => {
            setIsCheckoutOpen(false);
            // Cancelled (not saved): the session is still active, so keep counting down.
            const { activeSession: current, timeRemaining: left, setIsRunning: resume } = useFocusStore.getState();
            if (current && left > 0) resume(true);
          }}
          session={activeSession}
          elapsedMinutes={Math.max(1, Math.round((activeSession.duration_minutes * 60 - timeRemaining) / 60))}
          preSelectedTasks={pendingTasks.filter(t => selectedTaskIds.includes(t.id) || activeSession?.tasks?.some(st => st.id === t.id))}
        />
      )}
    </div>
  );
};
