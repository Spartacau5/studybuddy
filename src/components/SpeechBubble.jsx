import { useState, useEffect } from 'react';

/**
 * Comic-style speech bubble that fades in, shows for `duration` ms, then fades out.
 * When `message` changes to a new truthy value the cycle restarts.
 * Calls `onDone()` after the fade-out completes so the parent can clear state.
 *
 * If `showSnooze` is true, a "Snooze 15 min" button appears (for distraction nudges).
 */
export default function SpeechBubble({ message, duration = 5000, onDone, showSnooze, onSnooze }) {
  // "hidden" | "fade-in" | "visible" | "fade-out"
  const [phase, setPhase] = useState('hidden');
  const FADE_MS = 400;

  useEffect(() => {
    if (!message) {
      setPhase('hidden');
      return;
    }

    // Start fade-in
    setPhase('fade-in');

    // After fade-in finishes → visible
    const t1 = setTimeout(() => setPhase('visible'), FADE_MS);

    // After visible duration → fade-out
    const t2 = setTimeout(() => setPhase('fade-out'), FADE_MS + duration);

    // After fade-out finishes → notify parent
    const t3 = setTimeout(() => {
      setPhase('hidden');
      onDone?.();
    }, FADE_MS + duration + FADE_MS);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [message, duration, onDone]);

  if (phase === 'hidden') return null;

  const opacity = phase === 'fade-in' || phase === 'fade-out' ? 0 : 1;

  return (
    <div
      className="absolute bottom-3/4 left-1/2 z-10 bg-white rounded-2xl px-4 py-2 shadow-lg text-center"
      style={{
        opacity,
        transition: `opacity ${FADE_MS}ms ease`,
        ...(phase === 'fade-in' && { opacity: 1 }),
      }}
    >
      <p className="text-sm text-gray-700 whitespace-nowrap">{message}</p>
      {showSnooze && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSnooze?.();
          }}
          className="mt-1 text-xs text-indigo-500 hover:text-indigo-700 transition-colors"
        >
          Snooze 15 min
        </button>
      )}
      {/* Notch pointing down-left toward the character */}
      <div className="absolute -bottom-2 left-3 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white" />
    </div>
  );
}
