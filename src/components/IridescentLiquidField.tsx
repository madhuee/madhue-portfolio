import React, { useEffect, useRef } from 'react';

interface WaterPlume {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  stretch: number;
  radius: number;
  maxRadius: number;
  hue: number;
  hueDrift: number;
  life: number;
  maxLife: number;
  peakAlpha: number;
  swirlSign: number;
  swirlPhase: number;
  kind: 'ribbon' | 'caustic' | 'ripple';
}

/**
 * Majestic, water-like iridescent liquid surface wake that follows mouse movement
 * and surface taps like dragging a ladle across pearlescent opalescent water on pure white.
 *
 * Uses a half-resolution GPU-feathered 2D canvas with elongated curl-advected spectral
 * ribbons, secondary prismatic caustics, and multi-ring water ripples.
 * Runs an on-demand rAF loop (0% idle CPU when the pointer rests).
 */
export const IridescentLiquidField: React.FC = React.memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Skip heavy full-screen blur wake layer on touch-primary phones to keep mobile 60fps smooth
    if (window.matchMedia?.('(hover: none) and (pointer: coarse)').matches) {
      canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // 0.5x canvas scaled up + soft CSS feathering = velvety liquid gradients at locked 60fps
    const SCALE = 0.5;
    let width = Math.max(1, Math.round(window.innerWidth * SCALE));
    let height = Math.max(1, Math.round(window.innerHeight * SCALE));
    canvas.width = width;
    canvas.height = height;
    canvas.style.opacity = '0';

    const plumes: WaterPlume[] = [];
    const MAX_PLUMES = 92;

    const pointer = {
      active: false,
      tx: 0,
      ty: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      lastSpawnX: 0,
      lastSpawnY: 0,
      huePhase: 215,
      lastMoveAt: 0,
      smoothAngle: 0,
    };

    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;

    // Mother-of-pearl / soap-film aquatic spectrum: cerulean aqua, periwinkle, violet mist, rose pearl, warm champagne gold, seafoam mint
    const PEARL_SPECTRUM = [194, 228, 276, 324, 38, 166, 252, 304];

    const samplePearlHue = (offset: number) => {
      const f = ((pointer.huePhase / 40 + offset) % PEARL_SPECTRUM.length + PEARL_SPECTRUM.length) % PEARL_SPECTRUM.length;
      const i0 = Math.floor(f);
      const i1 = (i0 + 1) % PEARL_SPECTRUM.length;
      const frac = f - i0;
      const h0 = PEARL_SPECTRUM[i0];
      const h1 = PEARL_SPECTRUM[i1];
      let diff = h1 - h0;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      return (h0 + diff * frac + Math.sin(elapsed * 0.8 + offset) * 14 + 360) % 360;
    };

    const pushPlume = (p: WaterPlume) => {
      if (plumes.length >= MAX_PLUMES) {
        plumes.shift();
      }
      plumes.push(p);
    };

    const spawnWaterWake = (x: number, y: number, vx: number, vy: number, speed: number) => {
      const speedNorm = Math.min(1, speed / 30);
      const motionAngle = Math.atan2(vy, vx);
      const angleDiff = Math.atan2(
        Math.sin(motionAngle - pointer.smoothAngle),
        Math.cos(motionAngle - pointer.smoothAngle)
      );
      pointer.smoothAngle += angleDiff * 0.35;

      const baseR = (42 + speedNorm * 34) * SCALE;
      const primaryHue = samplePearlHue(motionAngle * 0.45);
      const perpX = -Math.sin(pointer.smoothAngle);
      const perpY = Math.cos(pointer.smoothAngle);

      pushPlume({
        x: x * SCALE,
        y: y * SCALE,
        vx: vx * SCALE * 0.24,
        vy: vy * SCALE * 0.24,
        angle: pointer.smoothAngle,
        stretch: 1.45 + speedNorm * 0.75,
        radius: baseR * 0.62,
        maxRadius: baseR * (2.05 + speedNorm * 0.6),
        hue: primaryHue,
        hueDrift: 56 + speedNorm * 28,
        life: 0,
        maxLife: 1.45 + speedNorm * 0.55,
        peakAlpha: 0.165 + speedNorm * 0.06,
        swirlSign: Math.sin(elapsed * 2.1 + x * 0.01) >= 0 ? 1 : -1,
        swirlPhase: elapsed * 1.3 + primaryHue * 0.02,
        kind: 'ribbon',
      });

      if (plumes.length < MAX_PLUMES - 3) {
        const sideOffset = (10 + speedNorm * 14) * SCALE * (Math.sin(elapsed * 3.2) >= 0 ? 1 : -1);
        pushPlume({
          x: (x - vx * 0.28) * SCALE + perpX * sideOffset,
          y: (y - vy * 0.28) * SCALE + perpY * sideOffset,
          vx: vx * SCALE * 0.14 + perpX * 0.16,
          vy: vy * SCALE * 0.14 + perpY * 0.16,
          angle: pointer.smoothAngle + 0.24,
          stretch: 1.35 + speedNorm * 0.5,
          radius: baseR * 0.46,
          maxRadius: baseR * (2.25 + speedNorm * 0.4),
          hue: (primaryHue + 68) % 360,
          hueDrift: -48,
          life: 0,
          maxLife: 1.65 + speedNorm * 0.45,
          peakAlpha: 0.125 + speedNorm * 0.045,
          swirlSign: -1,
          swirlPhase: elapsed * 1.7 + 1.8,
          kind: 'caustic',
        });
      }

      if (speed > 8 && plumes.length < MAX_PLUMES - 2) {
        pushPlume({
          x: (x - vx * 0.55) * SCALE - perpX * 8 * SCALE,
          y: (y - vy * 0.55) * SCALE - perpY * 8 * SCALE,
          vx: vx * SCALE * 0.09,
          vy: vy * SCALE * 0.09,
          angle: pointer.smoothAngle - 0.18,
          stretch: 1.25,
          radius: baseR * 0.42,
          maxRadius: baseR * 2.1,
          hue: (primaryHue + 138) % 360,
          hueDrift: 38,
          life: 0,
          maxLife: 1.55,
          peakAlpha: 0.095,
          swirlSign: 1,
          swirlPhase: elapsed * 2.0 + 3.1,
          kind: 'caustic',
        });
      }
    };

    const spawnWaterTapRipples = (clientX: number, clientY: number) => {
      const cx = clientX * SCALE;
      const cy = clientY * SCALE;
      const baseHue = samplePearlHue(1.2);

      for (let k = 0; k < 3; k++) {
        pushPlume({
          x: cx + (k - 1) * 3,
          y: cy + (k === 1 ? -3 : 2),
          vx: 0,
          vy: 0,
          angle: k * 0.6,
          stretch: 1.06 + k * 0.04,
          radius: (18 + k * 12) * SCALE,
          maxRadius: (132 + k * 42) * SCALE,
          hue: (baseHue + k * 54) % 360,
          hueDrift: 64 - k * 14,
          life: 0,
          maxLife: 1.35 + k * 0.28,
          peakAlpha: k === 0 ? 0.22 : k === 1 ? 0.15 : 0.1,
          swirlSign: k % 2 === 0 ? 1 : -1,
          swirlPhase: k * 1.4,
          kind: 'ripple',
        });
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.04);
      lastTime = now;
      elapsed += dt;

      if (pointer.active) {
        const dx = pointer.tx - pointer.x;
        const dy = pointer.ty - pointer.y;
        const follow = 1 - Math.exp(-dt * 16.5);
        const nextX = pointer.x + dx * follow;
        const nextY = pointer.y + dy * follow;
        pointer.vx = (nextX - pointer.x) / Math.max(dt * 60, 0.2);
        pointer.vy = (nextY - pointer.y) / Math.max(dt * 60, 0.2);
        pointer.x = nextX;
        pointer.y = nextY;

        const distSinceSpawn = Math.hypot(
          pointer.x - pointer.lastSpawnX,
          pointer.y - pointer.lastSpawnY
        );
        const speed = Math.hypot(pointer.vx, pointer.vy);

        if (distSinceSpawn >= 12) {
          const steps = Math.min(5, Math.max(1, Math.floor(distSinceSpawn / 16)));
          for (let s = 1; s <= steps; s++) {
            const f = s / steps;
            const ix = pointer.lastSpawnX + (pointer.x - pointer.lastSpawnX) * f;
            const iy = pointer.lastSpawnY + (pointer.y - pointer.lastSpawnY) * f;
            pointer.huePhase = (pointer.huePhase + 2.6) % 360;
            spawnWaterWake(ix, iy, pointer.vx, pointer.vy, speed);
          }
          pointer.lastSpawnX = pointer.x;
          pointer.lastSpawnY = pointer.y;
        }
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = plumes.length - 1; i >= 0; i--) {
        const p = plumes[i];
        p.life += dt;
        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          plumes.splice(i, 1);
          continue;
        }

        const damp = Math.exp(-dt * 2.15);
        p.vx *= damp;
        p.vy *= damp;
        const curlTheta = elapsed * 1.15 + p.swirlPhase + progress * 2.4;
        const curlStrength = p.kind === 'ripple' ? 0.08 : 0.28;
        p.x += p.vx + Math.cos(curlTheta) * curlStrength * p.swirlSign;
        p.y += p.vy + Math.sin(curlTheta * 0.9) * curlStrength * p.swirlSign;
        p.angle += 0.004 * p.swirlSign;

        const easeOut = 1 - Math.pow(1 - progress, 2.35);
        const r = p.radius + (p.maxRadius - p.radius) * easeOut;

        const fadeIn = Math.min(1, progress / 0.14);
        const fadeOut = Math.pow(1 - progress, 1.75);
        const alpha = p.peakAlpha * fadeIn * fadeOut;
        if (alpha < 0.002 || r < 1) continue;

        const h1 = (p.hue + progress * p.hueDrift + 360) % 360;
        const h2 = (h1 + 42) % 360;
        const h3 = (h1 + 98) % 360;
        const h4 = (h1 + 152) % 360;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(p.stretch, 1);

        const grad = ctx.createRadialGradient(
          0,
          0,
          r * (p.kind === 'ripple' ? 0.26 : 0.03),
          0,
          0,
          r
        );

        if (p.kind === 'ripple') {
          grad.addColorStop(0, `hsla(${h1}, 88%, 84%, ${(alpha * 0.12).toFixed(4)})`);
          grad.addColorStop(0.38, `hsla(${h2}, 94%, 76%, ${(alpha * 0.88).toFixed(4)})`);
          grad.addColorStop(0.64, `hsla(${h3}, 92%, 78%, ${(alpha * 0.65).toFixed(4)})`);
          grad.addColorStop(0.84, `hsla(${h4}, 90%, 84%, ${(alpha * 0.24).toFixed(4)})`);
          grad.addColorStop(1, `hsla(${h4}, 85%, 96%, 0)`);
        } else if (p.kind === 'ribbon') {
          grad.addColorStop(0, `hsla(${h1}, 95%, 74%, ${alpha.toFixed(4)})`);
          grad.addColorStop(0.32, `hsla(${h2}, 93%, 76%, ${(alpha * 0.78).toFixed(4)})`);
          grad.addColorStop(0.62, `hsla(${h3}, 90%, 81%, ${(alpha * 0.36).toFixed(4)})`);
          grad.addColorStop(0.84, `hsla(${h4}, 88%, 88%, ${(alpha * 0.12).toFixed(4)})`);
          grad.addColorStop(1, `hsla(${h4}, 85%, 97%, 0)`);
        } else {
          grad.addColorStop(0, `hsla(${h2}, 94%, 78%, ${(alpha * 0.85).toFixed(4)})`);
          grad.addColorStop(0.45, `hsla(${h3}, 92%, 80%, ${(alpha * 0.56).toFixed(4)})`);
          grad.addColorStop(0.76, `hsla(${h4}, 88%, 86%, ${(alpha * 0.2).toFixed(4)})`);
          grad.addColorStop(1, `hsla(${h4}, 85%, 97%, 0)`);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const idleMs = now - pointer.lastMoveAt;
      if (pointer.active && idleMs < 760) {
        const restFade = Math.max(0, 1 - idleMs / 760);
        const cx = pointer.x * SCALE;
        const cy = pointer.y * SCALE;
        const cr = 68 * SCALE;
        const hA = samplePearlHue(elapsed * 0.35);
        const hB = (hA + 62) % 360;
        const hC = (hA + 128) % 360;
        const a = 0.135 * restFade * restFade;

        const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        aura.addColorStop(0, `hsla(${hA}, 95%, 76%, ${a.toFixed(4)})`);
        aura.addColorStop(0.42, `hsla(${hB}, 92%, 79%, ${(a * 0.62).toFixed(4)})`);
        aura.addColorStop(0.74, `hsla(${hC}, 90%, 84%, ${(a * 0.24).toFixed(4)})`);
        aura.addColorStop(1, `hsla(${hC}, 85%, 97%, 0)`);

        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }

      const pointerStillMoving =
        pointer.active &&
        (idleMs < 780 || Math.hypot(pointer.tx - pointer.x, pointer.ty - pointer.y) > 0.5);

      if (plumes.length > 0 || pointerStillMoving) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
        canvas.style.opacity = '0';
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      canvas.style.opacity = '1';
      if (rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.lastSpawnX = e.clientX;
        pointer.lastSpawnY = e.clientY;
      }
      pointer.active = true;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.lastMoveAt = now;
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.huePhase = (pointer.huePhase + 28) % 360;
      spawnWaterTapRipples(e.clientX, e.clientY);
      ensureLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onResize = () => {
      width = Math.max(1, Math.round(window.innerWidth * SCALE));
      height = Math.max(1, Math.round(window.innerHeight * SCALE));
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-[5] pointer-events-none select-none blur-[22px] saturate-[1.18]"
    />
  );
});
