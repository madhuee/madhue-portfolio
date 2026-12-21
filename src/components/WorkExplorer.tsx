import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { BRANDS } from '../data/portfolioData';
import { BrandItem, MediaSlide, ProjectItem } from '../types/portfolio';
import { HoverCarouselTile } from './SlideVisual';
import { IridescentLiquidField } from './IridescentLiquidField';
import { createDiscreteWheelController, normalizeWheelDelta } from '../utils/discreteWheel';
import { isPortraitTabletViewport, isVerticalLayoutViewport } from '../utils/viewport';

interface WorkExplorerProps {
  open: boolean;
  brands?: BrandItem[];
  projects: ProjectItem[];
  avatarSrc?: string;
  onOpenCaseStudy: (brandId: string) => void;
  onShowcaseScrolled?: () => void;
  onClose: () => void;
}

interface CaseItem {
  brand: BrandItem;
  index: number;
  slides: MediaSlide[];
}

/** Minimal hand-drawn studio doodles drifting gently in open margins */
const MarginDoodle: React.FC<{
  kind: 'sparkle' | 'plane' | 'coffee' | 'spiral' | 'nervous-fingers' | 'bolt' | 'scribble-arrow';
  className?: string;
}> = ({ kind, className = '' }) => {
  switch (kind) {
    case 'sparkle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M32 10 C33 23, 41 31, 54 32 C41 33, 33 41, 32 54 C31 41, 23 33, 10 32 C23 31, 31 23, 32 10 Z"
            stroke="#FFAE00"
            strokeWidth="2.1"
            strokeLinejoin="round"
            fill="#FFF3B0"
            fillOpacity="0.6"
          />
          <circle cx="51" cy="15" r="2.2" fill="#111111" fillOpacity="0.3" />
        </svg>
      );
    case 'plane':
      return (
        <svg viewBox="0 0 110 68" fill="none" aria-hidden="true" className={className}>
          <path
            d="M10 50 C24 56, 34 36, 22 32 C12 29, 18 48, 42 42"
            stroke="#FFAE00"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 5"
          />
          <path
            d="M48 34 L96 14 L73 49 L62 38 Z"
            stroke="#111111"
            strokeOpacity="0.38"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M96 14 L62 38 L63 50 L70 43"
            stroke="#111111"
            strokeOpacity="0.38"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path
            d="M20 35 H54 V54 C54 62 47 68 37 68 C27 68 20 62 20 54 Z"
            stroke="#111111"
            strokeOpacity="0.38"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M54 40 H60 C65 40 67 44 67 48 C67 52 64 55 59 55 H54"
            stroke="#111111"
            strokeOpacity="0.38"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M31 27 C29 21, 34 18, 32 12" stroke="#FFAE00" strokeWidth="2" strokeLinecap="round" />
          <path d="M43 26 C41 20, 46 17, 44 11" stroke="#FFAE00" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'spiral':
      return (
        <svg viewBox="0 0 80 46" fill="none" aria-hidden="true" className={className}>
          <path
            d="M8 32 C18 14, 34 14, 34 24 C34 34, 22 34, 26 22 C30 11, 52 10, 72 26"
            stroke="#FFAE00"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 48 56" fill="none" aria-hidden="true" className={className}>
          <path
            d="M27 6 L11 29 H23 L19 50 L37 25 H25 Z"
            fill="#FFF3B0"
            fillOpacity="0.7"
            stroke="#FFAE00"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'scribble-arrow':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className={className}>
          <path
            d="M8 8 C16 26, 30 34, 46 31"
            stroke="#FFAE00"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <path
            d="M39 24 L48 31 L40 38"
            stroke="#111111"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'nervous-fingers':
      return (
        <svg viewBox="0 0 132 58" fill="none" aria-hidden="true" className={className}>
          {/* Nervous fidget motion ticks & tiny shy blush/sweat */}
          <path d="M58 10 C60 14, 60 17, 58 20" stroke="#FFAE00" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M74 10 C72 14, 72 17, 74 20" stroke="#FFAE00" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M66 5 L66 11" stroke="#FFAE00" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M55 44 C57 40, 58 40, 60 44" stroke="#111111" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M72 44 C74 40, 75 40, 77 44" stroke="#111111" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />

          {/* Left shy hand pointing right */}
          <path
            d="M8 31 C11 24, 19 22, 27 23 L48 25 C54 25.5, 58 26.5, 61 28.5 C58 31, 53 31.5, 47 31 L36 30.5"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27 23 C25 18.5, 31 16, 36 18.5 C40 20.5, 41 23, 39 25"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M36 31 C39 33, 38 36.5, 34 37 C29 37.5, 25 36.5, 22 36 C16 36, 11 35, 8 31"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 36.8 C36 38.5, 34 42, 29.5 41.8 C25 41.5, 21 39.5, 19 37"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Right shy hand pointing left */}
          <path
            d="M124 31 C121 24, 113 22, 105 23 L84 25 C78 25.5, 74 26.5, 71 28.5 C74 31, 79 31.5, 85 31 L96 30.5"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M105 23 C107 18.5, 101 16, 96 18.5 C92 20.5, 91 23, 93 25"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M96 31 C93 33, 94 36.5, 98 37 C103 37.5, 107 36.5, 110 36 C116 36, 121 35, 124 31"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M99 36.8 C96 38.5, 98 42, 102.5 41.8 C107 41.5, 111 39.5, 113 37"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Tiny nervous fingertip spark */}
          <circle cx="66" cy="28.5" r="2.2" fill="#FFAE00" />
        </svg>
      );
  }
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const SOUND_MUTE_STORAGE_KEY = 'hue_work_piano_muted';

// Warm ascending C Major Pentatonic frequencies (C4 -> G6) so sweeping across all 14 blades
// always sounds lush, consonant, and musical like a felt piano glissando.
const PIANO_NOTE_FREQS: readonly number[] = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
  1567.98,// G6
  1760.0, // A6
  2093.0, // C7
];

/**
 * 3-Stage Full-Width Interactive Work Gallery:
 * - Stage 0: Pure blank canvas with large intro heading, description, and scroll cue.
 * - Stage 1 (One scroll): All case study cards rise side-by-side spanning edge-to-edge,
 *   rotated sideways into sleek 3D blades that wiggle, tilt open, and peek reactively
 *   under the mouse cursor, paired with a "Scroll further" cue.
 * - Stage 2 (Second scroll): Blades tilt smoothly open flat next to each other, filling
 *   the full width with large full-bleed visuals and crisp brand wordmarks; hovering any
 *   panel smoothly expands it wide to showcase the big image, logo, and description.
 */
export const WorkExplorer: React.FC<WorkExplorerProps> = ({
  open,
  brands = BRANDS,
  projects,
  avatarSrc = '/assets/portfolio/orbit/frame_0.png?v=20261218',
  onOpenCaseStudy,
  onShowcaseScrolled,
  onClose,
}) => {
  const items: CaseItem[] = useMemo(() => {
    return brands.map((brand, idx) => {
      const brandWorks = projects.filter((p) => p.brandId === brand.id);
      const allSlides = brandWorks.flatMap((w) => w.media);
      const imageSlides = allSlides.filter(
        (s) =>
          s.kind !== 'brochure' &&
          s.kind !== 'comparison' &&
          s.kind !== 'video' &&
          s.kind !== 'video-group'
      );
      const baseSlides = imageSlides.length > 0 ? imageSlides : allSlides;
      const orderedSlides: MediaSlide[] = brand.headerImage
        ? [
            { id: `${brand.id}-hero-cover`, kind: 'image', src: brand.headerImage, caption: brand.name },
            ...baseSlides.filter((s) => s.src !== brand.headerImage),
          ]
        : baseSlides;
      const displaySlides = orderedSlides.slice(0, 5);
      return {
        brand,
        index: idx,
        slides:
          displaySlides.length > 0
            ? displaySlides
            : [{ id: `${brand.id}-cover`, caption: brand.name }],
      };
    });
  }, [brands, projects]);

  // Discrete stage state for UI cues & Stage 2 hover expansion (0 = Intro, 1 = Sideways Blades, 2 = Unfolded Gallery)
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? !isVerticalLayoutViewport(window.innerWidth, window.innerHeight)
      : true
  );
  const [isPortraitTablet, setIsPortraitTablet] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isPortraitTabletViewport(window.innerWidth, window.innerHeight)
      : false
  );
  const [soundMuted, setSoundMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const stageAreaRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const bladeRowRef = useRef<HTMLDivElement>(null);
  const introWrapRef = useRef<HTMLDivElement>(null);
  const introCueRef = useRef<HTMLDivElement>(null);
  const stage1CueRef = useRef<HTMLDivElement>(null);
  const card3DRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);

  // Lazy Web Audio felt-piano synthesizer refs
  const audioRef = useRef<{
    ctx: AudioContext | null;
    masterGain: GainNode | null;
    lastKeyIdx: number;
    lastNoteTime: number;
    muted: boolean;
  }>({
    ctx: null,
    masterGain: null,
    lastKeyIdx: -1,
    lastNoteTime: 0,
    muted: soundMuted,
  });

  // Sync mute state immediately to Web Audio master gain + localStorage
  useEffect(() => {
    audioRef.current.muted = soundMuted;
    try {
      window.localStorage.setItem(SOUND_MUTE_STORAGE_KEY, soundMuted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    const { ctx, masterGain } = audioRef.current;
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(soundMuted ? 0 : 0.4, now, 0.025);
    }
  }, [soundMuted]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioRef.current.ctx) {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(audioRef.current.muted ? 0 : 0.4, ctx.currentTime);

      compressor.connect(master);
      master.connect(ctx.destination);

      audioRef.current.ctx = ctx;
      audioRef.current.masterGain = master;
      // Store compressor as destination target via master input chain by connecting directly to compressor
      (master as unknown as { _in?: AudioNode })._in = compressor;
    }

    if (audioRef.current.ctx.state === 'suspended') {
      audioRef.current.ctx.resume().catch(() => {});
    }
    return audioRef.current.ctx;
  }, []);

  const playPianoKey = useCallback(
    (keyIndex: number) => {
      const a = audioRef.current;
      if (a.muted) return;
      const nowMs = performance.now();
      if (keyIndex === a.lastKeyIdx && nowMs - a.lastNoteTime < 140) return;
      if (nowMs - a.lastNoteTime < 28) return;

      const ctx = ensureAudioContext();
      if (!ctx || !a.masterGain) return;
      if (ctx.state !== 'running') return;

      a.lastKeyIdx = keyIndex;
      a.lastNoteTime = nowMs;

      const freq = PIANO_NOTE_FREQS[keyIndex % PIANO_NOTE_FREQS.length];
      const now = ctx.currentTime;
      const decaySec = Math.max(0.75, 1.32 - keyIndex * 0.036);

      // Warm felt-piano lowpass filter envelope
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(0.85, now);
      filter.frequency.setValueAtTime(Math.min(7200, freq * 4.4), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.45), now + 0.45);

      // Soft hammer-felt gain envelope
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.16, now + 0.011);
      noteGain.gain.exponentialRampToValueAtTime(0.055, now + 0.22);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

      // Fundamental warm triangle + soft sine overtone
      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.24, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * 0.55);

      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, now);
      const osc3Gain = ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.06, now);
      osc3Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      const inputNode =
        (a.masterGain as unknown as { _in?: AudioNode })._in || a.masterGain;

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      osc3.connect(osc3Gain);
      osc3Gain.connect(filter);

      filter.connect(noteGain);
      noteGain.connect(inputNode);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      const stopAt = now + decaySec + 0.04;
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      osc3.stop(stopAt);

      osc1.onended = () => {
        try {
          osc1.disconnect();
          osc2.disconnect();
          osc3.disconnect();
          osc2Gain.disconnect();
          osc3Gain.disconnect();
          filter.disconnect();
          noteGain.disconnect();
        } catch {
          // ignore cleanup errors
        }
      };
    },
    [ensureAudioContext]
  );

  // Clean up audio context on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
        audioRef.current.ctx = null;
        audioRef.current.masterGain = null;
      }
    };
  }, []);

  // Continuous 60fps physics & interactive mouse/touch state (0% idle CPU when settled)
  const physRef = useRef({
    targetStage: 0 as 0 | 1 | 2,
    currentP: 0, // 0 .. 2
    mouseNormX: 0.5,
    smoothMouseX: 0.5,
    mouseVelX: 0,
    smoothMouseVelX: 0,
    mouseNormY: 0.5,
    smoothMouseY: 0.5,
    mouseVelY: 0,
    smoothMouseVelY: 0,
    mouseActive: 0, // 0..1 smoothed presence over Stage 1 blades
    mouseInside: false,
    rafId: 0,
    lastTime: 0,
    wheelAccum: 0,
    lastWheelStepAt: 0,
    touchStartY: 0,
    touchStartX: 0,
    touchStartTime: 0,
    mobileScrollStartTop: 0,
  });

  const startLoopRef = useRef<() => void>(() => {});

  const goToStage = useCallback(
    (next: 0 | 1 | 2) => {
      ensureAudioContext();
      const p = physRef.current;
      p.targetStage = next;
      p.wheelAccum = 0;
      audioRef.current.lastKeyIdx = -1;
      setStage(next);
      if (next >= 1) {
        onShowcaseScrolled?.();
      }
      if (next !== 2) {
        setHoveredIdx(null);
        if (mobileScrollRef.current) {
          mobileScrollRef.current.scrollTop = 0;
        }
      }
      startLoopRef.current();
    },
    [ensureAudioContext, onShowcaseScrolled]
  );

  // Track orientation-aware layout mode: vertical blade stack on phones & portrait tablets,
  // full-width horizontal accordion on landscape tablets & desktop.
  useEffect(() => {
    const sync = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setIsDesktop(!isVerticalLayoutViewport(vw, vh));
      setIsPortraitTablet(isPortraitTabletViewport(vw, vh));
    };
    sync();
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('orientationchange', sync, { passive: true });
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, []);

  // Reset cleanly to Stage 0 whenever Work view opens & warm up AudioContext from the Work click gesture
  useEffect(() => {
    if (!open) return;
    const p = physRef.current;
    p.targetStage = 0;
    p.currentP = 0;
    p.mouseInside = false;
    p.mouseActive = 0;
    p.wheelAccum = 0;
    audioRef.current.lastKeyIdx = -1;
    setStage(0);
    setHoveredIdx(null);
    if (!audioRef.current.muted) {
      ensureAudioContext();
    }
  }, [ensureAudioContext, open]);

  useEffect(() => {
    if (!open) return;

    const p = physRef.current;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const count = items.length;

    const paint = (nowMs: number) => {
      const prog = p.currentP; // 0 .. 2

      // 1. Intro Heading + Description: full crisp opacity at Stage 0, fades gently into background for Stages 1 & 2
      if (introWrapRef.current) {
        const fadeT = easeOutCubic(clamp01(prog / 0.85));
        const opacity = 1 - fadeT * 0.89; // 1.0 -> 0.11
        const scale = reducedMotion ? 1 : 1 - fadeT * 0.05;
        introWrapRef.current.style.opacity = opacity.toFixed(4);
        introWrapRef.current.style.transform = `translate3d(0, ${(-fadeT * 12).toFixed(
          2
        )}px, 0) scale(${scale.toFixed(4)})`;
      }

      // 2. Stage 0 Scroll Indicator (visible at 0, fades away swiftly)
      if (introCueRef.current) {
        const cueOp = clamp01(1 - prog * 3.4);
        introCueRef.current.style.opacity = cueOp.toFixed(4);
        introCueRef.current.style.transform = `translate3d(0, ${(prog * 20).toFixed(2)}px, 0)`;
        introCueRef.current.style.pointerEvents = cueOp > 0.3 ? 'auto' : 'none';
      }

      // 3. Stage 1 "Scroll further" cue (peaks around prog === 1)
      if (stage1CueRef.current) {
        const distFromOne = Math.abs(prog - 1);
        const s1Op = clamp01(1 - distFromOne * 2.6);
        stage1CueRef.current.style.opacity = s1Op.toFixed(4);
        stage1CueRef.current.style.transform = `translate3d(0, ${((1 - s1Op) * 14).toFixed(2)}px, 0)`;
        stage1CueRef.current.style.pointerEvents = s1Op > 0.35 ? 'auto' : 'none';
      }

      // 4. Bottom progress hairline
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.06, prog / 2).toFixed(4)})`;
      }

      // 5. Stage 1 sideways blade strength (1 at prog=1, 0 at prog=0 or prog=2)
      const desktopMode = !isVerticalLayoutViewport(window.innerWidth, window.innerHeight);
      const enterProgress = clamp01(prog);
      const unfoldProgress = clamp01(prog - 1);
      const sidewaysInfluence = enterProgress * (1 - easeInOutCubic(unfoldProgress));

      // Gentle living micro-wave while standing sideways
      const idleBreath = reducedMotion ? 0 : Math.sin(nowMs * 0.0018) * 1.4;

      for (let i = 0; i < count; i++) {
        const el = card3DRefs.current[i];
        if (!el) continue;

        // Subtle ripple stagger across the row (fast so they all arrive together in one scroll!)
        const normSlot = count > 1 ? i / (count - 1) : 0.5;
        const enterLocal = easeOutCubic(clamp01((enterProgress - normSlot * 0.14) / 0.86));
        const unfoldLocal = easeInOutCubic(clamp01((unfoldProgress - normSlot * 0.16) / 0.84));

        if (enterLocal <= 0.002) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.transform = desktopMode
            ? 'translate3d(0, 90px, -80px) rotateY(80deg) scale(0.92)'
            : 'perspective(1100px) translate3d(0, 42px, 0) rotateX(56deg) scale(0.94)';
          continue;
        }

        if (desktopMode) {
          // Desktop: horizontal row of vertical blades rotating around Y
          let rotY = reducedMotion ? 0 : (1 - unfoldLocal) * 78;
          const shiftY = reducedMotion ? 0 : (1 - enterLocal) * 95;
          const shiftZ = reducedMotion ? 0 : (1 - enterLocal) * -60;
          const scale = reducedMotion ? 1 : 0.92 + enterLocal * 0.08;

          if (!reducedMotion && sidewaysInfluence > 0.01) {
            const cardCenterNorm = (i + 0.5) / count;
            const absDist = Math.abs(cardCenterNorm - p.smoothMouseX);
            const prox = Math.exp(-(absDist * absDist) / (2 * 0.095 * 0.095)) * p.mouseActive;
            const wave = Math.sin(nowMs * 0.002 + i * 0.5) * 1.4 * sidewaysInfluence;
            const peekOpen = -prox * 44 * sidewaysInfluence;
            const wiggleY = prox * p.smoothMouseVelX * 22 * sidewaysInfluence;

            rotY = Math.max(
              -14,
              Math.min(84, rotY + peekOpen + wiggleY + wave + idleBreath * sidewaysInfluence)
            );
          }

          el.style.visibility = 'visible';
          el.style.opacity = Math.min(1, enterLocal * 1.35).toFixed(4);
          el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, ${shiftZ.toFixed(
            2
          )}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        } else {
          // Phone (<900px): vertical deck of sideways-tilted 3D cards using self-contained perspective()
          // so mobile Safari/Chrome never clip or blank nested preserve-3d + overflow-hidden layers.
          let rotX = reducedMotion ? 0 : (1 - unfoldLocal) * 48;
          const shiftY = reducedMotion ? 0 : (1 - enterLocal) * 34;
          const scale = reducedMotion ? 1 : 0.94 + enterLocal * 0.06;

          if (!reducedMotion && sidewaysInfluence > 0.01) {
            const cardCenterNorm = (i + 0.5) / count;
            const absDist = Math.abs(cardCenterNorm - p.smoothMouseY);
            const prox = Math.exp(-(absDist * absDist) / (2 * 0.12 * 0.12)) * p.mouseActive;
            const wave = Math.sin(nowMs * 0.002 + i * 0.55) * 1.4 * sidewaysInfluence;
            const peekOpen = -prox * 34 * sidewaysInfluence;
            const wiggleX = prox * p.smoothMouseVelY * 14 * sidewaysInfluence;

            rotX = Math.max(
              -10,
              Math.min(62, rotX + peekOpen + wiggleX + wave + idleBreath * sidewaysInfluence)
            );
          }

          el.style.visibility = 'visible';
          el.style.opacity = p.targetStage === 2 ? '1' : Math.min(1, enterLocal * 1.45).toFixed(4);
          el.style.transform =
            p.targetStage === 2 && Math.abs(unfoldLocal - 1) < 0.01
              ? 'none'
              : `perspective(1100px) translate3d(0, ${shiftY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(
                  2
                )}deg) scale(${scale.toFixed(4)})`;
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - p.lastTime) / 1000, 0.001), 0.032);
      p.lastTime = now;

      // Smooth spring-like transition between stages 0 -> 1 -> 2
      const lerpP = 1 - Math.exp(-dt * 6.8);
      p.currentP += (p.targetStage - p.currentP) * lerpP;

      // Smooth mouse/touch tracking & velocity decay for silky blade wiggle (X desktop + Y phone)
      const lerpM = 1 - Math.exp(-dt * 14);
      const prevMouseX = p.smoothMouseX;
      p.smoothMouseX += (p.mouseNormX - p.smoothMouseX) * lerpM;
      p.mouseVelX = (p.smoothMouseX - prevMouseX) / Math.max(dt, 0.004);
      p.smoothMouseVelX +=
        (Math.max(-2.2, Math.min(2.2, p.mouseVelX)) - p.smoothMouseVelX) * Math.min(1, dt * 10);

      const prevMouseY = p.smoothMouseY;
      p.smoothMouseY += (p.mouseNormY - p.smoothMouseY) * lerpM;
      p.mouseVelY = (p.smoothMouseY - prevMouseY) / Math.max(dt, 0.004);
      p.smoothMouseVelY +=
        (Math.max(-2.2, Math.min(2.2, p.mouseVelY)) - p.smoothMouseVelY) * Math.min(1, dt * 10);

      const targetActive = p.mouseInside ? 1 : 0;
      p.mouseActive += (targetActive - p.mouseActive) * (1 - Math.exp(-dt * 8));

      paint(now);

      const stageSettled = Math.abs(p.targetStage - p.currentP) < 0.0018;
      const inStage1 = p.targetStage === 1 || (p.currentP > 0.05 && p.currentP < 1.95);
      const mouseSettled =
        !p.mouseInside &&
        p.mouseActive < 0.005 &&
        Math.abs(p.smoothMouseVelX) < 0.005 &&
        Math.abs(p.smoothMouseVelY) < 0.005;

      // Keep running smoothly while animating stages OR while in Stage 1 (for live ambient breathing + pointer wiggle); sleep at 0% CPU when idle in Stage 0 or Stage 2!
      if (!stageSettled || (inStage1 && (!reducedMotion || !mouseSettled))) {
        p.rafId = window.requestAnimationFrame(tick);
      } else {
        p.currentP = p.targetStage;
        p.smoothMouseVelX = 0;
        p.smoothMouseVelY = 0;
        paint(now);
        p.rafId = 0;
      }
    };

    const startLoop = () => {
      if (p.rafId) return;
      p.lastTime = performance.now();
      p.rafId = window.requestAnimationFrame(tick);
    };
    startLoopRef.current = startLoop;

    const initRaf = window.requestAnimationFrame(() => paint(performance.now()));

    const wheelCtrl = createDiscreteWheelController({
      threshold: 20,
      cooldownMs: 420,
      streamPauseMs: 140,
    });

    // Discrete stage-locked wheel listener: one clean scroll -> Stage 1, next scroll -> Stage 2!
    const onWheel = (e: WheelEvent) => {
      // On phones & portrait tablets in Stage 2, allow natural vertical scrolling of the vertical card feed
      if (p.targetStage === 2 && isVerticalLayoutViewport(window.innerWidth, window.innerHeight)) {
        const scroller = mobileScrollRef.current;
        const atTop = !scroller || scroller.scrollTop <= 2;
        if (!(atTop && e.deltaY < 0)) {
          return;
        }
      }

      e.preventDefault();
      const delta = normalizeWheelDelta(e);
      const step = wheelCtrl.consume(delta);
      if (step > 0 && p.targetStage < 2) {
        goToStage((p.targetStage + 1) as 0 | 1 | 2);
      } else if (step < 0 && p.targetStage > 0) {
        goToStage((p.targetStage - 1) as 0 | 1 | 2);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (p.targetStage < 2) goToStage((p.targetStage + 1) as 0 | 1 | 2);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (p.targetStage > 0) goToStage((p.targetStage - 1) as 0 | 1 | 2);
      }
    };

    const onNudgeScroll = () => {
      if (p.targetStage < 2) {
        goToStage((p.targetStage + 1) as 0 | 1 | 2);
      } else if (!isVerticalLayoutViewport(window.innerWidth, window.innerHeight)) {
        setHoveredIdx((prev) => (prev === null ? 0 : (prev + 1) % items.length));
      } else if (mobileScrollRef.current) {
        mobileScrollRef.current.scrollBy({ top: 280, behavior: 'smooth' });
      }
    };

    const rootEl = rootRef.current;
    rootEl?.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hue:nudge-scroll', onNudgeScroll);

    return () => {
      window.cancelAnimationFrame(initRaf);
      if (p.rafId) {
        window.cancelAnimationFrame(p.rafId);
        p.rafId = 0;
      }
      rootEl?.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hue:nudge-scroll', onNudgeScroll);
    };
  }, [goToStage, items.length, onClose, open]);

  // Mouse interaction & piano key playback over Stage 1 sideways blades (X on desktop, Y on mobile)
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rowRect = bladeRowRef.current?.getBoundingClientRect();
    const areaRect = stageAreaRef.current?.getBoundingClientRect();
    const rect = rowRect && rowRect.width > 0 ? rowRect : areaRect;
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const p = physRef.current;
    const normX = clamp01((e.clientX - rect.left) / rect.width);
    const normY = clamp01((e.clientY - rect.top) / rect.height);
    const overRow = rowRect
      ? e.clientY >= rowRect.top - 12 &&
        e.clientY <= rowRect.bottom + 12 &&
        e.clientX >= rowRect.left - 12 &&
        e.clientX <= rowRect.right + 12
      : true;

    p.mouseNormX = normX;
    p.mouseNormY = normY;
    p.mouseInside = overRow;

    if (p.targetStage === 1 || (p.currentP > 0.1 && p.currentP < 1.9)) {
      startLoopRef.current();
    }

    // Play musical piano note as cursor glides across each sideways key in Stage 1
    if (p.targetStage === 1 && p.currentP > 0.55) {
      if (overRow) {
        const axisNorm = !isVerticalLayoutViewport(window.innerWidth, window.innerHeight) ? normX : normY;
        const keyIdx = Math.min(
          items.length - 1,
          Math.max(0, Math.floor(axisNorm * items.length))
        );
        if (keyIdx !== audioRef.current.lastKeyIdx) {
          playPianoKey(keyIdx);
        }
      } else {
        audioRef.current.lastKeyIdx = -1;
      }
    }
  };

  const handleStageMouseLeave = () => {
    const p = physRef.current;
    p.mouseInside = false;
    audioRef.current.lastKeyIdx = -1;
    setHoveredIdx(null);
    if (p.targetStage === 1) {
      startLoopRef.current();
    }
  };

  // Touch swipe / vertical blade glide support
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    physRef.current.touchStartY = e.touches[0].clientY;
    physRef.current.touchStartX = e.touches[0].clientX;
    physRef.current.touchStartTime = performance.now();
    physRef.current.mobileScrollStartTop = mobileScrollRef.current?.scrollTop ?? 0;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const p = physRef.current;
    if (p.targetStage !== 1 || !isVerticalLayoutViewport(window.innerWidth, window.innerHeight)) return;
    const rowRect = bladeRowRef.current?.getBoundingClientRect();
    if (!rowRect || rowRect.height === 0) return;

    const touchY = e.touches[0].clientY;
    const normY = clamp01((touchY - rowRect.top) / rowRect.height);
    p.mouseNormY = normY;
    p.mouseInside = touchY >= rowRect.top - 16 && touchY <= rowRect.bottom + 16;
    startLoopRef.current();

    if (p.currentP > 0.55 && p.mouseInside) {
      const keyIdx = Math.min(items.length - 1, Math.max(0, Math.floor(normY * items.length)));
      if (keyIdx !== audioRef.current.lastKeyIdx) {
        playPianoKey(keyIdx);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.changedTouches.length !== 1) return;
    const p = physRef.current;
    p.mouseInside = false;
    audioRef.current.lastKeyIdx = -1;

    const dy = p.touchStartY - e.changedTouches[0].clientY;
    const dx = Math.abs(e.changedTouches[0].clientX - p.touchStartX);
    const elapsed = performance.now() - p.touchStartTime;

    // On vertical Stage 2 (phones & portrait tablets), allow smooth vertical scrolling; only step back to Stage 1 on deliberate downward pull at scrollTop === 0
    const isVert = isVerticalLayoutViewport(window.innerWidth, window.innerHeight);
    if (p.targetStage === 2 && isVert) {
      if (p.mobileScrollStartTop <= 2 && dy < -72 && Math.abs(dy) > dx * 1.2) {
        goToStage(1);
      }
      return;
    }

    // In Stage 1 on vertical layout, slower drags let visitors glide & play the vertical piano keys without unexpectedly unfolding
    const isSlowPianoGlide = p.targetStage === 1 && isVert && elapsed > 420;
    if (!isSlowPianoGlide && Math.abs(dy) > 48 && Math.abs(dy) > dx * 1.2) {
      if (dy > 0 && p.targetStage < 2) {
        goToStage((p.targetStage + 1) as 0 | 1 | 2);
      } else if (dy < 0 && p.targetStage > 0) {
        goToStage((p.targetStage - 1) as 0 | 1 | 2);
      }
    }
  };

  // Local glossy pointer tracking inside expanded Stage 2 card
  const handleCardMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  if (!open) return null;

  const isStage2 = stage === 2;

  return (
    <div
      ref={rootRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-40 h-[100dvh] bg-white text-[#111111] flex flex-col overflow-hidden"
    >
      {/* Homepage Pearlescent Liquid Water Cursor Wake */}
      <IridescentLiquidField />

      {/* =====================================================================
          1. CLEAN TOP BAR (Right corner stays open for fixed TopRightNav)
      ====================================================================== */}
      <header className="relative z-40 shrink-0 h-[58px] sm:h-[66px] px-5 sm:px-8 lg:px-10 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Madhukar Face Avatar + Back Arrow -> Back to Studio / Home */}
          <button
            type="button"
            data-no-hue-hover
            onClick={onClose}
            aria-label="Back to studio home"
            title="Back to Studio"
            className="group inline-flex items-center gap-1.5 rounded-full py-1 pr-1.5 text-xs font-semibold text-[#111111]/80 hover:text-[#111111] transition-all cursor-pointer"
          >
            <span className="text-sm leading-none text-[#111111]/70 group-hover:text-[#111111] transition-transform duration-200 group-hover:-translate-x-0.5">
              ←
            </span>
            <span className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-[#111111]/15 bg-[#FAF9F6] shadow-xs shrink-0 transition-transform duration-200 group-hover:scale-105">
              <img
                src={avatarSrc}
                alt="Madhukar — Back to Studio"
                style={{
                  transform: 'scale(3.3)',
                  transformOrigin: '42% 24%',
                }}
                className="w-full h-full object-cover pointer-events-none select-none"
                referrerPolicy="no-referrer"
              />
            </span>
            <span className="max-w-0 opacity-0 group-hover:max-w-[110px] group-hover:opacity-100 group-hover:ml-1 overflow-hidden whitespace-nowrap transition-all duration-300 text-[12px] font-semibold text-[#111111]">
              Back to home
            </span>
          </button>

          <span className="text-[#111111]/16">|</span>

          {/* Icon-Only Piano Sound Toggle */}
          <button
            type="button"
            data-no-hue-hover
            onClick={() => {
              const nextMuted = !soundMuted;
              setSoundMuted(nextMuted);
              if (!nextMuted) {
                ensureAudioContext();
                // Gentle confirmation chime so user knows sound is active
                window.setTimeout(() => {
                  audioRef.current.lastKeyIdx = -1;
                  playPianoKey(5);
                }, 20);
              }
            }}
            aria-pressed={!soundMuted}
            aria-label={soundMuted ? 'Turn sound on' : 'Turn sound off'}
            title={soundMuted ? 'Sound off (click to enable)' : 'Sound on (click to mute)'}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              soundMuted
                ? 'border-[#111111]/12 bg-white text-[#5C5C58]/75 hover:text-[#111111]'
                : 'border-[#FFAE00]/50 bg-[#FFF9E6] text-[#111111] hover:border-[#FFAE00]'
            }`}
          >
            {soundMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#5C5C58]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#FFAE00]" />
            )}
          </button>
        </div>
      </header>

      {/* =====================================================================
          2. MAIN FULL-WIDTH STAGE
             - Layer A: Subtle Corner Doodles
             - Layer B: Large Intro Heading & Description (fades softly behind)
             - Layer C: Full-Width 3D Sideways Blades -> Tilted Open Accordion Row
      ====================================================================== */}
      <div
        ref={stageAreaRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative z-10 flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-hidden select-none"
      >
        {/* Ambient Studio Doodles in Open Margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-[2]"
        >
          <MarginDoodle
            kind="sparkle"
            className="absolute top-[5%] left-[5%] w-9 h-9 doodle-float-a opacity-80"
          />
          <MarginDoodle
            kind="bolt"
            className="hidden sm:block absolute top-[24%] left-[7%] w-7 h-8 doodle-float-b opacity-70 -rotate-12"
          />
          <MarginDoodle
            kind="plane"
            className="hidden sm:block absolute bottom-[8%] left-[4%] w-22 h-14 doodle-float-b opacity-65"
          />
          <MarginDoodle
            kind="coffee"
            className="hidden lg:block absolute top-[6%] right-[6%] w-11 h-11 doodle-float-a opacity-65"
          />
          <MarginDoodle
            kind="sparkle"
            className="hidden sm:block absolute top-[30%] right-[8%] w-6 h-6 doodle-float-b opacity-65 rotate-12"
          />
          <MarginDoodle
            kind="spiral"
            className="absolute bottom-[7%] right-[5%] w-14 h-9 doodle-float-b opacity-75"
          />
        </div>

        {/* STAGE 0 INTRO TEXT (Remains Softly Faded in Background in Stages 1 & 2) */}
        <div
          ref={introWrapRef}
          className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 sm:px-10 text-center will-change-transform"
        >
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            <h1
              aria-label="Selected Work"
              className="relative inline-flex items-baseline justify-center flex-wrap"
            >
              <span
                style={{
                  fontSize: 'clamp(2.65rem, 6.8vw, 5.75rem)',
                  lineHeight: 0.94,
                  letterSpacing: '-0.048em',
                }}
                className="relative z-[1] font-extrabold text-[#111111]"
              >
                Selected
              </span>
              <span
                style={{
                  fontSize: 'clamp(4.15rem, 11.4vw, 9.4rem)',
                  lineHeight: 0.72,
                }}
                className="relative z-[2] font-hand font-bold text-[#FFAE00] -ml-3 sm:-ml-6 -rotate-[7deg] translate-y-[0.06em] drop-shadow-[0_3px_0_rgba(255,255,255,0.95)] select-none"
              >
                Work
              </span>
            </h1>

            <p className="mt-5 sm:mt-7 text-[15px] sm:text-[18px] text-[#5C5C58] leading-relaxed max-w-[50ch]">
              <span className="font-bold text-[#111111] doodle-highlight">
                Can’t show it all (NDAs have lawyers, and making mockups is exhausting).
              </span>{' '}
              This should convince you. Still playing hard to get? My inbox is open.
            </p>

            {/* Playful Nervous Fingers + Handwritten Note Doodle */}
            <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 sm:gap-2.5 doodle-float-a">
              <MarginDoodle
                kind="nervous-fingers"
                className="w-[78px] h-[34px] sm:w-[92px] sm:h-[40px] shrink-0"
              />
              <span className="font-hand text-[22px] sm:text-[26px] font-bold text-[#111111]/85 -rotate-[3deg] leading-none">
                i hope you like it ;)
              </span>
              <MarginDoodle
                kind="scribble-arrow"
                className="hidden sm:block w-8 h-7 opacity-80 translate-y-2"
              />
            </div>
          </div>
        </div>

        {/* STAGE 0 SCROLL INDICATOR */}
        <div
          ref={introCueRef}
          className="absolute bottom-7 sm:bottom-11 left-1/2 -translate-x-1/2 z-[30] flex flex-col items-center will-change-transform"
        >
          <button
            type="button"
            data-no-hue-hover
            onClick={() => goToStage(1)}
            className="group flex flex-col items-center gap-2.5 cursor-pointer focus:outline-none"
          >
            <span className="text-[12px] sm:text-[13px] font-semibold tracking-wide text-[#5C5C58] group-hover:text-[#111111] transition-colors">
              Scroll to explore
            </span>
            <span className="relative flex flex-col items-center">
              <span className="w-[1px] h-9 bg-[#111111]/18 overflow-hidden relative rounded-full">
                <span className="absolute inset-x-0 top-0 h-4 bg-[#FFAE00] animate-bounce" />
              </span>
              <ChevronDown className="w-4 h-4 text-[#111111]/60 -mt-1 group-hover:translate-y-0.5 transition-transform" />
            </span>
          </button>
        </div>

        {/* FULL-WIDTH EDGE-TO-EDGE 3D BLADE ROW (Desktop Horizontal <-> Phone Vertical) */}
        <div
          ref={mobileScrollRef}
          style={
            isDesktop
              ? {
                  perspective: '1500px',
                  perspectiveOrigin: '50% 50%',
                }
              : undefined
          }
          className={`relative z-20 w-full h-full flex px-3.5 sm:px-5 lg:px-6 ${
            stage === 0 ? 'pointer-events-none' : 'pointer-events-auto'
          } ${
            !isDesktop
              ? isStage2
                ? 'items-start justify-start overflow-y-auto overflow-x-hidden py-3 snap-y snap-mandatory no-scrollbar'
                : 'items-center justify-center overflow-visible py-3'
              : 'items-center justify-center overflow-visible py-4 sm:py-6'
          }`}
        >
          <div
            ref={bladeRowRef}
            style={isDesktop ? { transformStyle: 'preserve-3d' } : undefined}
            className={
              isDesktop
                ? 'flex flex-row items-stretch h-[58vh] lg:h-[60vh] xl:h-[56vh] 2xl:h-[46vh] max-h-[520px] xl:max-h-[490px] 2xl:max-h-[460px] w-full gap-1.5 sm:gap-2 lg:gap-2.5'
                : isStage2
                ? `flex flex-col items-stretch w-full h-auto pb-12 ${
                    isPortraitTablet ? 'max-w-[780px] mx-auto gap-4.5' : 'gap-3.5'
                  }`
                : `flex flex-col items-stretch w-full ${
                    isPortraitTablet
                      ? 'max-w-[780px] mx-auto h-[74dvh] max-h-[960px] gap-2.5'
                      : 'h-[72dvh] max-h-[640px] gap-2'
                  }`
            }
          >
            {items.map((item) => {
              const isExpanded = isStage2 && isDesktop && hoveredIdx === item.index;
              const isCompressed =
                isStage2 && isDesktop && hoveredIdx !== null && hoveredIdx !== item.index;

              const itemFlexStyle: React.CSSProperties = isDesktop
                ? {
                    flexGrow: isExpanded ? 5.8 : isCompressed ? 0.68 : 1,
                    flexShrink: 1,
                    flexBasis: '0%',
                    transition:
                      'flex-grow 520ms cubic-bezier(0.16, 1, 0.3, 1), filter 350ms ease',
                  }
                : isStage2
                ? {
                    width: '100%',
                    height: isPortraitTablet ? '320px' : '250px',
                    flexShrink: 0,
                  }
                : {
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0%',
                    minHeight: isPortraitTablet ? '32px' : '24px',
                  };

              return (
                <div
                  key={item.brand.id}
                  style={
                    isDesktop
                      ? {
                          ...itemFlexStyle,
                          transformStyle: 'preserve-3d',
                        }
                      : itemFlexStyle
                  }
                  className={`relative min-w-0 ${
                    isDesktop ? 'min-h-0 h-full' : !isStage2 ? 'w-full min-h-0' : 'snap-start'
                  }`}
                >
                  {/* 3D Animated Blade / Unfolded Tile Container */}
                  <div
                    ref={(el) => {
                      card3DRefs.current[item.index] = el;
                    }}
                    style={{
                      opacity: 0,
                      visibility: 'hidden',
                      transformOrigin: 'center center',
                      ...(isDesktop ? { transformStyle: 'preserve-3d' as const } : {}),
                    }}
                    className="w-full h-full will-change-transform"
                  >
                    <button
                      type="button"
                      data-no-hue-hover
                      onMouseEnter={() => {
                        if (isStage2 && isDesktop) {
                          setHoveredIdx(item.index);
                          playPianoKey(item.index);
                        }
                      }}
                      onFocus={() => {
                        if (isStage2 && isDesktop) {
                          setHoveredIdx(item.index);
                          playPianoKey(item.index);
                        }
                      }}
                      onMouseMove={isStage2 ? handleCardMouseMove : undefined}
                      onClick={() => {
                        ensureAudioContext();
                        playPianoKey(item.index);
                        if (stage === 1) {
                          goToStage(2);
                          if (isDesktop) setHoveredIdx(item.index);
                          return;
                        }
                        if (stage === 2) {
                          onOpenCaseStudy(item.brand.id);
                        }
                      }}
                      aria-label={
                        isStage2
                          ? `Open ${item.brand.name} case study`
                          : `Unfold ${item.brand.name}`
                      }
                      style={
                        {
                          '--mx': '50%',
                          '--my': '50%',
                        } as React.CSSProperties
                      }
                      className={`group relative w-full h-full rounded-[6px] sm:rounded-[8px] overflow-hidden text-left bg-[#121216] border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAE00] cursor-pointer touch-manipulation ${
                        isExpanded
                          ? 'border-white/30 shadow-[0_28px_60px_-22px_rgba(17,17,17,0.38)]'
                          : stage === 1
                          ? 'border-white/25 shadow-[0_18px_36px_-18px_rgba(17,17,17,0.30)]'
                          : 'border-[#111111]/12 shadow-[0_14px_30px_-18px_rgba(17,17,17,0.22)]'
                      }`}
                    >
                      {/* Full-Bleed Large Brand Artwork */}
                      <div
                        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isExpanded ? 'scale-[1.05]' : 'scale-100'
                        }`}
                      >
                        <HoverCarouselTile
                          brandName={item.brand.name}
                          category={item.brand.industry}
                          slides={isDesktop ? item.slides : item.slides.slice(0, 1)}
                          cleanOverlayMode
                          swatches={item.brand.swatches}
                          fitMode={isExpanded || (!isDesktop && isStage2) ? 'contain' : 'cover'}
                          adaptBackground={isExpanded || (!isDesktop && isStage2)}
                          className="w-full h-full"
                        />
                      </div>

                      {/* Subtle Specular Edge Glint when Standing Sideways in Stage 1 */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute z-[12] transition-opacity duration-400 ${
                          isDesktop
                            ? 'inset-y-0 left-0 w-[2px] bg-gradient-to-b from-white/55 via-white/20 to-white/45'
                            : 'inset-x-0 top-0 h-[2px] bg-gradient-to-r from-white/55 via-white/20 to-white/45'
                        } ${stage === 1 ? 'opacity-100' : 'opacity-0'}`}
                      />

                      {/* Interactive Pointer-Tracking Soft Sheen on Expanded Card */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'radial-gradient(460px circle at var(--mx) var(--my), rgba(255,255,255,0.20), rgba(255,214,120,0.08) 36%, rgba(168,139,250,0.06) 58%, transparent 74%)',
                        }}
                        className={`pointer-events-none absolute inset-0 z-[13] transition-opacity duration-400 ${
                          isExpanded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />

                      {/* Clean Bottom Contrast Gradient */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(9,9,13,0.88) 0%, rgba(9,9,13,0.46) 36%, rgba(9,9,13,0.08) 68%, rgba(9,9,13,0) 100%)',
                        }}
                        className={`pointer-events-none absolute inset-0 z-[14] transition-opacity duration-500 ${
                          isStage2 ? 'opacity-100' : 'opacity-45'
                        }`}
                      />

                      {/* Phone Stage 1: Crisp Sideways Brand Strip Label so tilted cards read immediately */}
                      {!isDesktop && stage === 1 && (
                        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-3.5 bg-gradient-to-r from-black/55 via-black/22 to-black/35">
                          <span className="text-[12.5px] font-bold tracking-[-0.015em] text-white truncate drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                            {item.brand.name}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/75 shrink-0 ml-2">
                            {String(item.index + 1).padStart(2, '0')}
                          </span>
                        </div>
                      )}

                      {/* UNHOVERED STAGE 2: Crisp Vertical Brand Wordmark / Logo on the Strip (Desktop) */}
                      {isDesktop && (
                        <div
                          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center justify-end pb-6 px-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isStage2 && !isExpanded
                              ? 'opacity-100 translate-y-0'
                              : 'opacity-0 translate-y-3'
                          }`}
                        >
                          <span
                            style={{
                              writingMode: 'vertical-rl',
                              transform: 'rotate(180deg)',
                            }}
                            className="text-[15px] lg:text-[17px] font-extrabold tracking-[-0.02em] text-white/95 whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                          >
                            {item.brand.name}
                          </span>
                        </div>
                      )}

                      {/* EXPANDED STAGE 2 (or Mobile Full Tile): Large Brand Logo + Description Inside the Expanded Image */}
                      <div
                        className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8 flex flex-col justify-end transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          (isStage2 && isExpanded) || (isStage2 && !isDesktop)
                            ? 'opacity-100 translate-y-0 delay-75'
                            : 'opacity-0 translate-y-5'
                        }`}
                      >
                        <div className="w-[270px] sm:w-[360px] max-w-full">
                          <h2 className="text-[24px] sm:text-[36px] font-extrabold tracking-[-0.04em] text-white leading-[1.03] whitespace-nowrap drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
                            {item.brand.name}
                          </h2>

                          <p className="mt-2 text-[13px] sm:text-[15px] text-white/88 leading-relaxed line-clamp-2">
                            {item.brand.summary}
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STAGE 1 "SCROLL FURTHER" CUE */}
        <div
          ref={stage1CueRef}
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-[30] flex flex-col items-center will-change-transform"
        >
          <button
            type="button"
            onClick={() => goToStage(2)}
            className="btn-hue-dark group inline-flex items-center gap-2 px-4.5 py-2 rounded-full bg-[#111111] border-[1.5px] border-[#111111] text-[12px] sm:text-[13px] font-semibold text-white cursor-pointer shadow-[0_6px_18px_-8px_rgba(17,17,17,0.24)]"
          >
            <span>Scroll further to unfold</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#FFAE00] group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* =====================================================================
          3. ULTRA-CLEAN MINIMAL BOTTOM STAGE RAIL
      ====================================================================== */}
      <footer className="relative z-30 shrink-0 px-5 sm:px-8 lg:px-10 pb-[max(14px,env(safe-area-inset-bottom))] pt-1.5 flex items-center gap-4 sm:gap-6">
        <div className="min-w-[115px] sm:min-w-[165px] text-[12px] text-[#5C5C58] truncate">
          {stage === 0 && <span>{items.length} case studies</span>}
          {stage === 1 && (
            <span>{isDesktop ? 'Move cursor across · Scroll' : 'Slide down · Scroll'}</span>
          )}
          {stage === 2 && (
            <span className="font-medium text-[#111111]">
              {hoveredIdx !== null
                ? items[hoveredIdx].brand.name
                : isDesktop
                ? 'Hover any work to expand'
                : 'Scroll down to browse'}
            </span>
          )}
        </div>

        {/* Hairline 3-Stage Progress Rail */}
        <div className="flex-1 h-[2px] bg-[#111111]/10 rounded-full overflow-hidden">
          <div
            ref={progressFillRef}
            style={{ transformOrigin: 'left center', transform: 'scaleX(0.06)' }}
            className="w-full h-full bg-[#FFAE00] will-change-transform"
          />
        </div>

        {/* Clean Stage Step Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => goToStage(Math.max(0, stage - 1) as 0 | 1 | 2)}
            disabled={stage === 0}
            aria-label="Previous stage"
            className="btn-hue-outline w-8 h-8 rounded-full border-[1.5px] border-[#111111] bg-white text-[#111111] flex items-center justify-center disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => goToStage(Math.min(2, stage + 1) as 0 | 1 | 2)}
            disabled={stage === 2}
            aria-label="Next stage"
            className="btn-hue-outline w-8 h-8 rounded-full border-[1.5px] border-[#111111] bg-white text-[#111111] flex items-center justify-center disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};
