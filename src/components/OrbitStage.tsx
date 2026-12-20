import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { BRANDS, STOP1_FLASH_FRAMES } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';
import { SlideVisual } from './SlideVisual';
import { BehindTheCurtainsLayer, RigDoodles } from './DoodleLayers';
import { IridescentLiquidField } from './IridescentLiquidField';
import { AmbientBackdrop } from './AmbientBackdrop';
import { HomeEditable } from './HomeEditable';
import { HomepageEditToolbar } from './HomepageEditToolbar';
import {
  HOMEPAGE_FIELD_LIMITS,
  HomepageContent,
  sanitizeHomepageContent,
} from '../utils/homepageContent';

interface OrbitStageProps {
  activeStop: number;
  activeFrame: number;
  frameIndex: number;
  orbitFrames: Record<number, string>;
  projects: ProjectItem[];
  isModalOpen: boolean;
  homepageContent: HomepageContent;
  authUser: User | null;
  isHomepageAdmin: boolean;
  adminChecking: boolean;
  onSaveHomepageContent: (next: HomepageContent) => Promise<void>;
  onResetHomepageContent: () => Promise<void>;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onEditModeChange: (active: boolean) => void;
  onJumpToStop: (stopIdx: number) => void;
  onStepToImage: (dir: number) => void;
  onOpenAllWork: () => void;
  onOpenCaseStudy: (brandId: string) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

// Orbit sequence matching the reference angles:
// 0° (Front / Intro) -> 45° -> 90° (Facing Right toward Work) -> 135° -> 180° (Back) -> 225° -> 270° (Facing Left away from Contact) -> 315°
const ORBIT_FRAME_DEGREES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

const ZOOM_KEYS = [
  {
    deg: 0,
    scale: 1.12,
    shiftXRatio: -0.14,
    shiftYRatio: 0.015,
    tabletShiftXRatio: -0.19,
    tabletShiftYRatio: 0.045,
    tabletScale: 1.16,
    phoneShiftYRatio: 0.045,
    phoneScale: 1.26,
  },
  {
    deg: 90,
    scale: 1.11,
    shiftXRatio: -0.135,
    shiftYRatio: 0.035,
    tabletShiftXRatio: -0.22,
    tabletShiftYRatio: 0.055,
    tabletScale: 1.22,
    phoneShiftYRatio: 0.025,
    phoneScale: 1.3,
  },
  {
    deg: 180,
    scale: 0.94,
    shiftXRatio: 0.0,
    shiftYRatio: 0.05,
    tabletShiftXRatio: 0.0,
    tabletShiftYRatio: 0.095,
    tabletScale: 0.98,
    phoneShiftYRatio: 0.095,
    phoneScale: 1.29,
  },
  {
    deg: 270,
    scale: 1.1,
    shiftXRatio: -0.155,
    shiftYRatio: 0.01,
    tabletShiftXRatio: -0.21,
    tabletShiftYRatio: 0.055,
    tabletScale: 1.24,
    phoneShiftYRatio: 0.04,
    phoneScale: 1.4,
  },
  {
    deg: 360,
    scale: 1.12,
    shiftXRatio: -0.14,
    shiftYRatio: 0.015,
    tabletShiftXRatio: -0.19,
    tabletShiftYRatio: 0.045,
    tabletScale: 1.16,
    phoneShiftYRatio: 0.045,
    phoneScale: 1.26,
  },
];

function createRoundedStarPath(
  points = 9,
  outerR = 144,
  innerR = 68,
  outerRound = 16,
  innerRound = 13
) {
  const total = points * 2;
  const verts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < total; i++) {
    const angle = ((-90 + (i * 360) / total) * Math.PI) / 180;
    const r = i % 2 === 0 ? outerR : innerR;
    verts.push({
      x: 150 + Math.cos(angle) * r,
      y: 150 + Math.sin(angle) * r,
    });
  }

  let d = '';
  for (let i = 0; i < total; i++) {
    const prev = verts[(i - 1 + total) % total];
    const curr = verts[i];
    const next = verts[(i + 1) % total];
    const round = i % 2 === 0 ? outerRound : innerRound;

    const dx1 = prev.x - curr.x;
    const dy1 = prev.y - curr.y;
    const len1 = Math.hypot(dx1, dy1) || 1;
    const p1x = curr.x + (dx1 / len1) * round;
    const p1y = curr.y + (dy1 / len1) * round;

    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len2 = Math.hypot(dx2, dy2) || 1;
    const p2x = curr.x + (dx2 / len2) * round;
    const p2y = curr.y + (dy2 / len2) * round;

    d += `${i === 0 ? 'M' : 'L'} ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x.toFixed(
      1
    )} ${curr.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} `;
  }
  return `${d}Z`;
}

const ROUNDED_STARBURST_PATH = createRoundedStarPath(9, 144, 68, 16, 13);

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function sampleCamera(normDeg: number) {
  for (let i = 0; i < ZOOM_KEYS.length - 1; i++) {
    const k0 = ZOOM_KEYS[i];
    const k1 = ZOOM_KEYS[i + 1];
    if (normDeg >= k0.deg && normDeg <= k1.deg) {
      const rawT = (normDeg - k0.deg) / (k1.deg - k0.deg);
      const t = 0.5 - 0.5 * Math.cos(rawT * Math.PI);
      return {
        scale: lerp(k0.scale, k1.scale, t),
        shiftXRatio: lerp(k0.shiftXRatio, k1.shiftXRatio, t),
        shiftYRatio: lerp(k0.shiftYRatio, k1.shiftYRatio, t),
        tabletShiftXRatio: lerp(k0.tabletShiftXRatio, k1.tabletShiftXRatio, t),
        tabletShiftYRatio: lerp(k0.tabletShiftYRatio, k1.tabletShiftYRatio, t),
        tabletScale: lerp(k0.tabletScale, k1.tabletScale, t),
        phoneShiftYRatio: lerp(k0.phoneShiftYRatio, k1.phoneShiftYRatio, t),
        phoneScale: lerp(k0.phoneScale, k1.phoneScale, t),
      };
    }
  }
  return ZOOM_KEYS[0];
}

function sampleFloorShadow(normDeg: number) {
  // Anchors matched to the exact floor contact center & stance width of each cleaned 360° portrait (1050x1400)
  const keys = [
    { deg: 0, dxPct: 1.4, dyPct: 0.0, sx: 0.96 },
    { deg: 45, dxPct: 3.8, dyPct: -0.6, sx: 1.04 },
    { deg: 90, dxPct: 2.8, dyPct: -1.4, sx: 1.07 },
    { deg: 135, dxPct: 0.5, dyPct: -1.0, sx: 0.98 },
    { deg: 180, dxPct: -0.4, dyPct: -1.1, sx: 0.95 },
    { deg: 225, dxPct: -4.8, dyPct: -1.2, sx: 1.08 },
    { deg: 270, dxPct: -2.2, dyPct: 1.5, sx: 1.0 },
    { deg: 315, dxPct: -1.4, dyPct: 2.0, sx: 0.97 },
    { deg: 360, dxPct: 1.4, dyPct: 0.0, sx: 0.96 },
  ];
  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (normDeg >= k0.deg && normDeg <= k1.deg) {
      const t = (normDeg - k0.deg) / (k1.deg - k0.deg);
      const ease = 0.5 - 0.5 * Math.cos(t * Math.PI);
      return {
        dxPct: lerp(k0.dxPct, k1.dxPct, ease),
        dyPct: lerp(k0.dyPct, k1.dyPct, ease),
        sx: lerp(k0.sx, k1.sx, ease),
      };
    }
  }
  return keys[0];
}

function signedAngleDiff(a: number, b: number) {
  return ((a - b + 540) % 360) - 180;
}

const FLOOR_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

const CLIENT_RUNNER_ROW_1 = [
  { src: '/assets/clients/logo-01.png', alt: 'Times Now' },
  { src: '/assets/clients/logo-02.png', alt: 'Aksha Bill & Melinda Gates Foundation' },
  { src: '/assets/clients/logo-03.png', alt: 'CRIF' },
  { src: '/assets/clients/logo-04.png', alt: 'Amdocs' },
  { src: '/assets/clients/logo-05.png', alt: 'Yono SBI' },
  { src: '/assets/clients/logo-06.png', alt: 'Shoppers Stop' },
  { src: '/assets/clients/logo-07.png', alt: 'THOP' },
  { src: '/assets/clients/logo-08.png', alt: 'Grand Imperial' },
  { src: '/assets/clients/logo-09.png', alt: 'Nitco' },
  { src: '/assets/clients/logo-10.png', alt: 'Cryotech' },
  { src: '/assets/clients/logo-11.png', alt: 'Arré' },
];

const CLIENT_RUNNER_ROW_2 = [
  { src: '/assets/clients/logo-12.png', alt: 'India Fact Quiz' },
  { src: '/assets/clients/logo-13.png', alt: 'Krozzon' },
  { src: '/assets/clients/logo-14.png', alt: 'Happy Bar' },
  { src: '/assets/clients/logo-15.png', alt: 'Grand Hyatt' },
  { src: '/assets/clients/logo-16.png', alt: 'KEC International' },
  { src: '/assets/clients/logo-17.png', alt: 'Cricket Next' },
  { src: '/assets/clients/logo-18.png', alt: 'SBI Mutual Fund' },
  { src: '/assets/clients/logo-19.png', alt: 'Skora' },
  { src: '/assets/clients/logo-20.png', alt: 'Gemini Music' },
  { src: '/assets/clients/logo-21.png', alt: 'Yahoo' },
  { src: '/assets/clients/logo-22.png', alt: 'Pizza Hut' },
];

const CLIENT_RUNNER_ROW_3 = [
  { src: '/assets/clients/logo-23.png', alt: 'ISRME' },
  { src: '/assets/clients/logo-24.png', alt: 'Moneycontrol' },
  { src: '/assets/clients/logo-25.png', alt: 'DataBaaz' },
  { src: '/assets/clients/logo-26.png', alt: 'Zaurya' },
  { src: '/assets/clients/logo-27.png', alt: 'T-Systems' },
  { src: '/assets/clients/logo-28.png', alt: 'X-Industrial Parks' },
  { src: '/assets/clients/logo-29.png', alt: 'Carousel' },
  { src: '/assets/clients/logo-30.png', alt: 'Hotel Parle International' },
  { src: '/assets/clients/logo-31.png', alt: 'NDS' },
  { src: '/assets/clients/logo-32.png', alt: 'Klo' },
  { src: '/assets/clients/logo-04.png', alt: 'Amdocs Global' },
];

const NameMorph: React.FC<{ active: boolean; sizeClass?: string }> = React.memo(
  ({
    active,
    sizeClass = 'text-[clamp(36px,9.8vw,45px)] sm:text-[clamp(48px,6.4vw,62px)] lg:text-[clamp(62px,min(6.6vw,10.5vh),100px)]',
  }) => {
    const [nameSuffix, setNameSuffix] = useState('e');

    useEffect(() => {
      if (!active) return;
      const targets = ['e', 'kar'];
      let tIdx = 0;
      let cur = 'e';
      let deleting = true;
      let timerId: number;

      const tick = () => {
        const goal = targets[tIdx];
        if (!deleting) {
          if (cur.length < goal.length) {
            cur = goal.slice(0, cur.length + 1);
            setNameSuffix(cur);
            timerId = window.setTimeout(tick, 115);
          } else {
            deleting = true;
            timerId = window.setTimeout(tick, 1850);
          }
        } else {
          if (cur.length > 0) {
            cur = cur.slice(0, -1);
            setNameSuffix(cur);
            timerId = window.setTimeout(tick, 90);
          } else {
            deleting = false;
            tIdx = (tIdx + 1) % targets.length;
            timerId = window.setTimeout(tick, 240);
          }
        }
      };

      timerId = window.setTimeout(tick, 1800);
      return () => window.clearTimeout(timerId);
    }, [active]);

    return (
      <span
        className={`${sizeClass} font-extrabold tracking-[-0.048em] leading-[0.92] text-[#0a0a0a] inline-flex items-baseline whitespace-nowrap`}
        aria-label="Madhue / Madhukar"
      >
        <span>Madhu</span>
        <span className="text-[#0a0a0a] inline-block min-w-[0.34em]">{nameSuffix}</span>
        <span
          aria-hidden="true"
          className="inline-block w-[2.5px] lg:w-[3px] h-[0.76em] bg-[#FFA800] ml-0.5 lg:ml-1 align-[-0.04em] animate-blink-cursor"
        />
      </span>
    );
  }
);

export const OrbitStage: React.FC<OrbitStageProps> = ({
  activeStop,
  activeFrame,
  frameIndex,
  orbitFrames,
  projects,
  isModalOpen,
  homepageContent,
  authUser,
  isHomepageAdmin,
  adminChecking,
  onSaveHomepageContent,
  onResetHomepageContent,
  onSignInGoogle,
  onSignOutGoogle,
  onEditModeChange,
  onJumpToStop,
  onStepToImage,
  onOpenAllWork,
  onOpenCaseStudy,
  onOpenAbout,
  onOpenContact,
}) => {
  const floorScaleRef = useRef<HTMLDivElement>(null);
  const floorRingRef = useRef<SVGSVGElement>(null);
  const starRigRef = useRef<HTMLDivElement>(null);
  const subjectRigRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const stop1ParallaxRef = useRef<HTMLDivElement>(null);
  const stop2ParallaxRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const orbitStackRef = useRef<HTMLDivElement>(null);
  const flashFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const triggerFlashBurstRef = useRef<(() => void) | null>(null);
  const clearFlashRef = useRef<(() => void) | null>(null);
  const stopRefs = useRef<Array<HTMLElement | null>>([]);
  const phoneTopRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stopInteractiveRef = useRef<boolean[]>([true, false, false, false]);

  // Critically damped spring animation state — runs ONLY while moving (0% idle CPU/GPU)
  const targetAngleRef = useRef(frameIndex * 45);
  const smoothAngleRef = useRef(frameIndex * 45);
  const velocityRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const rafIdRef = useRef(0);
  const lastTimeRef = useRef(0);
  const startLoopRef = useRef<() => void>(() => {});

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isPhoneViewport, setIsPhoneViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  // Secret 5-tap flapping honeybee edit mode state
  const [editMode, setEditMode] = useState(false);
  const [draftContent, setDraftContent] = useState<HomepageContent>(homepageContent);
  const [savingHome, setSavingHome] = useState(false);
  const [editFeedback, setEditFeedback] = useState<{ type: 'ok' | 'error'; message: string } | null>(
    null
  );
  const [beeBounce, setBeeBounce] = useState(false);
  const beeTapsRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const feedbackTimerRef = useRef<number | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(draftContent) !== JSON.stringify(homepageContent),
    [draftContent, homepageContent]
  );

  useEffect(() => {
    if (!editMode || !isDirty) {
      setDraftContent(homepageContent);
    }
  }, [homepageContent, editMode, isDirty]);

  useEffect(() => {
    onEditModeChange(editMode);
  }, [editMode, onEditModeChange]);

  useEffect(() => {
    if (isModalOpen && editMode) {
      setEditMode(false);
    }
  }, [isModalOpen, editMode]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const flashFeedback = useCallback((type: 'ok' | 'error', message: string) => {
    setEditFeedback({ type, message });
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setEditFeedback(null);
      feedbackTimerRef.current = null;
    }, 3400);
  }, []);

  const displayContent = editMode ? draftContent : homepageContent;

  const updateField = useCallback(
    <K extends keyof HomepageContent>(key: K, value: HomepageContent[K]) => {
      setDraftContent((prev) => {
        const next: HomepageContent = { ...prev, [key]: value };
        // Keep phone/tablet headline synced gently when editing desktop split parts or vice versa
        if (key === 'workHeadlineLeft' || key === 'workHeadlineRight') {
          next.workHeadline = `${next.workHeadlineLeft}${next.workHeadlineRight}`.slice(
            0,
            HOMEPAGE_FIELD_LIMITS.workHeadline.max
          );
        }
        return next;
      });
    },
    []
  );

  const handleBeeTap = useCallback(() => {
    const now = Date.now();
    if (now - beeTapsRef.current.lastAt > 2500) {
      beeTapsRef.current.count = 0;
    }
    beeTapsRef.current.count += 1;
    beeTapsRef.current.lastAt = now;

    setBeeBounce(true);
    window.setTimeout(() => setBeeBounce(false), 180);

    if (beeTapsRef.current.count >= 5) {
      beeTapsRef.current.count = 0;
      setEditMode((prev) => {
        const next = !prev;
        if (next) {
          setDraftContent(homepageContent);
          setEditFeedback(null);
        }
        return next;
      });
    }
  }, [homepageContent]);

  const handleSaveLive = useCallback(async () => {
    const { error } = sanitizeHomepageContent(draftContent);
    if (error) {
      flashFeedback('error', error);
      return;
    }
    setSavingHome(true);
    try {
      await onSaveHomepageContent(draftContent);
      flashFeedback('ok', 'Saved permanently for all visitors.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('Missing or insufficient permissions')
          ? 'You do not have permission to edit the live homepage.'
          : 'Could not save changes. Please try again.';
      flashFeedback('error', msg);
    } finally {
      setSavingHome(false);
    }
  }, [draftContent, onSaveHomepageContent, flashFeedback]);

  const handleResetLive = useCallback(async () => {
    setSavingHome(true);
    try {
      await onResetHomepageContent();
      flashFeedback('ok', 'Homepage restored to default copy.');
    } catch {
      flashFeedback('error', 'Could not reset homepage copy.');
    } finally {
      setSavingHome(false);
    }
  }, [onResetHomepageContent, flashFeedback]);

  const handleDiscardEdits = useCallback(() => {
    setDraftContent(homepageContent);
    flashFeedback('ok', 'Unsaved edits discarded.');
  }, [homepageContent, flashFeedback]);

  const handleSignInClick = useCallback(async () => {
    try {
      await onSignInGoogle();
    } catch {
      flashFeedback('error', 'Sign-in was cancelled or blocked.');
    }
  }, [onSignInGoogle, flashFeedback]);

  const handleSignOutClick = useCallback(async () => {
    try {
      await onSignOutGoogle();
      setEditFeedback(null);
    } catch {
      flashFeedback('error', 'Could not sign out right now.');
    }
  }, [onSignOutGoogle, flashFeedback]);

  // Pre-decode all 8 high-res portrait PNGs into GPU memory once on mount/change so crossfades never hitch
  useEffect(() => {
    ORBIT_FRAME_DEGREES.forEach((deg) => {
      const src = orbitFrames[deg];
      if (!src) return;
      const pre = new Image();
      pre.src = src;
      pre.decode?.().catch(() => {});
    });
  }, [orbitFrames]);

  // Pre-decode Stop 1 transparent illustration flash PNGs shortly after mount so blink bursts are instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      STOP1_FLASH_FRAMES.forEach((src) => {
        const pre = new Image();
        pre.src = src;
        pre.decode?.().catch(() => {});
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  // Stop 1 (2nd scroll): Continuous rapid blink / flash illustration sequence over the 90° smiling portrait
  useEffect(() => {
    const setVisibleFlash = (activeIdx: number) => {
      if (orbitStackRef.current) {
        orbitStackRef.current.style.opacity = activeIdx >= 0 ? '0' : '1';
      }
      for (let i = 0; i < STOP1_FLASH_FRAMES.length; i++) {
        const el = flashFrameRefs.current[i];
        if (!el) continue;
        const target = i === activeIdx ? '1' : '0';
        if (el.style.opacity !== target) {
          el.style.opacity = target;
        }
      }
    };

    clearFlashRef.current = () => setVisibleFlash(-1);

    if (activeStop !== 1 || isModalOpen) {
      setVisibleFlash(-1);
      triggerFlashBurstRef.current = null;
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisibleFlash(-1);
      triggerFlashBurstRef.current = null;
      return;
    }

    let cancelled = false;
    let timerId = 0;
    // Continuous blink-flash sequence: weaves the smiling real photo (-1) every 3 illustration styles
    const sequence: Array<{ idx: number; ms: number }> = [
      { idx: 0, ms: 135 },
      { idx: 1, ms: 120 },
      { idx: 2, ms: 135 },
      { idx: -1, ms: 220 },
      { idx: 3, ms: 125 },
      { idx: 4, ms: 135 },
      { idx: 5, ms: 120 },
      { idx: -1, ms: 220 },
      { idx: 6, ms: 135 },
      { idx: 7, ms: 125 },
      { idx: 8, ms: 135 },
      { idx: -1, ms: 240 },
    ];
    let stepIdx = 0;

    const tick = () => {
      if (cancelled) return;
      if (draggingRef.current) {
        setVisibleFlash(-1);
        timerId = window.setTimeout(tick, 180);
        return;
      }

      const beat = sequence[stepIdx];
      stepIdx = (stepIdx + 1) % sequence.length;
      setVisibleFlash(beat.idx);
      timerId = window.setTimeout(tick, beat.ms);
    };

    triggerFlashBurstRef.current = () => {
      if (cancelled || draggingRef.current) return;
      // Nudge immediately to the next illustrated flash on hover
      if (sequence[stepIdx].idx === -1) {
        stepIdx = (stepIdx + 1) % sequence.length;
      }
      window.clearTimeout(timerId);
      tick();
    };

    // Start cleanly on the smiling 90° portrait for 180ms as we arrive, then flash continuously
    timerId = window.setTimeout(tick, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      triggerFlashBurstRef.current = null;
      setVisibleFlash(-1);
    };
  }, [activeStop, isModalOpen]);

  // On-demand compositor-only animation loop (zero idle frames, zero canvas blits, zero layer rebuilds)
  useEffect(() => {
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const STIFFNESS = 135;
    const DAMPING = 2 * Math.sqrt(STIFFNESS); // Fast, silky critically damped response (~380ms settle)

    const applyVisuals = (deg: number) => {
      const norm = ((deg % 360) + 360) % 360;
      const isPhone = vw < 640; // Matches Tailwind `sm:`
      const isTablet = vw >= 640 && vw < 1024; // Matches Tailwind `sm:`..`lg:`
      const isStacked = vw < 1024;
      const cam = sampleCamera(norm);

      const effScale = isPhone
        ? cam.phoneScale
        : isTablet
        ? cam.tabletScale
        : cam.scale;

      // Diagonal composition on vertical tablets: large character sits on the left while glass card overlays on the right
      const effShiftX = isPhone
        ? 0
        : isTablet
        ? Math.max(-220, vw * cam.tabletShiftXRatio)
        : Math.max(-290, vw * cam.shiftXRatio);

      const effShiftY = isPhone
        ? vh * cam.phoneShiftYRatio
        : isTablet
        ? vh * cam.tabletShiftYRatio
        : vh * cam.shiftYRatio;

      // Pure opacity cross-fade on pre-decoded GPU textures (never toggle zIndex or visibility mid-fade)
      const step = 45;
      const idxA = Math.floor(norm / step) % 8;
      const idxB = (idxA + 1) % 8;
      const t = (norm - idxA * step) / step;
      const opA = Math.cos(t * Math.PI * 0.5);
      const opB = Math.sin(t * Math.PI * 0.5);

      for (let i = 0; i < 8; i++) {
        const img = frameRefs.current[i];
        if (!img) continue;
        if (i === idxA) {
          img.style.opacity = opA.toFixed(3);
        } else if (i === idxB) {
          img.style.opacity = opB.toFixed(3);
        } else if (img.style.opacity !== '0') {
          img.style.opacity = '0';
        }
      }

      const rigTransform = `translate3d(${effShiftX.toFixed(1)}px, ${effShiftY.toFixed(
        1
      )}px, 0) scale(${effScale.toFixed(3)})`;

      if (starRigRef.current) {
        starRigRef.current.style.transform = rigTransform;
      }

      if (subjectRigRef.current) {
        subjectRigRef.current.style.transform = rigTransform;
      }

      if (floorShadowRef.current) {
        const sh = sampleFloorShadow(norm);
        const fillerShadowWeight = Math.abs(Math.sin((norm * Math.PI) / 90));
        floorShadowRef.current.style.opacity = fillerShadowWeight.toFixed(3);
        floorShadowRef.current.style.transform = `translate3d(${sh.dxPct.toFixed(
          2
        )}%, ${sh.dyPct.toFixed(2)}%, 0) scaleX(${sh.sx.toFixed(3)})`;
      }

      if (floorScaleRef.current) {
        floorScaleRef.current.style.transform = `translate3d(${effShiftX.toFixed(
          1
        )}px, ${effShiftY.toFixed(1)}px, 0) scale(${(
          0.85 +
          (effScale - 0.9) * 0.35
        ).toFixed(3)})`;
      }

      if (floorRingRef.current) {
        floorRingRef.current.style.transform = `rotate(${(-deg).toFixed(2)}deg)`;
      }

      // Subtle parallax glide for Stop 1 'The non-boring part.' behind Madhukar's cap (desktop)
      if (stop1ParallaxRef.current) {
        const diff90 = signedAngleDiff(90, norm);
        const px1 = Math.max(-42, Math.min(42, diff90 * 0.75));
        stop1ParallaxRef.current.style.transform = `translate3d(${px1.toFixed(1)}px, 0px, 0)`;
      }

      // Subtle parallax glide for Stop 2 'What backs / the brief' behind Madhukar's cap
      if (stop2ParallaxRef.current) {
        const diff180 = signedAngleDiff(180, norm);
        const px2 = Math.max(-42, Math.min(42, diff180 * (isStacked ? 0.42 : 0.75)));
        stop2ParallaxRef.current.style.transform = `translate3d(${px2.toFixed(1)}px, 0px, 0)`;
      }

      // GPU-composited orbiting editorial stops (0, 90, 270)
      const orbitRadiusX = isPhone ? vw * 0.85 : isTablet ? vw * 0.78 : Math.min(520, vw * 0.36);
      // Tablet places glassmorphic card on the right overlapping part of the large left character
      const restOffsetX = isPhone
        ? 0
        : isTablet
        ? Math.min(148, vw * 0.16)
        : Math.max(158, Math.min(230, vw * 0.16));
      const stopAngles = [0, 90, 180, 270];

      for (let idx = 0; idx < 4; idx++) {
        if (idx === 2) continue;
        const el = stopRefs.current[idx];
        const phoneTopEl = phoneTopRefs.current[idx];
        const diff = signedAngleDiff(stopAngles[idx], norm);
        const absDiff = Math.abs(diff);

        if (absDiff > 44) {
          if (el && el.style.opacity !== '0') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
          if (phoneTopEl && phoneTopEl.style.opacity !== '0') {
            phoneTopEl.style.opacity = '0';
            phoneTopEl.style.visibility = 'hidden';
          }
          if (el && stopInteractiveRef.current[idx]) {
            el.style.pointerEvents = 'none';
            stopInteractiveRef.current[idx] = false;
          }
          continue;
        }

        const rad = (diff * Math.PI) / 180;
        const x = restOffsetX + Math.sin(rad) * orbitRadiusX;
        const scale = 0.86 + 0.14 * Math.max(0, Math.cos(rad));
        const opacity = Math.pow(Math.max(0, 1 - absDiff / 44), 1.35);

        const fallbackPhoneH = idx === 1 ? 256 : idx === 3 ? 236 : 192;
        const phoneBottomMargin = Math.max(14, Math.round(vh * 0.022));
        const elHeight = isPhone ? el?.offsetHeight || fallbackPhoneH : 0;

        const restY = isPhone
          ? Math.round(Math.max(vh * 0.16, vh * 0.5 - phoneBottomMargin - elHeight * 0.5))
          : isTablet
          ? Math.round(vh * 0.165)
          : idx === 1
          ? Math.round(vh * 0.08)
          : Math.round(vh * 0.015);

        if (el) {
          el.style.visibility = 'visible';
          el.style.opacity = opacity.toFixed(3);
          const interactive = opacity > 0.45;
          if (stopInteractiveRef.current[idx] !== interactive) {
            el.style.pointerEvents = interactive ? 'auto' : 'none';
            stopInteractiveRef.current[idx] = interactive;
          }
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${restY}px, 0) scale(${scale.toFixed(
            3
          )})`;
        }

        // Phone-only top display headings (all 4 stops keep headings consistently on top near portrait)
        if (phoneTopEl && isPhone) {
          phoneTopEl.style.visibility = 'visible';
          const topX = Math.sin(rad) * (vw * 0.55);
          phoneTopEl.style.opacity = opacity.toFixed(3);
          phoneTopEl.style.transform = `translate3d(${topX.toFixed(1)}px, 0px, 0) scale(${scale.toFixed(
            3
          )})`;
        }
      }
    };

    const stepFrame = (now: number) => {
      const dt = Math.min(Math.max((now - lastTimeRef.current) / 1000, 0.001), 0.032);
      lastTimeRef.current = now;

      const desired = targetAngleRef.current + dragOffsetRef.current;
      let keepGoing = false;

      if (draggingRef.current) {
        const diff = desired - smoothAngleRef.current;
        smoothAngleRef.current += diff * Math.min(1, dt * 22);
        velocityRef.current = 0;
        keepGoing = true;
      } else {
        const displacement = desired - smoothAngleRef.current;
        const accel = STIFFNESS * displacement - DAMPING * velocityRef.current;
        velocityRef.current += accel * dt;
        smoothAngleRef.current += velocityRef.current * dt;

        if (Math.abs(displacement) < 0.03 && Math.abs(velocityRef.current) < 0.08) {
          smoothAngleRef.current = desired;
          velocityRef.current = 0;
          keepGoing = false;
        } else {
          keepGoing = true;
        }
      }

      applyVisuals(smoothAngleRef.current);

      if (keepGoing) {
        rafIdRef.current = window.requestAnimationFrame(stepFrame);
      } else {
        rafIdRef.current = 0;
      }
    };

    const startLoop = () => {
      if (rafIdRef.current) return;
      lastTimeRef.current = performance.now();
      rafIdRef.current = window.requestAnimationFrame(stepFrame);
    };
    startLoopRef.current = startLoop;

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      setIsPhoneViewport(vw < 640);
      applyVisuals(smoothAngleRef.current);
    };

    let disposed = false;

    // Initial paint + re-measure once webfonts finish loading so phone bottom boxes align tightly
    applyVisuals(smoothAngleRef.current);
    document.fonts?.ready?.then(() => {
      if (!disposed) applyVisuals(smoothAngleRef.current);
    });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      disposed = true;
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    targetAngleRef.current = frameIndex * 45;
    dragOffsetRef.current = 0;
    startLoopRef.current();
  }, [frameIndex]);

  // Drag-to-orbit on subject rig
  const onRigPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    clearFlashRef.current?.();
    dragStartXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    startLoopRef.current();
  };

  const onRigPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    dragOffsetRef.current = -(e.clientX - dragStartXRef.current) * 0.45;
    startLoopRef.current();
  };

  const onRigPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragOffsetRef.current > 22) onStepToImage(1);
    else if (dragOffsetRef.current < -22) onStepToImage(-1);
    else {
      dragOffsetRef.current = 0;
      startLoopRef.current();
    }
  };

  // Precompute marquee brands for Stop 1 (strictly the 13 final clients)
  const marqueeBrands = useMemo(() => {
    const activeBrands = BRANDS.map((b, idx) => {
      const brandWorks = projects.filter((p) => p.brandId === b.id);
      const allSlides = brandWorks.flatMap((w) => w.media);
      const preferredSlide =
        b.headerImage
          ? { id: `${b.id}-header`, kind: 'image' as const, src: b.headerImage, caption: b.name }
          : allSlides.find((s) => Boolean(s.src)) ||
            allSlides[0] || { id: `${b.id}-fallback`, caption: b.name };
      return { brand: b, slide: preferredSlide, idx };
    });
    return [...activeBrands, ...activeBrands];
  }, [projects]);

  const handleCopyEmail = () => {
    if (editMode) return;
    const email = displayContent.contactEmail;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <main className="fixed inset-0 z-10 bg-white overflow-hidden">
      {/* Whisper-Subtle Ambient Drifting Particle Mesh & Soft Radial Shapes */}
      <AmbientBackdrop paused={isModalOpen} />

      {/* Silky Mouse-Interactive Iridescent Liquid Surface Wake (blends seamlessly into pure white) */}
      <IridescentLiquidField />

      {/* Stop 1 Background (behind portrait, z-[9]): Three endless lighter-grey client logo runner strips */}
      <div
        aria-hidden="true"
        className={`client-runner-mask fixed inset-0 z-[9] pointer-events-none select-none overflow-hidden transition-opacity duration-500 ${
          activeStop === 1 && !isModalOpen
            ? 'opacity-100'
            : 'opacity-0 pause-subtree-anims'
        }`}
      >
        {/* Top Runner Strip (scrolls left endlessly behind upper portrait) */}
        <div className="absolute inset-x-0 top-[26%] sm:top-[25%] lg:top-[32%] overflow-hidden">
          <div className="client-runner-left flex w-max items-center">
            {[0, 1].map((dup) => (
              <div
                key={`r1-${dup}`}
                className="flex items-center gap-8 sm:gap-12 lg:gap-16 pr-8 sm:pr-12 lg:pr-16 shrink-0"
              >
                {CLIENT_RUNNER_ROW_1.map((logo) => (
                  <img
                    key={`r1-${dup}-${logo.alt}`}
                    src={logo.src}
                    alt={dup === 0 ? logo.alt : ''}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-[20px] sm:h-[26px] lg:h-[32px] w-auto max-w-[92px] sm:max-w-[122px] lg:max-w-[146px] object-contain opacity-85"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Middle Runner Strip (scrolls right endlessly behind mid portrait) */}
        <div className="absolute inset-x-0 top-[38%] sm:top-[37%] lg:top-[45%] overflow-hidden">
          <div className="client-runner-right flex w-max items-center">
            {[0, 1].map((dup) => (
              <div
                key={`r2-${dup}`}
                className="flex items-center gap-8 sm:gap-12 lg:gap-16 pr-8 sm:pr-12 lg:pr-16 shrink-0"
              >
                {CLIENT_RUNNER_ROW_2.map((logo) => (
                  <img
                    key={`r2-${dup}-${logo.alt}`}
                    src={logo.src}
                    alt={dup === 0 ? logo.alt : ''}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-[20px] sm:h-[26px] lg:h-[32px] w-auto max-w-[92px] sm:max-w-[122px] lg:max-w-[146px] object-contain opacity-85"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Third Runner Strip (scrolls left endlessly behind lower portrait) */}
        <div className="absolute inset-x-0 top-[50%] sm:top-[49%] lg:top-[58%] overflow-hidden">
          <div className="client-runner-left-slow flex w-max items-center">
            {[0, 1].map((dup) => (
              <div
                key={`r3-${dup}`}
                className="flex items-center gap-8 sm:gap-12 lg:gap-16 pr-8 sm:pr-12 lg:pr-16 shrink-0"
              >
                {CLIENT_RUNNER_ROW_3.map((logo) => (
                  <img
                    key={`r3-${dup}-${logo.alt}`}
                    src={logo.src}
                    alt={dup === 0 ? logo.alt : ''}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-[20px] sm:h-[26px] lg:h-[32px] w-auto max-w-[92px] sm:max-w-[122px] lg:max-w-[146px] object-contain opacity-80"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightweight Single-SVG Studio Floor Ring */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[73%] sm:top-[66%] lg:top-[74.5%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[12]"
      >
        <div ref={floorScaleRef} className="will-change-transform">
          <div style={{ transform: 'scaleY(0.24)' }}>
            <svg
              ref={floorRingRef}
              viewBox="0 0 860 860"
              className="w-[min(460px,96vw)] sm:w-[min(760px,96vw)] lg:w-[min(860px,94vw)] aspect-square will-change-transform"
              style={{ transform: 'rotate(0deg)' }}
              fill="none"
            >
              <circle cx="430" cy="430" r="422" stroke="#111111" strokeOpacity="0.08" strokeWidth="1.5" />
              <circle
                cx="430"
                cy="430"
                r="340"
                stroke="#111111"
                strokeOpacity="0.04"
                strokeWidth="1"
                strokeDasharray="6 14"
              />
              {FLOOR_TICKS.map((d) => {
                const rad = ((d - 90) * Math.PI) / 180;
                const isMajor = d % 90 === 0;
                const rOuter = 422;
                const rInner = isMajor ? 402 : 412;
                return (
                  <line
                    key={d}
                    x1={430 + Math.cos(rad) * rOuter}
                    y1={430 + Math.sin(rad) * rOuter}
                    x2={430 + Math.cos(rad) * rInner}
                    y2={430 + Math.sin(rad) * rInner}
                    stroke={isMajor ? '#4A0E78' : '#111111'}
                    strokeOpacity={isMajor ? 0.45 : 0.16}
                    strokeWidth={isMajor ? 2 : 1.2}
                  />
                );
              })}
              {/* Subtle orbital accent dots synced to the turntable */}
              <circle cx="80" cy="240" r="3" fill="#4A0E78" fillOpacity="0.32" />
              <circle cx="780" cy="310" r="3.5" fill="#EAB308" fillOpacity="0.45" />
              <circle cx="660" cy="760" r="2.5" fill="#111111" fillOpacity="0.18" />
              <circle cx="190" cy="700" r="3" fill="#EAB308" fillOpacity="0.38" />
            </svg>
          </div>
        </div>
      </div>

      {/* Phone-Only Unified Top Display Headings (All 4 stops keep headings on top near portrait, clear of top-right nav) */}
      <div
        className={`sm:hidden fixed inset-x-0 top-[max(72px,8.8vh)] flex justify-center ${
          editMode ? 'z-[45] pointer-events-auto' : 'z-[15] pointer-events-none'
        }`}
      >
        {/* Phone Stop 0 Top Heading */}
        <div
          ref={(el) => {
            phoneTopRefs.current[0] = el;
          }}
          className={`absolute top-0 inset-x-4 flex flex-col items-center text-center will-change-[transform,opacity] ${
            editMode && activeStop !== 0 ? 'pointer-events-none' : ''
          }`}
        >
          <div className="mb-[-6px] -ml-14">
            <span className="font-hand text-[clamp(36px,9.8vw,46px)] font-semibold text-[#FFA800] leading-[0.82] inline-block -rotate-[7deg]">
              <HomeEditable
                value={displayContent.introEyebrow}
                maxLength={HOMEPAGE_FIELD_LIMITS.introEyebrow.max}
                editMode={editMode && activeStop === 0}
                onChange={(v) => updateField('introEyebrow', v)}
              />
            </span>
          </div>
          <NameMorph
            active={isPhoneViewport && activeStop === 0 && !isModalOpen}
            sizeClass="text-[clamp(44px,12vw,56px)]"
          />
          <p className="text-[clamp(20px,5.5vw,25px)] font-semibold tracking-[-0.03em] leading-[1.15] text-[#c7c9ce] mt-1">
            <HomeEditable
              value={displayContent.introRole}
              maxLength={HOMEPAGE_FIELD_LIMITS.introRole.max}
              editMode={editMode && activeStop === 0}
              onChange={(v) => updateField('introRole', v)}
            />
          </p>
        </div>

        {/* Phone Stop 1 Top Heading */}
        <div
          ref={(el) => {
            phoneTopRefs.current[1] = el;
          }}
          className={`absolute top-0 inset-x-4 flex flex-col items-center text-center will-change-[transform,opacity] ${
            editMode && activeStop !== 1 ? 'pointer-events-none' : ''
          }`}
          style={{ opacity: 0 }}
        >
          <div className="inline-flex flex-col items-start">
            <span className="font-hand text-[clamp(36px,9.8vw,46px)] font-semibold text-[#FFA800] leading-[0.78] inline-block -rotate-[10deg] mb-[-5px] ml-1">
              <HomeEditable
                value={displayContent.workEyebrow}
                maxLength={HOMEPAGE_FIELD_LIMITS.workEyebrow.max}
                editMode={editMode && activeStop === 1}
                onChange={(v) => updateField('workEyebrow', v)}
              />
            </span>
            <span className="text-[clamp(40px,11vw,52px)] font-extrabold tracking-[-0.048em] leading-[0.94] text-[#0a0a0a] whitespace-nowrap">
              <HomeEditable
                value={displayContent.workHeadline}
                maxLength={HOMEPAGE_FIELD_LIMITS.workHeadline.max}
                editMode={editMode && activeStop === 1}
                onChange={(v) => updateField('workHeadline', v)}
              />
            </span>
          </div>
        </div>

        {/* Phone Stop 3 Top Heading */}
        <div
          ref={(el) => {
            phoneTopRefs.current[3] = el;
          }}
          className={`absolute top-0 inset-x-4 flex flex-col items-center text-center will-change-[transform,opacity] ${
            editMode && activeStop !== 3 ? 'pointer-events-none' : ''
          }`}
          style={{ opacity: 0 }}
        >
          <div className="mb-[-6px]">
            <span className="font-hand text-[clamp(35px,9.6vw,46px)] font-semibold text-[#FFA800] leading-[0.84] inline-block -rotate-[4deg]">
              <HomeEditable
                value={displayContent.contactEyebrow}
                maxLength={HOMEPAGE_FIELD_LIMITS.contactEyebrow.max}
                editMode={editMode && activeStop === 3}
                onChange={(v) => updateField('contactEyebrow', v)}
              />
            </span>
          </div>
          <span className="text-[clamp(44px,12vw,56px)] font-extrabold tracking-[-0.048em] leading-[0.94] text-[#0a0a0a] whitespace-nowrap">
            <HomeEditable
              value={displayContent.contactHeadline}
              maxLength={HOMEPAGE_FIELD_LIMITS.contactHeadline.max}
              editMode={editMode && activeStop === 3}
              onChange={(v) => updateField('contactHeadline', v)}
            />
          </span>
        </div>
      </div>

      {/* Synced Behind-Everything Rotating Rounded Light-Grey Starburst (z-[11] < text z-[15] < portrait z-20) */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[48%] sm:top-[44%] lg:top-[52%] -translate-x-1/2 -translate-y-1/2 w-[min(370px,88vw,54vh)] sm:w-[min(680px,82vw,68vh)] lg:w-[min(68vh,660px)] aspect-[3/4] z-[11] pointer-events-none"
      >
        <div
          ref={starRigRef}
          className="relative w-full h-full pointer-events-none will-change-transform [contain:layout_style]"
        >
          <svg
            viewBox="0 0 300 300"
            className={`star-spin-slow absolute -right-[14%] lg:-right-[17%] top-[14%] w-[72%] lg:w-[75%] aspect-square pointer-events-none transition-opacity duration-400 ${
              activeStop === 2 ? 'opacity-0 pause-subtree-anims' : 'opacity-100'
            }`}
          >
            <path fill="#EFEFEF" d={ROUNDED_STARBURST_PATH} />
          </svg>
        </div>
      </div>

      {/* Full-Frame High-Res 360° Subject Camera Rig (static centering wrapper + GPU-only inner transform) */}
      <div className="absolute left-1/2 top-[48%] sm:top-[44%] lg:top-[52%] -translate-x-1/2 -translate-y-1/2 w-[min(370px,88vw,54vh)] sm:w-[min(680px,82vw,68vh)] lg:w-[min(68vh,660px)] aspect-[3/4] z-20 pointer-events-none">
        <div
          ref={subjectRigRef}
          className="relative w-full h-full pointer-events-none select-none will-change-transform [contain:layout_style]"
        >
          {/* Compact torso-only drag zone so transparent side margins never block interactive buttons behind z-20 */}
          <div
            onPointerDown={onRigPointerDown}
            onPointerMove={onRigPointerMove}
            onPointerUp={onRigPointerUp}
            onPointerCancel={onRigPointerUp}
            onPointerEnter={() => {
              if (activeStop === 1) triggerFlashBurstRef.current?.();
            }}
            title="Scroll to orbit, or drag to peek"
            className="absolute left-[18%] right-[28%] top-[16%] bottom-[12%] z-[25] pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
          />

          {/* Stop 1 (Desktop Only): Cap-Locked 'The / non- [cap] boring part.' BEHIND Transparent Portrait — harmonized with Stops 0, 2, 3 */}
          <div
            aria-hidden={activeStop !== 1}
            aria-label={`${displayContent.workEyebrow} ${displayContent.workHeadlineLeft}${displayContent.workHeadlineRight}`}
            className={`hidden lg:block absolute left-[55%] top-[calc(17.5%+9px)] -translate-x-1/2 -translate-y-1/2 select-none text-[clamp(48px,min(5.4vw,9vh),84px)] transition-[opacity,transform] duration-400 ease-out ${
              editMode && activeStop === 1
                ? 'z-[35] pointer-events-auto opacity-100 scale-100'
                : activeStop === 1
                ? 'z-[15] pointer-events-none opacity-100 scale-100'
                : 'z-[15] pointer-events-none opacity-0 scale-95'
            }`}
          >
            <div ref={stop1ParallaxRef} className="will-change-transform">
              <div className="relative grid grid-cols-[5.5em_1.55em_5.5em] items-end">
                {/* Left of cap: Golden handwritten 'The' tucked right above bold black 'non-' */}
                <div className="col-start-1 justify-self-end flex flex-col items-start translate-x-[0.06em]">
                  <span className="font-hand font-semibold text-[#FFA800] text-[1.02em] leading-[0.72] inline-block -rotate-[12deg] mb-[-0.18em] ml-[0.04em] relative z-[2]">
                    <HomeEditable
                      value={displayContent.workEyebrow}
                      maxLength={HOMEPAGE_FIELD_LIMITS.workEyebrow.max}
                      editMode={editMode && activeStop === 1}
                      onChange={(v) => updateField('workEyebrow', v)}
                    />
                  </span>
                  <span className="font-extrabold tracking-[-0.048em] leading-[0.92] text-[#0a0a0a] whitespace-nowrap">
                    <HomeEditable
                      value={displayContent.workHeadlineLeft}
                      maxLength={HOMEPAGE_FIELD_LIMITS.workHeadlineLeft.max}
                      editMode={editMode && activeStop === 1}
                      onChange={(v) => updateField('workHeadlineLeft', v)}
                    />
                  </span>
                </div>

                {/* Cap window — Madhukar's transparent z-20 cap & brim sit in front here */}
                <div aria-hidden="true" className="col-start-2" />

                {/* Right of cap brim: bold black 'boring part.' running cleanly above the scrolling cards */}
                <div className="col-start-3 justify-self-start -ml-[0.06em] font-extrabold tracking-[-0.048em] leading-[0.92] text-[#0a0a0a] whitespace-nowrap">
                  <HomeEditable
                    value={displayContent.workHeadlineRight}
                    maxLength={HOMEPAGE_FIELD_LIMITS.workHeadlineRight.max}
                    editMode={editMode && activeStop === 1}
                    onChange={(v) => updateField('workHeadlineRight', v)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Stop 2: Cap-Locked 'What backs / the brief' + Rotating Rounded Grey Star BEHIND Transparent Portrait (harmonized across phone, tablet, desktop) */}
          <div
            aria-hidden={activeStop !== 2}
            aria-label={`${displayContent.briefWord1} ${displayContent.briefWord2} ${displayContent.briefWord3} ${displayContent.briefWord4}`}
            className={`absolute left-[54%] lg:left-[55%] top-[14%] sm:top-[14%] lg:top-[calc(15.5%+8px)] -translate-x-1/2 -translate-y-1/2 select-none text-[clamp(34px,10vw,44px)] sm:text-[clamp(52px,6.8vw,68px)] lg:text-[clamp(56px,min(6.4vw,10.2vh),96px)] transition-[opacity,transform] duration-500 ease-out ${
              editMode && activeStop === 2
                ? 'z-[35] pointer-events-auto opacity-100 scale-100'
                : activeStop === 2
                ? 'z-[15] pointer-events-none opacity-100 scale-100'
                : 'z-[15] pointer-events-none opacity-0 scale-95 pause-subtree-anims'
            }`}
          >
            <div ref={stop2ParallaxRef} className="will-change-transform">
              <div className="relative grid grid-cols-[3.2em_1.05em_3.2em] items-baseline">
                {/* Slowly rotating rounded soft light-grey 9-point starburst behind 'What / the' & left shoulder */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 300"
                  className="star-spin-slow absolute left-[calc(50%-3.15em)] top-[0.04em] w-[3.65em] h-[3.65em] pointer-events-none z-[1]"
                >
                  <path fill="#EFEFEF" d={ROUNDED_STARBURST_PATH} />
                </svg>

                {/* Line 1: Bold black 'What' + Golden-amber handwritten 'backs' */}
                <div className="relative z-[3] col-start-1 justify-self-end translate-x-[0.06em] font-extrabold tracking-[-0.048em] leading-[0.88] text-[#0a0a0a] whitespace-nowrap">
                  <HomeEditable
                    value={displayContent.briefWord1}
                    maxLength={HOMEPAGE_FIELD_LIMITS.briefWord1.max}
                    editMode={editMode && activeStop === 2}
                    onChange={(v) => updateField('briefWord1', v)}
                  />
                </div>
                <div className="relative z-[3] col-start-2 col-span-2 justify-self-start pl-[0.12em] leading-[0.76] whitespace-nowrap">
                  <span className="font-hand font-semibold text-[#FFA800] text-[1.24em] inline-block -rotate-[7deg] translate-y-[0.06em]">
                    <HomeEditable
                      value={displayContent.briefWord2}
                      maxLength={HOMEPAGE_FIELD_LIMITS.briefWord2.max}
                      editMode={editMode && activeStop === 2}
                      onChange={(v) => updateField('briefWord2', v)}
                    />
                  </span>
                </div>

                {/* Line 2: Bold black 'the' + cap overlap window + Bold black 'brief' */}
                <div className="relative z-[3] col-start-1 justify-self-end pr-[0.08em] font-extrabold tracking-[-0.048em] leading-[0.94] text-[#0a0a0a] whitespace-nowrap">
                  <HomeEditable
                    value={displayContent.briefWord3}
                    maxLength={HOMEPAGE_FIELD_LIMITS.briefWord3.max}
                    editMode={editMode && activeStop === 2}
                    onChange={(v) => updateField('briefWord3', v)}
                  />
                </div>
                <div aria-hidden="true" className="col-start-2" />
                <div className="relative z-[3] col-start-3 justify-self-start pl-[0.08em] font-extrabold tracking-[-0.048em] leading-[0.94] text-[#0a0a0a] whitespace-nowrap">
                  <HomeEditable
                    value={displayContent.briefWord4}
                    maxLength={HOMEPAGE_FIELD_LIMITS.briefWord4.max}
                    editMode={editMode && activeStop === 2}
                    onChange={(v) => updateField('briefWord4', v)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Separate Realistic Studio Floor Shadow (stays anchored beneath crossed legs across 360° angles) */}
          <div
            ref={floorShadowRef}
            aria-hidden="true"
            className="absolute left-[14%] right-[14%] top-[81.5%] h-[11%] z-[19] pointer-events-none will-change-transform"
          >
            {/* Wide soft studio softbox penumbra */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 50% 50% at 50% 52%, rgba(17,17,17,0.13) 0%, rgba(17,17,17,0.06) 46%, rgba(17,17,17,0.015) 70%, transparent 82%)',
              }}
            />
            {/* Tight grounded contact shadow beneath seated hips & socks */}
            <div
              className="absolute left-[11%] right-[11%] top-[18%] bottom-[22%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 50% 50% at 50% 52%, rgba(17,17,17,0.26) 0%, rgba(17,17,17,0.11) 42%, transparent 74%)',
              }}
            />
          </div>

          <div ref={orbitStackRef} className="absolute inset-0 z-20 pointer-events-none">
            {ORBIT_FRAME_DEGREES.map((deg, idx) => (
              <img
                key={deg}
                ref={(el) => {
                  frameRefs.current[idx] = el;
                }}
                src={orbitFrames[deg]}
                alt={`Madhukar portrait ${idx * 45}°`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                style={{ opacity: idx === 0 ? 1 : 0, transform: 'translateZ(0)' }}
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />
            ))}
          </div>

          {/* Stop 1 Transparent Illustration Style Flash / Blink Overlay Stack (all viewports including phone) */}
          <div aria-hidden="true" className="absolute inset-0 z-[21] pointer-events-none">
            {STOP1_FLASH_FRAMES.map((src, idx) => (
              <img
                key={src}
                ref={(el) => {
                  flashFrameRefs.current[idx] = el;
                }}
                src={src}
                alt=""
                loading="eager"
                decoding="async"
                style={{ opacity: 0, transform: 'translateZ(0)' }}
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />
            ))}
          </div>

          {/* Interactive Draggable Scrapbook Doodles */}
          <RigDoodles
            activeStop={activeStop}
            onOpenBrand={(brandId) => onOpenCaseStudy(brandId)}
          />
        </div>

        {/* Stop 0 Cute Small Honeybee Flying Near Madhukar's Shoulder (tap 5 times to unlock homepage editing) */}
        <div
          className={`absolute left-[9%] top-[33%] sm:left-[21%] sm:top-[28%] lg:left-[21%] lg:top-[30%] z-[28] transition-all duration-400 ease-out ${
            activeStop === 0 && !isModalOpen
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-75 pointer-events-none pause-subtree-anims'
          }`}
        >
          <button
            type="button"
            data-no-hue-hover
            onClick={(e) => {
              e.stopPropagation();
              handleBeeTap();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Flapping honeybee"
            className={`relative -m-2 p-2 bg-transparent border-0 cursor-pointer focus:outline-none touch-manipulation transition-transform duration-150 ${
              beeBounce ? 'scale-125' : 'scale-100'
            }`}
          >
            <div className="bee-float-flight relative w-[38px] h-[34px] sm:w-[44px] sm:h-[40px] pointer-events-none">
              <svg viewBox="0 0 64 56" fill="none" className="w-full h-full overflow-visible">
                {/* Soft dotted flight loop behind the bee */}
                <path
                  d="M4 44 C10 49, 20 45, 22 37 C23 32, 17 31, 18 36 C19 41, 29 40, 33 31"
                  stroke="#111111"
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="2.5 3.5"
                />
                {/* Fluttering translucent wings */}
                <ellipse
                  cx="39"
                  cy="18"
                  rx="6.2"
                  ry="8.8"
                  transform="rotate(-18 39 18)"
                  fill="#FFFFFF"
                  fillOpacity="0.88"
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
                  fillOpacity="0.85"
                  stroke="#111111"
                  strokeWidth="1.5"
                  className="bee-wing-buzz"
                />
                {/* Chubby yellow & ink honeybee body */}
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
                {/* Dark honeybee stripes */}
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
                <path
                  d="M32.6 30.2 L29 31.2 L33 28.4"
                  fill="#111111"
                />
                {/* Cute face dot & antennae */}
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
          </button>
        </div>

        {/* Stop 0 Small Bright Yellow Rotating Star + Rotating "Remember to Scroll" Text Ring */}
        <div
          className={`absolute top-[18.5%] right-[1%] sm:top-[15%] sm:right-[2%] lg:top-[18%] lg:right-[3%] z-[32] transition-all duration-400 ease-out ${
            activeStop === 0 && !isModalOpen
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-75 pointer-events-none pause-subtree-anims'
          }`}
        >
          <button
            type="button"
            data-no-hue-hover
            onClick={() => onJumpToStop(1)}
            aria-label="Remember to scroll — jump to next section"
            className="scroll-stamp-float group relative w-[78px] h-[78px] sm:w-[90px] sm:h-[90px] lg:w-[96px] lg:h-[96px] flex items-center justify-center cursor-pointer focus:outline-none bg-transparent"
          >
            {/* Rotating Circular "REMEMBER TO SCROLL" Text Ring */}
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="scroll-stamp-spin relative z-10 w-full h-full pointer-events-none"
            >
              <defs>
                <path
                  id="rememberScrollRingPath"
                  d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                />
              </defs>
              <text
                fill="#111111"
                fillOpacity="0.84"
                fontSize="9.4"
                fontWeight="800"
                letterSpacing="1.85"
              >
                <textPath href="#rememberScrollRingPath" startOffset="0%">
                  REMEMBER TO SCROLL • REMEMBER TO SCROLL •
                </textPath>
              </text>
            </svg>
            {/* Small Rotating Bright Yellow Starburst Center */}
            <svg
              viewBox="0 0 300 300"
              aria-hidden="true"
              className="star-spin-slow absolute w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] z-[8] pointer-events-none transition-transform duration-200 group-hover:scale-110"
            >
              <path fill="#FFD400" d={ROUNDED_STARBURST_PATH} />
            </svg>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="animate-nudge-bob relative z-10 text-[#111111] pointer-events-none"
            >
              <path
                d="M12 5v14M6.5 13.5 12 19l5.5-5.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Stop 2: Full-Banner Behind-the-Curtains Backpack Explosion */}
      <BehindTheCurtainsLayer visible={activeStop === 2} />

      {/* GPU-Composited Editorial Stops — Clean bottom actions on phone (<640px), Right-side glassmorphic overlay on tablet (640-1023px), Behind transparent portrait on desktop (lg:z-[15] < z-20) */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          editMode ? 'z-40 lg:z-[42]' : 'z-40 lg:z-[15]'
        }`}
      >
        {/* STOP 0: INTRO */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <section
            ref={(el) => {
              stopRefs.current[0] = el;
            }}
            className="w-[min(372px,93vw)] sm:w-[min(450px,60vw)] lg:w-[min(450px,38vw)] min-h-[192px] sm:min-h-0 flex flex-col justify-center sm:block bg-white/22 lg:bg-transparent backdrop-blur-md backdrop-saturate-150 lg:backdrop-blur-none lg:backdrop-saturate-100 px-4 py-6 sm:p-6 lg:p-0 rounded-2xl sm:rounded-3xl lg:rounded-none border border-white/55 lg:border-0 shadow-[0_14px_36px_rgba(17,17,17,0.10),inset_0_1px_0_rgba(255,255,255,0.7)] lg:shadow-none will-change-[transform,opacity] origin-center [contain:layout_style]"
          >
            {/* Tablet & Desktop Heading Lockup (Phone renders heading consistently on top near portrait) */}
            <div className="hidden sm:block lg:-ml-[clamp(56px,7vw,108px)] mb-1 lg:mb-2">
              <div className="mb-[-9px] lg:mb-[-15px] lg:-ml-2">
                <span className="font-hand text-[clamp(35px,5vw,46px)] lg:text-[clamp(46px,min(5vw,7.8vh),74px)] font-semibold text-[#FFA800] leading-[0.82] inline-block -rotate-[7deg]">
                  <HomeEditable
                    value={displayContent.introEyebrow}
                    maxLength={HOMEPAGE_FIELD_LIMITS.introEyebrow.max}
                    editMode={editMode}
                    onChange={(v) => updateField('introEyebrow', v)}
                  />
                </span>
              </div>
              <NameMorph active={!isPhoneViewport && activeStop === 0 && !isModalOpen} />
            </div>

            <h1 className="hidden sm:block text-[clamp(24px,3.2vw,30px)] lg:text-[clamp(29px,min(3.2vw,5vh),48px)] font-semibold tracking-[-0.03em] leading-[1.1] text-[#8f949e] lg:text-[#c7c9ce] mt-1 lg:mt-2 mb-2 lg:mb-4">
              <HomeEditable
                value={displayContent.introRole}
                maxLength={HOMEPAGE_FIELD_LIMITS.introRole.max}
                editMode={editMode}
                onChange={(v) => updateField('introRole', v)}
              />
            </h1>

            {/* Description omitted on phones (<640px) for clean framing; shown on tablet/desktop */}
            <p className="hidden sm:block text-[14.5px] lg:text-[17.5px] leading-[1.56] lg:leading-[1.6] text-[#4b5059] lg:text-[#8d929c] max-w-[35ch]">
              <HomeEditable
                value={displayContent.introDescription}
                maxLength={HOMEPAGE_FIELD_LIMITS.introDescription.max}
                editMode={editMode}
                multiline
                onChange={(v) => updateField('introDescription', v)}
              />
            </p>

            <div className="flex flex-wrap items-start justify-center sm:justify-start gap-x-5 sm:gap-x-6 lg:gap-x-7 gap-y-2.5 lg:gap-y-3 mt-0 sm:mt-4 lg:mt-6">
              <div className="inline-flex flex-col items-center sm:items-start">
                <motion.button
                  type="button"
                  whileHover={editMode ? undefined : { y: -2 }}
                  whileTap={editMode ? undefined : { scale: 0.97 }}
                  onClick={() => {
                    if (!editMode) onOpenAbout();
                  }}
                  className="btn-hue-dark inline-flex items-center gap-1.5 text-[14.5px] sm:text-[13px] lg:text-[14px] font-semibold px-5 py-3 sm:py-2.5 lg:px-6 lg:py-3 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                >
                  <HomeEditable
                    value={displayContent.introCtaPrimary}
                    maxLength={HOMEPAGE_FIELD_LIMITS.introCtaPrimary.max}
                    editMode={editMode}
                    onChange={(v) => updateField('introCtaPrimary', v)}
                  />
                </motion.button>
                <div className="font-hand text-[18px] sm:text-[19px] lg:text-[21px] font-bold text-[#111111] inline-flex items-center gap-1 mt-1.5 sm:mt-1 lg:mt-1.5 ml-1 -rotate-2">
                  <svg width="20" height="18" viewBox="0 0 24 22" fill="none" aria-hidden="true">
                    <path
                      d="M4 18 C4 10, 10 6, 17 5"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M13 2 L19 5 L14 9"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <HomeEditable
                    value={displayContent.introCtaNote}
                    maxLength={HOMEPAGE_FIELD_LIMITS.introCtaNote.max}
                    editMode={editMode}
                    placeholder="note"
                    onChange={(v) => updateField('introCtaNote', v)}
                  />
                </div>
              </div>

              <button
                type="button"
                data-no-hue-hover
                onClick={() => {
                  if (!editMode) onJumpToStop(1);
                }}
                title="Scroll down to see work"
                className="inline-flex items-center gap-1.5 font-hand text-[20px] lg:text-[22px] font-bold text-[#5f646d] hover:text-[#111111] px-2.5 py-1.5 sm:py-1 rounded-full transition-colors cursor-pointer mt-1 sm:mt-0.5 lg:mt-1"
              >
                <svg
                  width="22"
                  height="24"
                  viewBox="0 0 26 28"
                  fill="none"
                  className="animate-nudge-bob"
                  aria-hidden="true"
                >
                  <path
                    d="M13 3 C12 11, 14 17, 13 23"
                    stroke="#111111"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M7 18 L13 25 L19 18"
                    stroke="#FFA800"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <HomeEditable
                  value={displayContent.introCtaSecondary}
                  maxLength={HOMEPAGE_FIELD_LIMITS.introCtaSecondary.max}
                  editMode={editMode}
                  onChange={(v) => updateField('introCtaSecondary', v)}
                />
              </button>
            </div>
          </section>
        </div>

        {/* STOP 1: WORK MARQUEE (Phone: marquee below portrait; Tablet: unified heading + marquee in right-side glass overlay; Desktop: marquee below cap-locked heading) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <section
            ref={(el) => {
              stopRefs.current[1] = el;
            }}
            className="w-[min(372px,93vw)] sm:w-[min(450px,60vw)] lg:w-[min(440px,37vw)] bg-white/22 lg:bg-transparent backdrop-blur-md backdrop-saturate-150 lg:backdrop-blur-none lg:backdrop-saturate-100 px-3 py-3 sm:p-6 lg:p-0 rounded-2xl sm:rounded-3xl lg:rounded-none border border-white/55 lg:border-0 shadow-[0_14px_36px_rgba(17,17,17,0.09),inset_0_1px_0_rgba(255,255,255,0.7)] lg:shadow-none will-change-[transform,opacity] origin-center [contain:layout_style]"
          >
            {/* Tablet-Only Card Heading so Stop 1 matches Stop 0 & Stop 3 inside the right glass overlay */}
            <div className="hidden sm:block lg:hidden mb-3.5">
              <div className="inline-flex flex-col items-start">
                <span className="font-hand text-[clamp(32px,4.6vw,42px)] font-semibold text-[#FFA800] leading-[0.76] inline-block -rotate-[10deg] mb-[-6px] ml-0.5">
                  <HomeEditable
                    value={displayContent.workEyebrow}
                    maxLength={HOMEPAGE_FIELD_LIMITS.workEyebrow.max}
                    editMode={editMode}
                    onChange={(v) => updateField('workEyebrow', v)}
                  />
                </span>
                <h2 className="text-[clamp(38px,5.6vw,52px)] font-extrabold tracking-[-0.048em] leading-[0.94] text-[#0a0a0a] whitespace-nowrap">
                  <HomeEditable
                    value={displayContent.workHeadline}
                    maxLength={HOMEPAGE_FIELD_LIMITS.workHeadline.max}
                    editMode={editMode}
                    onChange={(v) => updateField('workHeadline', v)}
                  />
                </h2>
              </div>
            </div>

            <div
              className="work-marquee-wrap work-marquee-mask relative h-[168px] sm:h-[224px] lg:h-[min(388px,44vh)] overflow-hidden mb-2.5 sm:mb-3 lg:mb-4"
              aria-label="Client projects"
            >
              <div
                className={`work-marquee-track flex flex-col gap-2 sm:gap-2.5 lg:gap-3 ${
                  activeStop !== 1 || isModalOpen ? 'pause-subtree-anims' : ''
                }`}
              >
                {marqueeBrands.map(({ brand, slide, idx }, listIdx) => (
                  <button
                    key={`${brand.id}-${listIdx}`}
                    type="button"
                    data-no-hue-hover
                    onClick={() => onOpenCaseStudy(brand.id)}
                    className="group w-full border border-white/55 lg:border-[#111111]/[0.08] bg-white/40 lg:bg-white backdrop-blur-xs lg:backdrop-blur-none rounded-xl p-2 sm:p-2 pr-3 sm:pr-3 grid grid-cols-[96px_1fr_auto] sm:grid-cols-[100px_1fr_auto] lg:grid-cols-[110px_1fr_auto] items-center gap-3 lg:gap-3.5 cursor-pointer text-left transition-all duration-200 hover:translate-x-1 hover:border-[#4A0E78] hover:shadow-[0_8px_20px_rgba(74,14,120,0.08)]"
                  >
                    <div className="w-[96px] h-[56px] sm:w-[100px] sm:h-[58px] lg:w-[110px] lg:h-[64px] rounded-lg overflow-hidden bg-[#f5f5f7] shrink-0">
                      <SlideVisual
                        brandName={brand.name}
                        category={brand.industry}
                        slide={slide}
                        index={idx}
                        compact
                        fitMode="contain"
                        adaptBackground
                        swatches={brand.swatches}
                      />
                    </div>
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-[15.5px] sm:text-[15.5px] lg:text-[16.5px] font-bold tracking-tight text-[#111111] group-hover:text-[#4A0E78] truncate transition-colors">
                        {brand.name}
                      </span>
                      <span className="text-[12px] sm:text-[11.5px] lg:text-[12.5px] font-medium text-[#5f646d] truncate">
                        {brand.industry}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-sm text-[#5f646d] group-hover:text-[#4A0E78] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    >
                      ↗
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-1 lg:mt-2 flex justify-center sm:justify-start">
              <motion.button
                type="button"
                whileHover={editMode ? undefined : { y: -2 }}
                whileTap={editMode ? undefined : { scale: 0.97 }}
                onClick={() => {
                  if (!editMode) onOpenAllWork();
                }}
                className="btn-hue-dark group inline-flex items-center gap-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] px-6 py-2.5 sm:py-2.5 lg:px-7 lg:py-3 text-[14px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">
                  <HomeEditable
                    value={displayContent.workCta}
                    maxLength={HOMEPAGE_FIELD_LIMITS.workCta.max}
                    editMode={editMode}
                    onChange={(v) => updateField('workCta', v)}
                  />
                </span>
                <span className="relative z-10 transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </motion.button>
            </div>
          </section>
        </div>

        {/* STOP 2: HUE-MAN (no card — centered backpack stage) */}
        <section
          ref={(el) => {
            stopRefs.current[2] = el;
          }}
          className="hidden"
          aria-hidden="true"
        />

        {/* STOP 3: CONTACT */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <section
            ref={(el) => {
              stopRefs.current[3] = el;
            }}
            className="w-[min(372px,93vw)] sm:w-[min(450px,60vw)] lg:w-[min(450px,38vw)] min-h-[236px] sm:min-h-0 flex flex-col justify-center sm:block bg-white/22 lg:bg-transparent backdrop-blur-md backdrop-saturate-150 lg:backdrop-blur-none lg:backdrop-saturate-100 px-4 py-6 sm:p-6 lg:p-0 rounded-2xl sm:rounded-3xl lg:rounded-none border border-white/55 lg:border-0 shadow-[0_14px_36px_rgba(17,17,17,0.10),inset_0_1px_0_rgba(255,255,255,0.7)] lg:shadow-none will-change-[transform,opacity] origin-center [contain:layout_style]"
          >
            {/* Tablet & Desktop Heading Lockup (Phone renders heading consistently on top near portrait) */}
            <div className="hidden sm:block lg:-ml-[clamp(36px,4.5vw,68px)] mb-3.5 lg:mb-6">
              <div className="mb-[-8px] lg:mb-[-17px]">
                <span className="font-hand text-[clamp(35px,5vw,46px)] lg:text-[clamp(52px,min(5.8vw,9vh),86px)] font-semibold text-[#FFA800] leading-[0.84] inline-block -rotate-[4deg]">
                  <HomeEditable
                    value={displayContent.contactEyebrow}
                    maxLength={HOMEPAGE_FIELD_LIMITS.contactEyebrow.max}
                    editMode={editMode}
                    onChange={(v) => updateField('contactEyebrow', v)}
                  />
                </span>
              </div>
              <h2 className="text-[clamp(46px,6.4vw,60px)] lg:text-[clamp(70px,min(7.8vw,12.2vh),118px)] font-extrabold tracking-[-0.048em] leading-[0.91] text-[#0a0a0a] whitespace-nowrap">
                <HomeEditable
                  value={displayContent.contactHeadline}
                  maxLength={HOMEPAGE_FIELD_LIMITS.contactHeadline.max}
                  editMode={editMode}
                  onChange={(v) => updateField('contactHeadline', v)}
                />
              </h2>
            </div>

            {/* Short one-liner on phones, full playful copy on tablets/desktop */}
            <p className="sm:hidden text-[15px] leading-[1.45] text-[#6d727c] text-center">
              <HomeEditable
                value={displayContent.contactPhoneTagline}
                maxLength={HOMEPAGE_FIELD_LIMITS.contactPhoneTagline.max}
                editMode={editMode}
                multiline
                onChange={(v) => updateField('contactPhoneTagline', v)}
              />
            </p>
            <p className="hidden sm:block text-[14.5px] lg:text-[17.5px] leading-[1.58] lg:leading-[1.6] text-[#4b5059] lg:text-[#8d929c] max-w-[36ch]">
              <HomeEditable
                value={displayContent.contactDescription}
                maxLength={HOMEPAGE_FIELD_LIMITS.contactDescription.max}
                editMode={editMode}
                multiline
                onChange={(v) => updateField('contactDescription', v)}
              />
            </p>

            <div className="flex flex-col items-center sm:items-start gap-2.5 lg:gap-3 mt-3.5 sm:mt-4 lg:mt-6">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 lg:gap-3">
                <motion.button
                  type="button"
                  whileHover={editMode ? undefined : { y: -2 }}
                  whileTap={editMode ? undefined : { scale: 0.97 }}
                  onClick={() => {
                    if (!editMode) onOpenContact();
                  }}
                  className="btn-hue-dark inline-flex items-center gap-1.5 text-[13.5px] sm:text-[13px] font-semibold px-4.5 sm:px-5 py-2.5 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                >
                  <HomeEditable
                    value={displayContent.contactCtaPrimary}
                    maxLength={HOMEPAGE_FIELD_LIMITS.contactCtaPrimary.max}
                    editMode={editMode}
                    onChange={(v) => updateField('contactCtaPrimary', v)}
                  />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={editMode ? undefined : { y: -1 }}
                  whileTap={editMode ? undefined : { scale: 0.97 }}
                  onClick={handleCopyEmail}
                  className="btn-hue-outline inline-flex items-center gap-1.5 text-[13.5px] sm:text-[13px] font-semibold px-4 py-2.5 rounded-full bg-white text-[#111111] border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                >
                  {copiedEmail && !editMode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#4A0E78]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <HomeEditable
                        value={displayContent.contactCtaCopy}
                        maxLength={HOMEPAGE_FIELD_LIMITS.contactCtaCopy.max}
                        editMode={editMode}
                        onChange={(v) => updateField('contactCtaCopy', v)}
                      />
                    </>
                  )}
                </motion.button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!editMode) onJumpToStop(0);
                }}
                className="btn-hue-outline inline-flex items-center gap-1.5 text-[13.5px] sm:text-[13px] font-semibold px-4 py-2.5 rounded-full bg-white text-[#111111] border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
              >
                <HomeEditable
                  value={displayContent.contactCtaBack}
                  maxLength={HOMEPAGE_FIELD_LIMITS.contactCtaBack.max}
                  editMode={editMode}
                  onChange={(v) => updateField('contactCtaBack', v)}
                />
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Secret 5-Tap Honeybee Homepage Edit Toolbar */}
      {editMode && !isModalOpen && (
        <HomepageEditToolbar
          activeStop={activeStop}
          user={authUser}
          isAdmin={isHomepageAdmin}
          adminChecking={adminChecking}
          isDirty={isDirty}
          saving={savingHome}
          feedback={editFeedback}
          contactEmail={draftContent.contactEmail}
          onChangeContactEmail={(email) => updateField('contactEmail', email)}
          onJumpToStop={onJumpToStop}
          onSave={handleSaveLive}
          onDiscard={handleDiscardEdits}
          onReset={handleResetLive}
          onSignIn={handleSignInClick}
          onSignOut={handleSignOutClick}
          onExit={() => setEditMode(false)}
        />
      )}
    </main>
  );
};
