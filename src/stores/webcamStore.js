import { create } from 'zustand';

const useWebcamStore = create((set, get) => ({
  // Has user given explicit consent?
  // TODO: flip to false for production (Phase 6)
  optedIn: true,
  // Is webcam detection currently running?
  // TODO: flip to false for production (Phase 6)
  enabled: true,
  // Detection sensitivity — minScore threshold for COCO-SSD (0.3–0.9)
  sensitivity: 0.45,
  // Snooze: timestamp (ms) until which nudges are suppressed
  snoozedUntil: null,

  optIn: () => set({ optedIn: true, enabled: true }),
  optOut: () => set({ optedIn: false, enabled: false }),

  toggleEnabled: () => {
    const { optedIn, enabled } = get();
    if (!optedIn) return; // can't enable without consent
    set({ enabled: !enabled });
  },

  setSensitivity: (val) => set({ sensitivity: Math.max(0.3, Math.min(0.9, val)) }),

  snooze: (minutes = 15) => set({ snoozedUntil: Date.now() + minutes * 60 * 1000 }),
  clearSnooze: () => set({ snoozedUntil: null }),

  isSnoozed: () => {
    const { snoozedUntil } = get();
    if (!snoozedUntil) return false;
    if (Date.now() >= snoozedUntil) {
      set({ snoozedUntil: null });
      return false;
    }
    return true;
  },
}));

export default useWebcamStore;
