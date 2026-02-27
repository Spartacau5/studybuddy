import { useState } from 'react';
import useWebcamStore from '../stores/webcamStore';

export default function Settings({ onClose }) {
  const {
    optedIn, enabled, sensitivity, snoozedUntil,
    optIn, optOut, toggleEnabled, setSensitivity, snooze, clearSnooze,
  } = useWebcamStore();
  const [showOptIn, setShowOptIn] = useState(false);

  const isSnoozed = snoozedUntil && Date.now() < snoozedUntil;

  return (
    <div className="anime-panel w-64" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="label-text" style={{ letterSpacing: '0.15em' }}>settings</p>
        <button
          onClick={onClose}
          className="text-[10px] transition-colors"
          style={{ color: '#3d3050' }}
          onMouseEnter={(e) => (e.target.style.color = '#c084fc')}
          onMouseLeave={(e) => (e.target.style.color = '#3d3050')}
        >
          close ✕
        </button>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(192, 132, 252, 0.1)', marginBottom: '12px' }} />

      {/* Webcam section */}
      <p className="label-text mb-2.5">webcam detection</p>

      {!optedIn ? (
        <>
          {!showOptIn ? (
            <button
              onClick={() => setShowOptIn(true)}
              className="btn-primary"
            >
              enable webcam nudges
            </button>
          ) : (
            <div
              className="rounded-xl p-3 space-y-2"
              style={{ background: 'rgba(192, 132, 252, 0.06)', border: '1px solid rgba(192, 132, 252, 0.12)' }}
            >
              <p className="text-xs leading-relaxed" style={{ color: '#9d8abf' }}>
                Focus Buddy can use your webcam to gently nudge you when it detects a phone in your hand.
              </p>
              <ul className="text-[10px] space-y-1 list-disc list-inside" style={{ color: '#6b5d82' }}>
                <li>all processing happens locally</li>
                <li>no video is ever recorded or stored</li>
                <li>no data leaves your computer</li>
                <li>turn it off anytime</li>
              </ul>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => { optIn(); setShowOptIn(false); }}
                  className="flex-1 py-1.5 rounded-full text-xs font-semibold text-white transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #c084fc, #f472b6)' }}
                >
                  enable
                </button>
                <button
                  onClick={() => setShowOptIn(false)}
                  className="flex-1 py-1.5 rounded-full text-xs transition-colors"
                  style={{ border: '1px solid rgba(192, 132, 252, 0.2)', color: '#6b5d82' }}
                >
                  not now
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3.5">
          {/* Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: '#9d8abf' }}>detection active</span>
            <button
              onClick={toggleEnabled}
              className="w-9 h-5 rounded-full relative transition-all"
              style={{
                background: enabled
                  ? 'linear-gradient(135deg, #c084fc, #f472b6)'
                  : 'rgba(192, 132, 252, 0.12)',
                border: '1px solid rgba(192, 132, 252, 0.2)',
              }}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
                style={{ transform: enabled ? 'translateX(17px)' : 'translateX(2px)' }}
              />
            </button>
          </div>

          {/* Sensitivity */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs" style={{ color: '#9d8abf' }}>sensitivity</span>
              <span className="text-[10px]" style={{ color: '#6b5d82' }}>
                {Math.round(sensitivity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="90"
              value={Math.round(sensitivity * 100)}
              onChange={(e) => setSensitivity(Number(e.target.value) / 100)}
              className="w-full h-1 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: '#c084fc' }}
            />
            <div className="flex justify-between text-[9px] mt-0.5" style={{ color: '#3d3050' }}>
              <span>more</span>
              <span>less</span>
            </div>
          </div>

          {/* Snooze */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: '#9d8abf' }}>
              {isSnoozed ? 'snoozed' : 'snooze nudges'}
            </span>
            {isSnoozed ? (
              <button
                onClick={clearSnooze}
                className="text-xs transition-colors"
                style={{ color: '#c084fc' }}
              >
                resume
              </button>
            ) : (
              <button
                onClick={() => snooze(15)}
                className="text-xs transition-colors"
                style={{ color: '#6b5d82' }}
                onMouseEnter={(e) => (e.target.style.color = '#9d8abf')}
                onMouseLeave={(e) => (e.target.style.color = '#6b5d82')}
              >
                15 min
              </button>
            )}
          </div>

          {/* Opt out */}
          <button
            onClick={optOut}
            className="w-full text-[10px] transition-colors pt-1"
            style={{ color: '#3d3050' }}
            onMouseEnter={(e) => (e.target.style.color = '#f472b6')}
            onMouseLeave={(e) => (e.target.style.color = '#3d3050')}
          >
            disable webcam completely
          </button>
        </div>
      )}
    </div>
  );
}
