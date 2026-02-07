import { useEffect, useRef } from 'react';

const POLL_INTERVAL_MS = 10 * 1000;  // check every 10 s
const IDLE_THRESHOLD_S = 5 * 60;     // 5 minutes of no input

/**
 * Polls system idle time via Electron's powerMonitor (exposed through IPC).
 * Calls `onIdle()` once when the user has been idle for longer than the threshold,
 * then won't fire again until the user becomes active and goes idle again.
 */
export default function useIdleDetect(onIdle) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (!window.electronAPI?.getIdleTime) return;

    const poll = async () => {
      try {
        const idleSeconds = await window.electronAPI.getIdleTime();
        if (idleSeconds >= IDLE_THRESHOLD_S && !firedRef.current) {
          firedRef.current = true;
          onIdle?.();
        } else if (idleSeconds < IDLE_THRESHOLD_S) {
          firedRef.current = false;
        }
      } catch {
        // IPC not available (e.g. running in browser for dev)
      }
    };

    poll();
    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [onIdle]);
}
