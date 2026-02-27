import { useEffect, useRef, useCallback, useState } from 'react';
import useWebcamStore from '../stores/webcamStore';
import { loadModel, detectAll, phoneScore, RollingScore } from '../lib/detection';

const DETECT_INTERVAL_MS = 2000; // run detection every 2 seconds (was 4)
const SCORE_TRIGGER = 0.5;       // rolling score above this → distracted
const SCORE_CLEAR = 0.25;        // rolling score below this → phone is gone
const MIN_GAP_MS = 8000;         // minimum 8s between nudges to avoid spam

/**
 * Manages the webcam feed + COCO-SSD detection loop.
 *
 * Nudge logic: edge-triggered instead of cooldown-based.
 * - When rolling score rises above SCORE_TRIGGER → fire nudge
 * - Score must drop below SCORE_CLEAR before it can trigger again
 * - Small MIN_GAP_MS prevents rapid-fire from flickering detections
 *
 * Returns { videoRef, predictions, rollingScore } for debug overlay.
 */
export default function useWebcam(onDistraction) {
  const videoRef = useRef(null);
  const modelRef = useRef(null);
  const rollingRef = useRef(new RollingScore(6));
  const intervalRef = useRef(null);
  const streamRef = useRef(null);

  // Edge-trigger state: true = phone was seen, score must clear before re-triggering
  const firedRef = useRef(false);
  const lastNudgeRef = useRef(0);

  const [predictions, setPredictions] = useState([]);
  const [rollingScore, setRollingScore] = useState(0);

  const enabled = useWebcamStore((s) => s.enabled);

  // Start or stop the webcam feed + detection loop
  useEffect(() => {
    if (!enabled) {
      stopAll();
      setPredictions([]);
      setRollingScore(0);
      return;
    }

    let cancelled = false;

    async function start() {
      try {
        // Get webcam stream
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        // Create hidden video element
        const video = document.createElement('video');
        video.srcObject = stream;
        video.setAttribute('playsinline', '');
        video.muted = true;
        video.width = 640;
        video.height = 480;
        video.style.position = 'fixed';
        video.style.top = '-9999px';
        video.style.left = '-9999px';
        document.body.appendChild(video);
        await video.play();
        videoRef.current = video;

        // Load model
        modelRef.current = await loadModel();
        if (cancelled) {
          cleanup();
          return;
        }

        // Start detection loop
        rollingRef.current.reset();
        firedRef.current = false;
        intervalRef.current = setInterval(runDetection, DETECT_INTERVAL_MS);

        // If the OS kills the camera track (e.g. on sleep), restart immediately
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.addEventListener('ended', () => {
            if (!cancelled) {
              stopAll();
              start();
            }
          });
        }
      } catch (err) {
        console.warn('[useWebcam] Failed to start:', err.message);
      }
    }

    // On wake from sleep/lock the document becomes visible again.
    // Check whether the stream tracks are dead and restart if so.
    function handleVisibilityChange() {
      if (document.hidden) return;
      const s = streamRef.current;
      const isDead = !s || s.getVideoTracks().some((t) => t.readyState === 'ended');
      if (isDead) {
        stopAll();
        start();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    start();

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopAll();
    };
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const runDetection = useCallback(async () => {
    const video = videoRef.current;
    const model = modelRef.current;
    if (!video || !model) return;

    const { sensitivity: minScore, isSnoozed } = useWebcamStore.getState();
    const preds = await detectAll(video, model);
    setPredictions(preds);

    const { detected } = phoneScore(preds, minScore);
    rollingRef.current.push(detected);

    const score = rollingRef.current.score;
    setRollingScore(score);

    // Edge-trigger: reset when phone is clearly gone
    if (score < SCORE_CLEAR) {
      firedRef.current = false;
    }

    // Fire nudge on rising edge (phone appears / reappears)
    const now = Date.now();
    const gapOk = now - lastNudgeRef.current >= MIN_GAP_MS;

    if (score > SCORE_TRIGGER && !firedRef.current && gapOk && !isSnoozed()) {
      firedRef.current = true;
      lastNudgeRef.current = now;
      onDistraction?.();
    }
  }, [onDistraction]);

  function cleanup() {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      videoRef.current.remove();
      videoRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  function stopAll() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    cleanup();
    rollingRef.current.reset();
    firedRef.current = false;
  }

  return { videoRef, predictions, rollingScore };
}
