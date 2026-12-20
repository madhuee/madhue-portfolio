export interface DiscreteWheelOptions {
  /** Accumulated wheel delta required to fire a step (default: 18) */
  threshold?: number;
  /** Minimum ms after a step before another discrete gesture can fire (default: 280) */
  cooldownMs?: number;
  /** Silence gap in ms indicating trackpad inertia / wheel gesture ended (default: 120) */
  streamPauseMs?: number;
}

export interface DiscreteWheelController {
  consume: (delta: number, now?: number) => -1 | 0 | 1;
  reset: () => void;
}

/**
 * Normalizes WheelEvent delta across pixel (mode 0), line (mode 1), and page (mode 2) units.
 */
export function normalizeWheelDelta(e: WheelEvent, preferHorizontal = false): number {
  const raw =
    preferHorizontal && Math.abs(e.deltaX) > Math.abs(e.deltaY)
      ? e.deltaX
      : Math.abs(e.deltaY) >= Math.abs(e.deltaX)
      ? e.deltaY
      : e.deltaX;

  if (e.deltaMode === 1) return raw * 18; // DOM_DELTA_LINE
  if (e.deltaMode === 2) return raw * 260; // DOM_DELTA_PAGE
  return raw;
}

/**
 * Normalizes mouse-wheel ticks and trackpad streams so every intentional scroll
 * responds smoothly (1 step per scroll/flick) while absorbing decaying inertia tails.
 */
export function createDiscreteWheelController(
  options: DiscreteWheelOptions = {}
): DiscreteWheelController {
  const threshold = options.threshold ?? 18;
  const cooldownMs = options.cooldownMs ?? 280;
  const streamPauseMs = options.streamPauseMs ?? 120;

  let accum = 0;
  let lastEventAt = 0;
  let lastTriggerAt = -Infinity;
  let lockedDir: -1 | 0 | 1 = 0;
  let awaitingStreamEnd = false;
  let prevAbsDelta = 0;
  let tailMinAbs = Infinity;

  const reset = () => {
    accum = 0;
    lastEventAt = 0;
    lastTriggerAt = -Infinity;
    lockedDir = 0;
    awaitingStreamEnd = false;
    prevAbsDelta = 0;
    tailMinAbs = Infinity;
  };

  const consume = (delta: number, now = performance.now()): -1 | 0 | 1 => {
    const absDelta = Math.abs(delta);
    if (absDelta < 0.8) return 0;

    const dir: -1 | 1 = delta > 0 ? 1 : -1;
    const gap = now - lastEventAt;

    // A genuine pause between events means the previous flick/inertia finished cleanly
    if (lastEventAt > 0 && gap > streamPauseMs) {
      accum = 0;
      awaitingStreamEnd = false;
      lockedDir = 0;
      tailMinAbs = Infinity;
    }

    // Reversing direction immediately unlocks the stream so scrolling back feels instant
    if (lockedDir !== 0 && dir !== lockedDir && absDelta >= 6) {
      accum = 0;
      awaitingStreamEnd = false;
      lockedDir = 0;
      tailMinAbs = Infinity;
    }

    lastEventAt = now;

    // Absorb decaying momentum/inertia from the same flick, while allowing deliberate fresh flicks
    // or steady sustained two-finger scrolling once cooldown has elapsed
    if (awaitingStreamEnd) {
      tailMinAbs = Math.min(tailMinAbs, absDelta);
      const pastCooldown = now - lastTriggerAt >= cooldownMs;
      const isFreshFlick =
        pastCooldown &&
        absDelta >= 22 &&
        (absDelta > tailMinAbs * 1.65 || (gap > 45 && absDelta > prevAbsDelta * 1.35));
      const isSustainedScroll =
        now - lastTriggerAt >= cooldownMs + 80 &&
        absDelta >= 14 &&
        absDelta >= prevAbsDelta * 0.94;

      prevAbsDelta = absDelta;
      if (!isFreshFlick && !isSustainedScroll) {
        accum = 0;
        return 0;
      }
      awaitingStreamEnd = false;
      lockedDir = 0;
    }

    if (now - lastTriggerAt < cooldownMs) {
      accum = 0;
      prevAbsDelta = absDelta;
      return 0;
    }

    if ((accum > 0 && dir < 0) || (accum < 0 && dir > 0)) {
      accum = 0;
    }
    accum += delta;
    prevAbsDelta = absDelta;

    if (Math.abs(accum) >= threshold) {
      const stepDir: -1 | 1 = accum > 0 ? 1 : -1;
      accum = 0;
      lastTriggerAt = now;
      lockedDir = stepDir;
      awaitingStreamEnd = true;
      tailMinAbs = absDelta;
      return stepDir;
    }

    return 0;
  };

  return { consume, reset };
}
