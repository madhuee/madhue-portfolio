import React, { useEffect, useRef } from 'react';

/**
 * Subtle, slow-roaming hand-drawn honeybee floating gently across all views.
 * Purely decorative (pointer-events-none, aria-hidden) and respects prefers-reduced-motion.
 */
export const AmbientHoneybee: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
  const beeWrapRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (hidden) return;
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let rafId = 0;
    const startTime = performance.now();
    // Randomize initial phase slightly so visits feel organic
    const phase = 1.4;
    const points: Array<{ x: number; y: number }> = [];
    const maxTrailPoints = 20;
    let lastTrailSample = 0;

    // Gentle wandering figure-eight/Lissajous path across viewport
    const getPos = (sec: number, w: number, h: number) => {
      const marginX = Math.min(80, w * 0.1);
      const marginY = Math.min(90, h * 0.12);
      const usableW = Math.max(120, w - marginX * 2);
      const usableH = Math.max(120, h - marginY * 2);

      // Very slow calm frequencies (~45s horizontal, ~36s vertical drift)
      const nx =
        0.5 +
        0.34 * Math.sin(sec * 0.115 + phase) +
        0.11 * Math.cos(sec * 0.068 + 0.7);
      const ny =
        0.48 +
        0.29 * Math.sin(sec * 0.148 + 0.4) +
        0.11 * Math.sin(sec * 0.082 + 2.1);

      return {
        x: marginX + Math.min(1, Math.max(0, nx)) * usableW,
        y: marginY + Math.min(1, Math.max(0, ny)) * usableH,
      };
    };

    const tick = (now: number) => {
      const el = beeWrapRef.current;
      if (el) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const sec = (now - startTime) * 0.001;
        const p = getPos(sec, w, h);
        const pAhead = getPos(sec + 0.35, w, h);
        const dx = pAhead.x - p.x;
        const dy = pAhead.y - p.y;

        // Flip smoothly depending on horizontal travel direction & tilt gently along path
        const facingLeft = dx < -0.2;
        const rawPitch = Math.atan2(dy, Math.abs(dx) + 0.001) * (180 / Math.PI);
        const pitch = Math.max(-18, Math.min(18, rawPitch * 0.55));
        // Subtle vertical bobbing
        const bob = Math.sin(sec * 3.1) * 3.2;

        el.style.transform = `translate3d(${(p.x - 16).toFixed(1)}px, ${(p.y - 14 + bob).toFixed(1)}px, 0) scaleX(${facingLeft ? -1 : 1}) rotate(${pitch.toFixed(1)}deg)`;

        if (trailRef.current && now - lastTrailSample > 140) {
          lastTrailSample = now;
          points.push({ x: p.x, y: p.y + bob });
          if (points.length > maxTrailPoints) points.shift();
          if (points.length > 1) {
            const d = points
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
              .join(' ');
            trailRef.current.setAttribute('d', d);
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[48] pointer-events-none overflow-hidden select-none"
    >
      {/* Very faint dashed flight wake */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.16]">
        <path
          ref={trailRef}
          fill="none"
          stroke="#111111"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray="2 7"
        />
      </svg>

      {/* Small subtle hand-drawn honeybee matching the portfolio's signature doodle style */}
      <div
        ref={beeWrapRef}
        className="absolute left-0 top-0 will-change-transform opacity-[0.58] drop-shadow-[0_2px_6px_rgba(17,17,17,0.12)]"
        style={{ transform: 'translate3d(-60px, -60px, 0)' }}
      >
        <svg
          width="30"
          height="26"
          viewBox="24 6 38 34"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Fluttering translucent wings */}
          <ellipse
            cx="39"
            cy="18"
            rx="6.2"
            ry="8.8"
            transform="rotate(-18 39 18)"
            fill="#FFFFFF"
            fillOpacity="0.9"
            stroke="#111111"
            strokeWidth="1.6"
            className="bee-wing-buzz"
          />
          <ellipse
            cx="47"
            cy="19"
            rx="5.4"
            ry="7.6"
            transform="rotate(14 47 19)"
            fill="#FFFDF5"
            fillOpacity="0.86"
            stroke="#111111"
            strokeWidth="1.5"
            className="bee-wing-buzz"
          />
          {/* Chubby amber-yellow honeybee body */}
          <ellipse
            cx="43"
            cy="29"
            rx="10.5"
            ry="7.8"
            transform="rotate(-8 43 29)"
            fill="#FFD400"
            stroke="#111111"
            strokeWidth="1.8"
          />
          {/* Honeybee ink stripes */}
          <path
            d="M39.5 22.3 C38.3 26.5, 38.8 31.5, 40.8 35.8"
            stroke="#111111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M45 21.8 C44.2 26.4, 44.6 31.2, 46.2 35.2"
            stroke="#111111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Little stinger */}
          <path d="M32.6 30.2 L29 31.2 L33 28.4" fill="#111111" />
          {/* Eye dot & antenna */}
          <circle cx="50.2" cy="27.2" r="1.35" fill="#111111" />
          <path
            d="M50.5 23.2 C52 19.5, 54.5 18.8, 55.6 19.6"
            stroke="#111111"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="55.8" cy="19.6" r="1.2" fill="#111111" />
        </svg>
      </div>
    </div>
  );
};
