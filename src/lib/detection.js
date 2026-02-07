import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

let modelPromise = null;

/**
 * Lazily load the COCO-SSD model with the full mobilenet_v2 base.
 * More accurate than lite_mobilenet_v2 (~5MB vs ~2MB), loads once.
 */
export function loadModel() {
  if (!modelPromise) {
    modelPromise = cocoSsd.load({ base: 'mobilenet_v2' });
  }
  return modelPromise;
}

/**
 * Run detection on a video element and return all predictions.
 * Uses a moderate internal threshold (0.3) — low enough to catch phones
 * that COCO-SSD is uncertain about, high enough to filter ghost objects.
 * @param {HTMLVideoElement} videoEl
 * @param {cocoSsd.ObjectDetection} model
 * @returns {Promise<Array>} raw COCO-SSD predictions
 */
export async function detectAll(videoEl, model) {
  if (!videoEl || videoEl.readyState < 2) return [];
  return model.detect(videoEl, 20, 0.3);
}

// COCO-SSD often misclassifies phones as "remote" or "book"
const PHONE_CLASSES = new Set(['cell phone', 'remote', 'book']);

/**
 * Check if any prediction matches a phone-like object above the threshold.
 * Also returns the best confidence and matched class for debug view.
 */
export function phoneScore(predictions, minScore = 0.4) {
  let best = 0;
  let matchedClass = null;
  for (const p of predictions) {
    if (PHONE_CLASSES.has(p.class) && p.score > best) {
      best = p.score;
      matchedClass = p.class;
    }
  }
  return { detected: best >= minScore, confidence: best, matchedClass };
}

/**
 * Rolling distraction score with temporal hysteresis.
 *
 * Instead of hard 0/1, when a phone disappears the score decays gradually.
 * This handles brief occlusions (phone tilted, partially out of frame,
 * hand blocking it) without losing the detection state.
 *
 * - Phone detected  → push 1.0
 * - Phone absent but was seen within last `stickyCycles` → push decay value
 * - Phone absent and stale → push 0
 */
export class RollingScore {
  constructor(windowSize = 8, stickyCycles = 3) {
    this.windowSize = windowSize;
    this.stickyCycles = stickyCycles;
    this.readings = [];
    this.cyclesSinceLastSeen = Infinity;
  }

  push(detected) {
    if (detected) {
      this.cyclesSinceLastSeen = 0;
      this.readings.push(1);
    } else {
      this.cyclesSinceLastSeen++;
      if (this.cyclesSinceLastSeen <= this.stickyCycles) {
        // Decay: closer to last detection → higher residual value
        const decay = 0.6 * (1 - this.cyclesSinceLastSeen / (this.stickyCycles + 1));
        this.readings.push(decay);
      } else {
        this.readings.push(0);
      }
    }

    if (this.readings.length > this.windowSize) {
      this.readings.shift();
    }
  }

  get score() {
    if (this.readings.length === 0) return 0;
    return this.readings.reduce((a, b) => a + b, 0) / this.readings.length;
  }

  reset() {
    this.readings = [];
    this.cyclesSinceLastSeen = Infinity;
  }
}
