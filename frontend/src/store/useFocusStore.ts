import { create } from 'zustand';
import { FocusSession } from '../types/focus';

interface FocusState {
  activeSession: FocusSession | null;
  timeRemaining: number; // in seconds
  isRunning: boolean;
  
  setActiveSession: (session: FocusSession | null) => void;
  setTimeRemaining: (time: number) => void;
  setIsRunning: (isRunning: boolean) => void;
  tick: () => void;
  clearSession: () => void;
}

export const useFocusStore = create<FocusState>((set) => ({
  activeSession: null,
  timeRemaining: 0,
  isRunning: false,
  
  setActiveSession: (session) => {
    if (!session) {
      set({ activeSession: null, timeRemaining: 0, isRunning: false });
      return;
    }
    
    // Calculate remaining time
    // Ensure start_time is treated as UTC if it lacks timezone info
    const startTimeStr = session.start_time.includes('Z') || session.start_time.match(/[\+\-]\d{2}:\d{2}$/) 
      ? session.start_time 
      : `${session.start_time}Z`;
    const start = new Date(startTimeStr).getTime();
    const now = new Date().getTime();
    const durationMs = session.duration_minutes * 60 * 1000;
    const elapsedMs = now - start;
    const remainingSeconds = Math.max(0, Math.floor((durationMs - elapsedMs) / 1000));
    
    set({ 
      activeSession: session, 
      timeRemaining: remainingSeconds,
      isRunning: remainingSeconds > 0
    });
  },
  
  setTimeRemaining: (time) => set({ timeRemaining: time }),
  setIsRunning: (isRunning) => set({ isRunning }),
  
  tick: () => set((state) => {
    if (state.isRunning && state.timeRemaining > 0) {
      return { timeRemaining: state.timeRemaining - 1 };
    }
    if (state.isRunning && state.timeRemaining <= 0) {
      return { isRunning: false, timeRemaining: 0 };
    }
    return state;
  }),
  
  clearSession: () => set({ activeSession: null, timeRemaining: 0, isRunning: false })
}));
