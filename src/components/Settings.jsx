import { useState } from 'react';
import useWebcamStore from '../stores/webcamStore';

export default function Settings({ onClose }) {
  const { optedIn, enabled, sensitivity, snoozedUntil, optIn, optOut, toggleEnabled, setSensitivity, snooze, clearSnooze } =
    useWebcamStore();
  const [showOptIn, setShowOptIn] = useState(false);

  const isSnoozed = snoozedUntil && Date.now() < snoozedUntil;

  return (
    <div
      className="w-72 bg-gray-900/95 backdrop-blur rounded-xl p-4 shadow-2xl text-white"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium">Settings</p>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-xs"
        >
          Close
        </button>
      </div>

      {/* ── Webcam Section ── */}
      <div className="border-t border-gray-700 pt-3">
        <p className="text-xs text-gray-400 mb-2">Webcam Detection</p>

        {!optedIn ? (
          <>
            {!showOptIn ? (
              <button
                onClick={() => setShowOptIn(true)}
                className="w-full bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-lg py-2 text-sm font-medium"
              >
                Enable webcam nudges
              </button>
            ) : (
              <div className="bg-gray-800 rounded-lg p-3 space-y-2">
                <p className="text-xs text-gray-300 leading-relaxed">
                  Focus Buddy can use your webcam to gently nudge you when it
                  detects a phone in your hand. Here's what you should know:
                </p>
                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                  <li>All processing happens locally on your device</li>
                  <li>No video is recorded or stored, ever</li>
                  <li>No data leaves your computer</li>
                  <li>You can turn it off anytime</li>
                </ul>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => { optIn(); setShowOptIn(false); }}
                    className="flex-1 bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-lg py-1.5 text-xs font-medium"
                  >
                    I understand, enable
                  </button>
                  <button
                    onClick={() => setShowOptIn(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 transition-colors rounded-lg py-1.5 text-xs"
                  >
                    Not now
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            {/* On/Off Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300">Detection active</span>
              <button
                onClick={toggleEnabled}
                className={`w-10 h-5 rounded-full transition-colors relative ${
                  enabled ? 'bg-indigo-500' : 'bg-gray-600'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Sensitivity Slider */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-300">Sensitivity</span>
                <span className="text-xs text-gray-500">{Math.round(sensitivity * 100)}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="90"
                value={Math.round(sensitivity * 100)}
                onChange={(e) => setSensitivity(Number(e.target.value) / 100)}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-0.5">
                <span>More sensitive</span>
                <span>Less sensitive</span>
              </div>
            </div>

            {/* Snooze */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300">
                {isSnoozed ? 'Snoozed' : 'Snooze nudges'}
              </span>
              {isSnoozed ? (
                <button
                  onClick={clearSnooze}
                  className="text-xs text-indigo-400 hover:text-indigo-300"
                >
                  Resume
                </button>
              ) : (
                <button
                  onClick={() => snooze(15)}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  15 min
                </button>
              )}
            </div>

            {/* Opt out */}
            <button
              onClick={optOut}
              className="w-full text-xs text-gray-500 hover:text-red-400 transition-colors pt-1"
            >
              Disable webcam completely
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
