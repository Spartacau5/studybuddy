import { useState } from 'react';
import useSessionStore from '../stores/sessionStore';

const PRESETS = [25, 45, 60, 90];

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function SessionPanel({ onClose, onOpenSettings }) {
  const { isActive, goal, timeRemaining, startSession, cancelSession } =
    useSessionStore();
  const [inputGoal, setInputGoal] = useState('');
  const [selectedMin, setSelectedMin] = useState(25);
  const [customMin, setCustomMin] = useState('');

  const handleStart = () => {
    const mins = customMin ? parseInt(customMin, 10) : selectedMin;
    if (!mins || mins < 1) return;
    startSession(inputGoal || 'Focus time', mins);
  };

  // --- Active session view ---
  if (isActive) {
    return (
      <div className="anime-panel w-52" onClick={(e) => e.stopPropagation()}>
        <p className="label-text mb-1">now focusing</p>
        <p className="text-sm font-semibold truncate mb-4" style={{ color: '#ede0ff' }}>
          {goal}
        </p>

        <p
          className="text-4xl font-mono text-center mb-5 tabular-nums"
          style={{
            background: 'linear-gradient(135deg, #c084fc, #f472b6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {formatTime(timeRemaining)}
        </p>

        <button
          onClick={() => { cancelSession(); onClose(); }}
          className="w-full text-xs transition-colors"
          style={{ color: '#6b5d82' }}
          onMouseEnter={(e) => (e.target.style.color = '#f472b6')}
          onMouseLeave={(e) => (e.target.style.color = '#6b5d82')}
        >
          end session
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full mt-1.5 text-[10px] transition-colors"
          style={{ color: '#3d3050' }}
          onMouseEnter={(e) => (e.target.style.color = '#6b5d82')}
          onMouseLeave={(e) => (e.target.style.color = '#3d3050')}
        >
          settings
        </button>
      </div>
    );
  }

  // --- Setup view ---
  return (
    <div className="anime-panel w-56" onClick={(e) => e.stopPropagation()}>
      <p className="label-text mb-1.5">what are you working on?</p>
      <input
        type="text"
        value={inputGoal}
        onChange={(e) => setInputGoal(e.target.value)}
        placeholder="e.g. finish wireframes"
        className="anime-input mb-3"
        onKeyDown={(e) => e.key === 'Enter' && handleStart()}
      />

      <p className="label-text mb-1.5">duration</p>
      <div className="flex gap-1 mb-2">
        {PRESETS.map((m) => (
          <button
            key={m}
            onClick={() => { setSelectedMin(m); setCustomMin(''); }}
            className={`preset-pill${selectedMin === m && !customMin ? ' active' : ''}`}
          >
            {m}
          </button>
        ))}
      </div>

      <input
        type="number"
        value={customMin}
        onChange={(e) => { setCustomMin(e.target.value); setSelectedMin(0); }}
        placeholder="custom min"
        min="1"
        className="anime-input mb-4"
        onKeyDown={(e) => e.key === 'Enter' && handleStart()}
      />

      <button onClick={handleStart} className="btn-primary">
        start focusing ✦
      </button>

      <button
        onClick={onOpenSettings}
        className="w-full mt-2.5 text-[10px] tracking-widest uppercase transition-colors"
        style={{ color: '#3d3050' }}
        onMouseEnter={(e) => (e.target.style.color = '#6b5d82')}
        onMouseLeave={(e) => (e.target.style.color = '#3d3050')}
      >
        settings
      </button>
    </div>
  );
}
