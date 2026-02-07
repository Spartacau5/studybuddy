import { useState, useRef, useEffect, useCallback } from 'react';
import Character from './components/Character';
import SpeechBubble from './components/SpeechBubble';
import SessionPanel from './components/SessionPanel';
import Settings from './components/Settings';
import WebcamDebug from './components/WebcamDebug';
import useNudgeEngine from './hooks/useNudgeEngine';
import useIdleDetect from './hooks/useIdleDetect';
import useWebcam from './hooks/useWebcam';
import useSessionStore from './stores/sessionStore';
import useWebcamStore from './stores/webcamStore';

export default function App() {
  const [position, setPosition] = useState({ x: -1, y: -1 });
  const [ready, setReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const dragging = useRef(false);
  const didDrag = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const { message, nudgeType, clearMessage, isFirst, showIdleNudge, showDistractionNudge } =
    useNudgeEngine();
  const celebrating = useSessionStore((s) => s.celebrating);
  const isActive = useSessionStore((s) => s.isActive);
  const duration = useSessionStore((s) => s.duration);
  const timeRemaining = useSessionStore((s) => s.timeRemaining);
  const tick = useSessionStore((s) => s.tick);
  const snooze = useWebcamStore((s) => s.snooze);

  // Session timer — tick every second while active
  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isActive, tick]);

  // Idle detection — triggers a gentle nudge
  useIdleDetect(showIdleNudge);

  // Webcam detection — triggers distraction nudge
  const { videoRef, predictions, rollingScore } = useWebcam(showDistractionNudge);

  // Place in bottom-right once we know the viewport size
  useEffect(() => {
    setPosition({
      x: window.innerWidth - 220,
      y: window.innerHeight - 280,
    });
    setReady(true);
  }, []);

  // --- click-through toggling ---
  const onEnter = useCallback(() => {
    window.electronAPI?.setIgnoreMouseEvents(false);
  }, []);

  const onLeave = useCallback(() => {
    if (!dragging.current) {
      window.electronAPI?.setIgnoreMouseEvents(true, { forward: true });
    }
  }, []);

  // --- dragging (track didDrag to distinguish from click) ---
  const onMouseDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      dragging.current = true;
      didDrag.current = false;
      offset.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    },
    [position],
  );

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return;
      didDrag.current = true;
      setPosition({
        x: e.clientX - offset.current.x,
        y: e.clientY - offset.current.y,
      });
    };

    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // Click on character toggles session panel (only if not dragging)
  const handleClick = useCallback(() => {
    if (didDrag.current) return;
    setPanelOpen((prev) => !prev);
  }, []);

  // Snooze handler for speech bubble
  const handleSnooze = useCallback(() => {
    snooze(15);
    clearMessage();
  }, [snooze, clearMessage]);

  // Compute character animation state
  // Priority: getattention > deep/session > idle
  const pastHalfway = isActive && duration > 0 && timeRemaining <= duration / 2;

  const animState = nudgeType === 'distraction'
    ? 'getattention'
    : isActive
      ? (pastHalfway ? 'deep' : 'session')
      : 'idle';

  if (!ready) return null;

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ pointerEvents: 'none' }}>
      <div
        className="absolute select-none flex flex-col items-center"
        style={{
          left: position.x,
          top: position.y,
          pointerEvents: 'auto',
          cursor: dragging.current ? 'grabbing' : 'grab',
        }}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onMouseDown={onMouseDown}
        onClick={handleClick}
      >
        <div className="relative">
          {/* Panels stacked above character in a flex column */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 flex flex-col items-center gap-2">
            <WebcamDebug
              videoRef={videoRef}
              predictions={predictions}
              rollingScore={rollingScore}
            />
            {panelOpen && (
              <SessionPanel
                onClose={() => setPanelOpen(false)}
                onOpenSettings={() => { setPanelOpen(false); setSettingsOpen(true); }}
              />
            )}
            {settingsOpen && (
              <Settings onClose={() => setSettingsOpen(false)} />
            )}
          </div>
          <SpeechBubble
            message={message}
            duration={isFirst ? 10000 : 5000}
            onDone={clearMessage}
            showSnooze={nudgeType === 'distraction'}
            onSnooze={handleSnooze}
          />
          <Character animState={animState} />
        </div>
      </div>
    </div>
  );
}
