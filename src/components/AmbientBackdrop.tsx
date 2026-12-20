import React, { useEffect, useRef } from 'react';

interface AmbientBackdropProps {
  paused?: boolean;
}

interface MeshOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rRatio: number;
  color: string;
  alpha: number;
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  shape: 'dot' | 'ring' | 'diamond' | 'plus';
  color: string;
  alpha: number;
  angle: number;
  spin: number;
  phase: number;
}

const PARTICLE_COLORS = ['#4A0E78', '#FFA800', '#8C929E', '#B4BCC9', '#D69F2E'];

const ORB_SPECS: Array<{
  x: number;
  y: number;
  vx: number;
  vy: number;
  rRatio: number;
  color: string;
  alpha: number;
}> = [
  { x: 0.16, y: 0.24, vx: 0.008, vy: 0.005, rRatio: 0.34, color: '#FFA800', alpha: 0.048 },
  { x: 0.84, y: 0.72, vx: -0.007, vy: -0.006, rRatio: 0.38, color: '#4A0E78', alpha: 0.042 },
  { x: 0.52, y: 0.14, vx: -0.005, vy: 0.007, rRatio: 0.3, color: '#B7C0CE', alpha: 0.075 },
  { x: 0.28, y: 0.82, vx: 0.006, vy: -0.004, rRatio: 0.28, color: '#E8BFD6', alpha: 0.046 },
];

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Gentle pointer parallax target
    let pointerX = vw * 0.5;
    let pointerY = vh * 0.5;
    let smoothPx = pointerX;
    let smoothPy = pointerY;
    let pointerActive = false;

    let orbs: MeshOrb[] = [];
    let particles: Particle[] = [];

    const seedScene = () => {
      const isPhone = vw < 640;
      const count = isPhone ? 15 : 32;

      orbs = ORB_SPECS.map((s, idx) => ({
        x: s.x * vw,
        y: s.y * vh,
        vx: s.vx * Math.min(vw, 1200) * 0.04,
        vy: s.vy * Math.min(vh, 900) * 0.04,
        rRatio: s.rRatio,
        color: s.color,
        alpha: s.alpha,
        phase: idx * 1.7,
      }));

      particles = Array.from({ length: count }, (_, i) => {
        const shapeRoll = i % 10;
        const shape: Particle['shape'] =
          shapeRoll === 0
            ? 'ring'
            : shapeRoll === 4
            ? 'diamond'
            : shapeRoll === 7
            ? 'plus'
            : 'dot';
        const color = PARTICLE_COLORS[i % PARTICLE_COLORS.length];
        const baseAlpha =
          shape === 'dot'
            ? 0.14 + Math.random() * 0.14
            : 0.1 + Math.random() * 0.1;
        return {
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: (Math.random() - 0.5) * (isPhone ? 9 : 13),
          vy: (Math.random() - 0.5) * (isPhone ? 9 : 13),
          size:
            shape === 'dot'
              ? 1.5 + Math.random() * 2.2
              : shape === 'ring'
              ? 4.2 + Math.random() * 3.8
              : 3.4 + Math.random() * 2.4,
          shape,
          color,
          alpha: baseAlpha,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedScene();
    };

    const drawFrame = (dt: number) => {
      elapsed += dt;
      ctx.clearRect(0, 0, vw, vh);

      // Ease pointer position for whisper-soft ambient parallax
      smoothPx += (pointerX - smoothPx) * Math.min(1, dt * 3);
      smoothPy += (pointerY - smoothPy) * Math.min(1, dt * 3);
      const offsetX = pointerActive ? ((smoothPx / vw) - 0.5) * 18 : 0;
      const offsetY = pointerActive ? ((smoothPy / vh) - 0.5) * 14 : 0;

      // 1. Ultra-soft drifting radial mesh shapes so white background has gentle depth
      const maxDim = Math.max(vw, vh);
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        orb.x += orb.vx * dt + Math.sin(elapsed * 0.22 + orb.phase) * 0.14;
        orb.y += orb.vy * dt + Math.cos(elapsed * 0.19 + orb.phase) * 0.14;

        const r = maxDim * orb.rRatio;
        if (orb.x < -r * 0.35 || orb.x > vw + r * 0.35) orb.vx *= -1;
        if (orb.y < -r * 0.35 || orb.y > vh + r * 0.35) orb.vy *= -1;

        const px = orb.x + offsetX * (i % 2 === 0 ? 0.8 : -0.6);
        const py = orb.y + offsetY * (i % 2 === 0 ? 0.8 : -0.6);
        const breath = 1 + Math.sin(elapsed * 0.3 + orb.phase) * 0.06;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, r * breath);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(0.55, orb.color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.save();
        ctx.globalAlpha = orb.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r * breath, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Update floating particles with gentle wrap-around margins
      const pad = 28;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(elapsed * 0.4 + p.phase) * 2.5) * dt;
        p.y += (p.vy + Math.cos(elapsed * 0.36 + p.phase) * 2.5) * dt;
        p.angle += p.spin * dt;

        if (p.x < -pad) p.x = vw + pad;
        else if (p.x > vw + pad) p.x = -pad;
        if (p.y < -pad) p.y = vh + pad;
        else if (p.y > vh + pad) p.y = -pad;
      }

      // 3. Delicate mesh network lines linking nearby particles
      const linkDist = vw < 640 ? 112 : 162;
      const linkDistSq = linkDist * linkDist;
      ctx.lineWidth = 0.7;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        const ax = a.x + offsetX * 0.35;
        const ay = a.y + offsetY * 0.35;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const bx = b.x + offsetX * 0.35;
          const by = b.y + offsetY * 0.35;
          const dx = ax - bx;
          const dy = ay - by;
          const dSq = dx * dx + dy * dy;
          if (dSq > linkDistSq) continue;
          const dist = Math.sqrt(dSq);
          const fade = 1 - dist / linkDist;
          ctx.strokeStyle = `rgba(74, 14, 120, ${(fade * fade * 0.095).toFixed(4)})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      // 4. Subtle micro particles & delicate moving geometric marks
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const px = p.x + offsetX * 0.35;
        const py = p.y + offsetY * 0.35;
        const pulse = 0.85 + 0.15 * Math.sin(elapsed * 0.9 + p.phase);

        ctx.save();
        ctx.globalAlpha = p.alpha * pulse;
        ctx.translate(px, py);

        if (p.shape === 'dot') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ring') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.shape === 'diamond') {
          ctx.rotate(p.angle);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s, 0);
          ctx.closePath();
          ctx.stroke();
        } else {
          ctx.rotate(p.angle);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.05;
          ctx.lineCap = 'round';
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.lineTo(s, 0);
          ctx.moveTo(0, -s);
          ctx.lineTo(0, s);
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (pausedRef.current || document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    resize();
    drawFrame(0);

    window.addEventListener('resize', resize, { passive: true });
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[4] pointer-events-none select-none"
    />
  );
};
