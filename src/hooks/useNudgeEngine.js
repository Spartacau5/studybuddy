import { useState, useEffect, useCallback, useRef } from 'react';
import useSessionStore from '../stores/sessionStore';
import {
  generalMessages,
  sessionMessages,
  timeAwareMessages,
  celebrationMessages,
  idleMessages,
  distractionMessages,
} from '../lib/messages';

const NUDGE_INTERVAL_MS = 5 * 60 * 1000;         // 5 min (no session)
const SESSION_NUDGE_INTERVAL_MS = 3 * 60 * 1000;  // 3 min (during session)
const INITIAL_DELAY_MS = 10 * 1000;

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function useNudgeEngine() {
  const [message, setMessage] = useState(null);
  const [nudgeType, setNudgeType] = useState(null);
  const [isFirst, setIsFirst] = useState(true);
  const lastMsg = useRef('');
  const isActive = useSessionStore((s) => s.isActive);
  const celebrating = useSessionStore((s) => s.celebrating);

  const showNudge = useCallback(() => {
    const { isActive: active, timeRemaining } = useSessionStore.getState();
    let msg;

    if (active) {
      const minutesLeft = Math.ceil(timeRemaining / 60);

      // 40% chance of a time-aware message during session
      if (Math.random() < 0.4 && minutesLeft > 1) {
        const template = pickRandom(timeAwareMessages);
        msg = template.replace('{minutes}', minutesLeft);
      } else {
        do {
          msg = pickRandom(sessionMessages);
        } while (msg === lastMsg.current && sessionMessages.length > 1);
      }
    } else {
      do {
        msg = pickRandom(generalMessages);
      } while (msg === lastMsg.current && generalMessages.length > 1);
    }

    lastMsg.current = msg;
    setMessage(msg);
    setNudgeType(active ? 'session' : 'general');
  }, []);

  const showIdleNudge = useCallback(() => {
    const msg = pickRandom(idleMessages);
    setMessage(msg);
    lastMsg.current = msg;
    setNudgeType('idle');
  }, []);

  const showDistractionNudge = useCallback(() => {
    const msg = pickRandom(distractionMessages);
    setMessage(msg);
    lastMsg.current = msg;
    setNudgeType('distraction');
  }, []);

  const clearMessage = useCallback(() => {
    setMessage(null);
    setNudgeType(null);
    setIsFirst(false);
  }, []);

  // Show celebration message when session completes
  useEffect(() => {
    if (celebrating) {
      const msg = pickRandom(celebrationMessages);
      setMessage(msg);
      lastMsg.current = msg;
      setNudgeType('celebration');
    }
  }, [celebrating]);

  // Initial nudge
  useEffect(() => {
    const init = setTimeout(showNudge, INITIAL_DELAY_MS);
    return () => clearTimeout(init);
  }, [showNudge]);

  // Recurring nudges — faster during active session
  useEffect(() => {
    const interval = isActive ? SESSION_NUDGE_INTERVAL_MS : NUDGE_INTERVAL_MS;
    const id = setInterval(showNudge, interval);
    return () => clearInterval(id);
  }, [showNudge, isActive]);

  return { message, nudgeType, clearMessage, isFirst, showNudge, showIdleNudge, showDistractionNudge };
}
