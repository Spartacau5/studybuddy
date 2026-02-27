import { useState, useEffect } from 'react';

export default function SpeechBubble({ message, duration = 5000, onDone, showSnooze, onSnooze }) {
  const [phase, setPhase] = useState('hidden');
  const FADE_MS = 400;

  useEffect(() => {
    if (!message) {
      setPhase('hidden');
      return;
    }

    setPhase('fade-in');
    const t1 = setTimeout(() => setPhase('visible'), FADE_MS);
    const t2 = setTimeout(() => setPhase('fade-out'), FADE_MS + duration);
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
      className="absolute bottom-3/4 left-1/2 z-10 rounded-2xl px-4 py-2.5 text-center"
      style={{
        opacity,
        transition: `opacity ${FADE_MS}ms ease`,
        ...(phase === 'fade-in' && { opacity: 1 }),
        background: 'rgba(255, 255, 255, 0.97)',
        boxShadow: '0 4px 20px rgba(192, 132, 252, 0.22), 0 2px 6px rgba(0,0,0,0.08)',
        minWidth: '150px',
        maxWidth: '240px',
        width: 'max-content',
        transform: 'translateX(-50%)',
      }}
    >
      <p
        className="text-sm font-semibold leading-snug"
        style={{ color: '#2d1b4e', fontFamily: 'Nunito, system-ui' }}
      >
        {message}
      </p>
      {showSnooze && (
        <button
          onClick={(e) => { e.stopPropagation(); onSnooze?.(); }}
          className="mt-1 text-xs transition-colors"
          style={{ color: '#c084fc' }}
          onMouseEnter={(e) => (e.target.style.color = '#a855f7')}
          onMouseLeave={(e) => (e.target.style.color = '#c084fc')}
        >
          snooze 15 min
        </button>
      )}
      {/* Tail pointing toward character */}
      <div
        className="absolute -bottom-2 left-4"
        style={{
          width: 0,
          height: 0,
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderTop: '8px solid rgba(255, 255, 255, 0.97)',
        }}
      />
    </div>
  );
}
