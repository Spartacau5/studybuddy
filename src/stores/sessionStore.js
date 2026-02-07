import { create } from 'zustand';

const useSessionStore = create((set, get) => ({
  // --- state ---
  isActive: false,
  goal: '',
  duration: 25 * 60,      // total seconds
  timeRemaining: 0,        // seconds left
  startedAt: null,
  celebrating: false,

  // --- actions ---
  startSession: (goal, durationMinutes) => {
    const secs = durationMinutes * 60;
    set({
      isActive: true,
      goal,
      duration: secs,
      timeRemaining: secs,
      startedAt: Date.now(),
      celebrating: false,
    });
  },

  tick: () => {
    const { isActive, timeRemaining } = get();
    if (!isActive) return;

    const next = timeRemaining - 1;
    if (next <= 0) {
      // Session complete
      get().completeSession();
    } else {
      set({ timeRemaining: next });
    }
  },

  completeSession: () => {
    const { goal, duration, startedAt } = get();

    // Persist via IPC (main process writes JSON)
    window.electronAPI?.saveSession({
      goal,
      duration,
      completedAt: Date.now(),
      startedAt,
    });

    set({
      isActive: false,
      timeRemaining: 0,
      startedAt: null,
      celebrating: true,
    });

    // Clear celebration after 4 seconds
    setTimeout(() => set({ celebrating: false }), 4000);
  },

  cancelSession: () => {
    set({
      isActive: false,
      goal: '',
      timeRemaining: 0,
      startedAt: null,
      celebrating: false,
    });
  },
}));

export default useSessionStore;
