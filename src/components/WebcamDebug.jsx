import { useRef, useEffect } from 'react';
import useWebcamStore from '../stores/webcamStore';

const W = 240;
const H = 180;

// Classes that count as phone-like distractions (matches detection.js PHONE_CLASSES)
const PHONE_CLASSES = new Set(['cell phone', 'remote', 'book']);

const COLORS = {
  'cell phone': '#ef4444', // red
  remote: '#ef4444',       // red (often a misclassified phone)
  book: '#ef4444',         // red (often a misclassified phone)
  person: '#22c55e',       // green
  default: '#f59e0b',      // amber
};

/**
 * Debug overlay that draws the webcam feed + bounding boxes for all
 * detected objects. Shows rolling distraction score and detection stats.
 *
 * Video draws at ~30fps via requestAnimationFrame; bounding boxes update
 * every detection cycle (4s) when `predictions` prop changes.
 */
export default function WebcamDebug({ videoRef, predictions, rollingScore }) {
  const canvasRef = useRef(null);
  const predsRef = useRef(predictions);
  const rafRef = useRef(null);
  const enabled = useWebcamStore((s) => s.enabled);
  const sensitivity = useWebcamStore((s) => s.sensitivity);

  // Keep a ref of latest predictions so the rAF loop can read them
  // without causing re-subscriptions.
  useEffect(() => {
    predsRef.current = predictions;
  }, [predictions]);

  // Continuous draw loop — video at full frame rate, boxes overlaid
  useEffect(() => {
    if (!enabled) return;

    function draw() {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas && video && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');

        // Draw mirrored video frame
        ctx.save();
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, W, H);
        ctx.restore();

        // Scale factors
        const sx = W / video.videoWidth;
        const sy = H / video.videoHeight;

        // Draw bounding boxes from latest predictions
        predsRef.current.forEach((pred) => {
          const [x, y, w, h] = pred.bbox;
          const mx = W - (x * sx + w * sx);
          const my = y * sy;
          const mw = w * sx;
          const mh = h * sy;

          const color = COLORS[pred.class] || COLORS.default;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.strokeRect(mx, my, mw, mh);

          // Label
          const label = `${pred.class} ${Math.round(pred.score * 100)}%`;
          ctx.font = '10px monospace';
          const textW = ctx.measureText(label).width;
          ctx.fillStyle = color;
          ctx.fillRect(mx, my - 12, textW + 4, 12);
          ctx.fillStyle = '#fff';
          ctx.fillText(label, mx + 2, my - 2);
        });
      }
      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, videoRef]);

  if (!enabled) return null;

  const phoneCount = predictions.filter((p) => PHONE_CLASSES.has(p.class)).length;

  return (
    <div
      style={{ width: W }}
      onClick={(e) => e.stopPropagation()}
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="rounded-lg border border-gray-600"
        style={{ width: W, height: H }}
      />
      <div className="flex justify-between mt-1 px-1 text-[10px] font-mono">
        <span className="text-gray-400">
          Objects: {predictions.length}
        </span>
        <span className={phoneCount > 0 ? 'text-red-400' : 'text-gray-400'}>
          Phone: {phoneCount > 0 ? 'YES' : 'no'}
        </span>
        <span className={rollingScore > 0.5 ? 'text-red-400' : 'text-green-400'}>
          Score: {rollingScore.toFixed(2)}
        </span>
        <span className="text-gray-500">
          Thr: {Math.round(sensitivity * 100)}%
        </span>
      </div>
    </div>
  );
}
