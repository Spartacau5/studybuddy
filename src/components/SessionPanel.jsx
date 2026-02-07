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
      <div
        className="w-56 bg-gray-900/95 backdrop-blur rounded-xl p-4 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs text-gray-400 mb-1">Focusing on</p>
        <p className="text-sm font-medium truncate mb-3">{goal}</p>

        <p className="text-3xl font-mono text-center mb-3">
          {formatTime(timeRemaining)}
        </p>

        <button
          onClick={() => { cancelSession(); onClose(); }}
          className="w-full text-xs text-gray-400 hover:text-red-400 transition-colors"
        >
          Cancel session
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          Settings
        </button>
      </div>
    );
  }

  // --- Setup view ---
  return (
    <div
      className="w-64 bg-gray-900/95 backdrop-blur rounded-xl p-4 shadow-2xl text-white"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="text-xs text-gray-400 mb-2">What are you working on?</p>
      <input
        type="text"
        value={inputGoal}
        onChange={(e) => setInputGoal(e.target.value)}
        placeholder="e.g. Finish wireframes"
        className="w-full bg-gray-800 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-1 focus:ring-indigo-400 placeholder-gray-500 mb-3"
        onKeyDown={(e) => e.key === 'Enter' && handleStart()}
      />

      <p className="text-xs text-gray-400 mb-2">Duration (min)</p>
      <div className="flex gap-1.5 mb-2">
        {PRESETS.map((m) => (
          <button
            key={m}
            onClick={() => { setSelectedMin(m); setCustomMin(''); }}
            className={`flex-1 py-1 rounded-md text-xs font-medium transition-colors ${
              selectedMin === m && !customMin
                ? 'bg-indigo-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      <input
        type="number"
        value={customMin}
        onChange={(e) => { setCustomMin(e.target.value); setSelectedMin(0); }}
        placeholder="Custom minutes"
        min="1"
        className="w-full bg-gray-800 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-1 focus:ring-indigo-400 placeholder-gray-500 mb-3"
        onKeyDown={(e) => e.key === 'Enter' && handleStart()}
      />

      <button
        onClick={handleStart}
        className="w-full bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-lg py-2 text-sm font-medium"
      >
        Start focusing
      </button>

      <button
        onClick={onOpenSettings}
        className="w-full mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
      >
        Settings
      </button>
    </div>
  );
}
