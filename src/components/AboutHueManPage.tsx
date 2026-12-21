import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AboutPageContent,
  fetchAboutPageContent,
  loadAboutPageContent,
  resetAboutPageContent,
  resetAboutPageContentInFirestore,
  sanitizeAboutContent,
  saveAboutPageContent,
  saveAboutPageContentToFirestore,
} from '../utils/aboutPageContent';
import { ABOUT_LOGO_ROW_1, ABOUT_LOGO_ROW_2, AboutBrandLogo } from '../data/aboutLogos';
import { isVerticalLayoutViewport } from '../utils/viewport';

interface AboutHueManPageProps {
  onBackHome: () => void;
  onOpenWork?: () => void;
  authUser?: User | null;
  isAdmin?: boolean;
  adminChecking?: boolean;
  onSignInGoogle?: () => Promise<void>;
  onSignOutGoogle?: () => Promise<void>;
}

const MINI_CARD_ICONS: React.ReactNode[] = [
  <svg key="i0" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" />
  </svg>,
  <svg key="i1" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />
  </svg>,
  <svg key="i2" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="9" /><path d="M9 12l2 2 4-4" />
  </svg>,
  <svg key="i3" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
  </svg>,
  <svg key="i4" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
  </svg>,
  <svg key="i5" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" />
  </svg>,
  <svg key="i6" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" />
  </svg>,
  <svg key="i7" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>,
  <svg key="i8" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" />
  </svg>,
  <svg key="i9" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
  </svg>,
  <svg key="i10" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" />
  </svg>,
  <svg key="i11" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" />
  </svg>,
  <svg key="i12" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="12" cy="12" r="3" />
  </svg>,
  <svg key="i13" className="mini-card-icon w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
  </svg>,
];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

interface EditableFieldProps {
  value: string;
  onChange: (next: string) => void;
  editMode: boolean;
  multiline?: boolean;
  darkSurface?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: 'span' | 'div' | 'p' | 'h2' | 'h3';
  placeholder?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({
  value,
  onChange,
  editMode,
  multiline = false,
  darkSurface = false,
  className = '',
  style,
  as = 'span',
  placeholder,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!editMode) {
      setEditing(false);
    }
  }, [editMode]);

  const commit = (val: string) => {
    setEditing(false);
    onChange(val);
  };

  if (editMode && editing) {
    const inputStyle: React.CSSProperties = {
      font: 'inherit',
      letterSpacing: 'inherit',
      lineHeight: 'inherit',
      textAlign: 'inherit',
      color: darkSurface ? '#FFFFFF' : '#0B0B0F',
      background: darkSurface ? 'rgba(17, 17, 22, 0.92)' : 'rgba(255, 253, 240, 0.96)',
      border: '1.5px solid #F5B800',
      borderRadius: '8px',
      padding: multiline ? '8px 10px' : '2px 8px',
      outline: 'none',
      width: multiline ? '100%' : `${Math.max(10, Math.min(48, draft.length + 3))}ch`,
      maxWidth: '100%',
      minWidth: multiline ? '220px' : '72px',
      boxShadow: '0 0 0 3px rgba(250, 204, 21, 0.28)',
      ...style,
    };

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={Math.min(10, Math.max(2, Math.ceil(draft.length / 54)))}
          value={draft}
          placeholder={placeholder}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            setDraft(e.target.value);
            onChange(e.target.value);
          }}
          onBlur={() => commit(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              commit(draft);
            }
          }}
          style={inputStyle}
          className={className}
        />
      );
    }

    return (
      <input
        autoFocus
        type="text"
        value={draft}
        placeholder={placeholder}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={() => commit(draft)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            commit(draft);
          }
        }}
        style={inputStyle}
        className={className}
      />
    );
  }

  const Tag = as;
  return (
    <Tag
      className={`${className} ${editMode ? 'hm-editable-target' : ''}`.trim()}
      style={style}
      onClick={
        editMode
          ? (e: React.MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              setEditing(true);
            }
          : undefined
      }
      title={editMode ? 'Click to edit text' : undefined}
    >
      {value || (editMode ? placeholder || 'Empty text' : '')}
    </Tag>
  );
};

export const AboutHueManPage: React.FC<AboutHueManPageProps> = ({
  onBackHome,
  onOpenWork,
  authUser = null,
  isAdmin = false,
  adminChecking = false,
  onSignInGoogle,
  onSignOutGoogle,
}) => {
  const [content, setContent] = useState<AboutPageContent>(() => loadAboutPageContent());
  const [publishedContent, setPublishedContent] = useState<AboutPageContent>(() =>
    loadAboutPageContent()
  );
  const contentRef = useRef<AboutPageContent>(content);
  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  // Secret Edit Mode unlocked via 4–5 clicks/taps on top-left corner yellow 4-pointed star
  const [editMode, setEditMode] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingLive, setSavingLive] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const starClicksRef = useRef<number[]>([]);
  const savedTimerRef = useRef<number | null>(null);

  const isDirty = JSON.stringify(content) !== JSON.stringify(publishedContent);

  useEffect(() => {
    let active = true;
    fetchAboutPageContent()
      .then((remote) => {
        if (!active) return;
        setPublishedContent(remote);
        setContent(remote);
      })
      .catch((err) => {
        console.error('Failed to fetch About page content:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [pgTabMode, setPgTabMode] = useState<'impact' | 'skills'>('impact');
  const [activeStopIdx, setActiveStopIdx] = useState(0);

  // Refs for DOM & animations
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const portraitSparkleCanvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const cubeTrackRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const prismStageRef = useRef<HTMLDivElement>(null);
  const prismBoxRef = useRef<HTMLDivElement>(null);
  const cubeEmergeBeeRef = useRef<HTMLDivElement>(null);

  const journeyTrackRef = useRef<HTMLElement>(null);
  const pgCanvasRef = useRef<HTMLCanvasElement>(null);
  const pgCalloutRef = useRef<HTMLDivElement>(null);
  const pgBottomHintRef = useRef<HTMLDivElement>(null);
  const hudStepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const pgProgressRef = useRef(0);
  const pgSmoothRef = useRef(0);
  const activeStopRef = useRef(0);
  const editModeRef = useRef(false);
  useEffect(() => {
    editModeRef.current = editMode;
  }, [editMode]);

  const flashNotice = useCallback((msg: string) => {
    setSavedNotice(msg);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => {
      setSavedNotice(null);
    }, 2100);
  }, []);

  const updateContent = useCallback(
    (updater: (prev: AboutPageContent) => AboutPageContent) => {
      setContent((prev) => {
        const next = updater(prev);
        saveAboutPageContent(next);
        return next;
      });
      flashNotice('Unsaved draft — hit Save Live');
    },
    [flashNotice]
  );

  // Secret 4–5 click/tap unlock on hero top-left yellow four-pointed star (doodle-1)
  const handleStarSecretTap = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.stopPropagation();
      const now = performance.now();
      starClicksRef.current = [...starClicksRef.current.filter((t) => now - t < 2400), now];
      if (starClicksRef.current.length >= 4) {
        starClicksRef.current = [];
        setEditMode((prev) => {
          const next = !prev;
          setConfirmReset(false);
          flashNotice(next ? 'Edit mode unlocked' : 'Edit mode closed');
          return next;
        });
      }
    },
    [flashNotice]
  );

  const handleSaveLive = useCallback(async () => {
    if (!authUser) {
      flashNotice('Sign in with Google to save live');
      return;
    }
    const { error } = sanitizeAboutContent(contentRef.current);
    if (error) {
      flashNotice(error);
      return;
    }
    setSavingLive(true);
    try {
      const saved = await saveAboutPageContentToFirestore(contentRef.current, authUser.uid);
      setPublishedContent(saved);
      setContent(saved);
      flashNotice('Saved permanently for all visitors');
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('Missing or insufficient permissions')
          ? 'Only the site owner can publish live changes'
          : 'Could not save live right now';
      flashNotice(msg);
    } finally {
      setSavingLive(false);
    }
  }, [authUser, flashNotice]);

  const handleDiscardEdits = useCallback(() => {
    setContent(publishedContent);
    saveAboutPageContent(publishedContent);
    flashNotice('Unsaved edits discarded');
  }, [publishedContent, flashNotice]);

  const handleResetEdits = useCallback(async () => {
    setConfirmReset(false);
    if (authUser && isAdmin) {
      setSavingLive(true);
      try {
        const fresh = await resetAboutPageContentInFirestore();
        setPublishedContent(fresh);
        setContent(fresh);
        flashNotice('Restored default copy for everyone');
      } catch {
        flashNotice('Could not reset live content');
      } finally {
        setSavingLive(false);
      }
    } else {
      const fresh = resetAboutPageContent();
      setContent(fresh);
      flashNotice('Restored default copy locally');
    }
  }, [authUser, isAdmin, flashNotice]);

  // Helper: copy contact detail
  const handleCopy = (field: 'email' | 'phone', val: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1400);
  };

  const handleSeeWorkClick = () => {
    setModalOpen(false);
    if (onOpenWork) {
      onOpenWork();
    } else {
      onBackHome();
    }
  };

  // Scroll smoothly to any stop (0..N-1) inside scrollContainerRef
  const scrollToStop = useCallback((idx: number) => {
    const container = scrollContainerRef.current;
    const journeyTrack = journeyTrackRef.current;
    if (!container || !journeyTrack) return;
    const stopCount = Math.max(2, contentRef.current.journeyStops.length);
    const totalScroll = Math.max(1, journeyTrack.offsetHeight - container.clientHeight);
    const trackTop =
      journeyTrack.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop;
    const targetPct = idx / (stopCount - 1);
    container.scrollTo({
      top: trackTop + targetPct * totalScroll,
      behavior: 'smooth',
    });
  }, []);

  // 1. Portrait glasses animated sparkles
  useEffect(() => {
    const canvas = portraitSparkleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks = Array.from({ length: 16 }, (_, i) => ({
      x: ((i * 29 + 13) % 100) / 100,
      y: ((i * 47 + 7) % 100) / 100,
      r: 1.4 + (i % 3) * 0.85,
      phase: i * 0.8,
    }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(120, Math.floor(r.width * 2));
      canvas.height = Math.max(60, Math.floor(r.height * 2));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let t = 0;
    const draw = () => {
      t += 0.055;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t + s.phase));
        const px = s.x * w;
        const py = s.y * h;
        ctx.save();
        ctx.translate(px, py);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        const arm = s.r * 2.5;
        ctx.moveTo(0, -arm);
        ctx.quadraticCurveTo(0, 0, arm, 0);
        ctx.quadraticCurveTo(0, 0, 0, arm);
        ctx.quadraticCurveTo(0, 0, -arm, 0);
        ctx.quadraticCurveTo(0, 0, 0, -arm);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // 2. Wavy curved-path continuous carousel behind hero portrait
  useEffect(() => {
    const container = scrollContainerRef.current;
    let carouselOffset = 0;
    let scrollBoost = 0;
    let lastScrollY = container ? container.scrollTop : 0;

    const onContainerScroll = () => {
      if (!container) return;
      const dy = Math.abs(container.scrollTop - lastScrollY);
      lastScrollY = container.scrollTop;
      scrollBoost = Math.min(8, scrollBoost + dy * 0.08);
    };
    container?.addEventListener('scroll', onContainerScroll, { passive: true });

    let rafId = 0;
    const animateCurvedCarousel = () => {
      const cards = cardRefs.current.filter((c): c is HTMLDivElement => Boolean(c));
      if (cards.length > 0) {
        const vw = window.innerWidth;
        const isMobile = isVerticalLayoutViewport(vw, window.innerHeight);
        const spacing = isMobile
          ? Math.max(96, (vw + 180) / cards.length)
          : Math.max(124, (vw + 260) / cards.length);
        const totalWidth = cards.length * spacing;

        // Pause motion smoothly while in editMode so cards are super easy to click and edit!
        if (!editModeRef.current) {
          carouselOffset = (carouselOffset + 0.65 + scrollBoost) % totalWidth;
        }
        scrollBoost *= 0.92;

        const halfW = vw * 0.55;
        for (let i = 0; i < cards.length; i++) {
          const x =
            (((i * spacing - carouselOffset) % totalWidth) + totalWidth) % totalWidth - spacing;
          const xCentered = x + (isMobile ? 43 : 51) - vw * 0.5;
          const norm = xCentered / Math.max(halfW, 280);
          const curveY = (isMobile ? 22 : 34) + Math.sin(norm * Math.PI * 1.85) * (isMobile ? 22 : 34);
          const rotDeg = Math.cos(norm * Math.PI * 1.85) * 10;
          cards[i].style.transform = `translate3d(${x.toFixed(1)}px, ${curveY.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(2)}deg)`;
        }
      }
      rafId = requestAnimationFrame(animateCurvedCarousel);
    };
    rafId = requestAnimationFrame(animateCurvedCarousel);

    return () => {
      cancelAnimationFrame(rafId);
      container?.removeEventListener('scroll', onContainerScroll);
    };
  }, []);

  // 3. Unified Scroll Choreography: Cube + Emerging Bee, Pixel Garden Progress, Editorial Parallax, Reveal Observer
  const updateAllOnScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const vh = container.clientHeight || window.innerHeight || 800;

    // A) Cube + Emerging Bee choreography
    const cubeTrack = cubeTrackRef.current;
    const heroEl = heroRef.current;
    const marqueeTrack = marqueeTrackRef.current;
    const prismBox = prismBoxRef.current;
    const prismStage = prismStageRef.current;
    const cubeBee = cubeEmergeBeeRef.current;

    if (cubeTrack && heroEl && marqueeTrack && prismBox && prismStage && cubeBee) {
      const rect = cubeTrack.getBoundingClientRect();
      const total = Math.max(1, cubeTrack.offsetHeight - vh);
      const progress = clamp(-rect.top / total, 0, 1);

      heroEl.style.opacity = String(clamp(1 - progress * 4.5, 0, 1));
      marqueeTrack.style.transform = `translate3d(${(-progress * 42).toFixed(2)}%, 0, 0)`;

      const cubeRotY = progress * 290;
      const cubeRotX = Math.sin(progress * Math.PI) * 8;
      prismBox.style.transform = `rotateX(${cubeRotX}deg) rotateY(${cubeRotY}deg)`;

      const beeT = clamp((progress - 0.56) / 0.42, 0, 1);
      const beeEase = easeOutCubic(beeT);
      prismStage.style.opacity = String(lerp(1, 0.12, beeEase));
      prismStage.style.transform = `scale(${lerp(1, 0.85, beeEase)})`;

      if (beeT > 0.01) {
        const beeY = lerp(0, 44, beeEase);
        const beeX = Math.sin(beeEase * Math.PI * 1.5) * 42;
        const beeScale = lerp(0.45, 1.15, beeEase);
        const beeRot = Math.cos(beeEase * Math.PI * 1.5) * 24 + 90;
        cubeBee.style.opacity = String(clamp(beeT * 3, 0, 1));
        cubeBee.style.transform = `translate3d(calc(-50% + ${beeX.toFixed(1)}px), calc(-50% + ${beeY.toFixed(1)}vh), 0) scale(${beeScale.toFixed(2)}) rotate(${beeRot.toFixed(1)}deg)`;
      } else {
        cubeBee.style.opacity = '0';
      }
    }

    // B) Pixel Garden Scroll Progress
    const journeyTrack = journeyTrackRef.current;
    if (journeyTrack) {
      const rect = journeyTrack.getBoundingClientRect();
      const totalScroll = Math.max(1, journeyTrack.offsetHeight - vh);
      pgProgressRef.current = clamp(-rect.top / totalScroll, 0, 1);
    }

    // C) Editorial Parallax Elements inside scroll container
    const pNodes = container.querySelectorAll<HTMLElement>('[data-parallax]');
    pNodes.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax') || '0') || 0;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const offset = (rect.top + rect.height * 0.5 - vh * 0.5) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    updateAllOnScroll();

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { root: container, threshold: 0.1 }
    );

    const targets = container.querySelectorAll('.hueman-reveal');
    targets.forEach((el) => revealObserver.observe(el));

    const onResize = () => updateAllOnScroll();
    window.addEventListener('resize', onResize);

    const onNudge = () => {
      container.scrollBy({ top: Math.round(container.clientHeight * 0.7), behavior: 'smooth' });
    };
    window.addEventListener('hue:nudge-scroll', onNudge);

    return () => {
      revealObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hue:nudge-scroll', onNudge);
    };
  }, [updateAllOnScroll]);

  // 4. 16-Bit Pixel Garden Canvas Engine
  useEffect(() => {
    const canvas = pgCanvasRef.current;
    if (!canvas) return;
    const pgCtx = canvas.getContext('2d', { alpha: false });
    if (!pgCtx) return;

    let VW = 640;
    let VH = 360;
    const STOP_GAP = 280;
    const stopCount = Math.max(2, contentRef.current.journeyStops.length);
    const FLOWER_XS = Array.from({ length: stopCount }, (_, i) => i * STOP_GAP);
    const WORLD_END = FLOWER_XS[stopCount - 1];

    const MEADOW_FLOWERS: Array<{
      x: number;
      h: number;
      size: 'xs' | 'sm' | 'md';
      tone: 'white' | 'yellow';
      phase: number;
    }> = [];
    for (let x = -220; x <= WORLD_END + 260; x += 38) {
      const r = hash(x * 0.37 + 12.1);
      const nearHero = FLOWER_XS.some((hx) => Math.abs(hx - x) < 22);
      if (nearHero || r < 0.24) continue;
      MEADOW_FLOWERS.push({
        x: x + Math.round((hash(x + 5) - 0.5) * 14),
        h:
          r > 0.78
            ? 22 + Math.floor(hash(x + 9) * 10)
            : r > 0.48
            ? 14 + Math.floor(hash(x + 11) * 7)
            : 9 + Math.floor(hash(x + 17) * 4),
        size: r > 0.78 ? 'md' : r > 0.48 ? 'sm' : 'xs',
        tone: hash(x + 23) > 0.55 ? 'white' : 'yellow',
        phase: hash(x + 31) * Math.PI * 2,
      });
    }

    const HOUSES = [
      { x: 110, variant: 0 },
      { x: 390, variant: 1 },
      { x: 670, variant: 0 },
      { x: 960, variant: 1 },
    ];

    const CLOUDS = [
      { x: 60, y: 46, w: 68 },
      { x: 310, y: 34, w: 54 },
      { x: 540, y: 58, w: 76 },
      { x: 820, y: 40, w: 60 },
    ];

    const POLLEN: Array<{ x: number; y: number; life: number; color: string }> = [];

    const resizeGarden = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const scale = w < 640 ? 1.5 : 2;
      VW = Math.max(320, Math.ceil(w / scale));
      VH = Math.max(260, Math.ceil(h / scale));
      canvas.width = VW;
      canvas.height = VH;
      pgCtx.imageSmoothingEnabled = false;
    };

    resizeGarden();
    window.addEventListener('resize', resizeGarden);

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      pgCtx.fillStyle = color;
      pgCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawCirclePx = (cx: number, cy: number, r: number, color: string) => {
      pgCtx.fillStyle = color;
      const rr = r * r;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= rr) {
            pgCtx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
          }
        }
      }
    };

    const drawGrayCloud = (cx: number, cy: number, w: number) => {
      const x = Math.round(cx);
      const y = Math.round(cy);
      const h = Math.round(w * 0.22);
      px(x, y, w, Math.max(4, h - 2), '#16171B');
      px(x + Math.round(w * 0.14), y - 4, Math.round(w * 0.7), 5, '#1B1C21');
      px(x + Math.round(w * 0.28), y - 8, Math.round(w * 0.34), 4, '#202127');
      px(x + Math.round(w * 0.16), y - 4, Math.round(w * 0.28), 1, '#2B2C33');
    };

    const drawMiniHouse = (x: number, gy: number, variant: number) => {
      if (x < -60 || x > VW + 60) return;
      const w = variant === 0 ? 30 : 22;
      const h = variant === 0 ? 18 : 15;
      const bx = Math.round(x);
      const by = Math.round(gy - h);

      px(bx, by, w, h, '#232429');
      px(bx, by, 1, h, '#2E3036');
      const rh = variant === 0 ? 11 : 9;
      for (let r = 0; r < rh; r++) {
        const inset = Math.floor((r / rh) * (w / 2 + 2));
        px(bx - 2 + inset, by - r, w + 4 - inset * 2, 1, r === 0 ? '#3E4047' : '#2C2D33');
      }
      px(bx + w - 8, by - rh - 3, 4, 6, '#26272C');
      px(bx + 5, by + 5, 5, 5, '#FACC15');
      px(bx + 7, by + 5, 1, 5, '#232429');
      if (variant === 0) {
        px(bx + w - 10, by + 5, 5, 5, '#FDE047');
        px(bx + w - 8, by + 5, 1, 5, '#232429');
      }
      px(bx + Math.floor(w / 2) - 2, gy - 7, 5, 7, '#16171B');
    };

    const drawMiniTree = (x: number, gy: number, h: number) => {
      if (x < -24 || x > VW + 24) return;
      px(x - 1, gy - Math.round(h * 0.4), 2, Math.round(h * 0.4), '#25262B');
      drawCirclePx(x, gy - Math.round(h * 0.65), Math.round(h * 0.3), '#1E1F24');
      drawCirclePx(x - 3, gy - Math.round(h * 0.56), Math.round(h * 0.2), '#26272D');
    };

    const drawDiamond = (x: number, y: number, r: number, color: string, filled: boolean) => {
      pgCtx.fillStyle = color;
      for (let dy = -r; dy <= r; dy++) {
        const span = r - Math.abs(dy);
        if (filled) {
          pgCtx.fillRect(Math.round(x - span), Math.round(y + dy), Math.round(span * 2 + 1), 1);
        } else {
          pgCtx.fillRect(Math.round(x - span), Math.round(y + dy), 1, 1);
          pgCtx.fillRect(Math.round(x + span), Math.round(y + dy), 1, 1);
        }
      }
    };

    const drawMarioFlower = (
      cx: number,
      gy: number,
      h: number,
      size: 'xs' | 'sm' | 'md' | 'lg',
      lit: number,
      isFinal: boolean,
      tone: 'white' | 'yellow',
      t: number,
      phase: number
    ) => {
      const sway = Math.round(Math.sin(t * 1.9 + phase) * (size === 'lg' ? 1.2 : 0.6));
      const hx = Math.round(cx + sway);
      const hy = Math.round(gy - h);

      const stemCol = isFinal ? '#22C55E' : lit > 0.4 ? 'rgba(250,204,21,0.78)' : '#32343B';
      const leafCol = isFinal ? '#4ADE80' : lit > 0.4 ? '#FACC15' : '#2C2E35';
      const mainCol = isFinal
        ? '#FACC15'
        : lit > 0.35
        ? tone === 'white'
          ? '#FFFFFF'
          : '#FACC15'
        : tone === 'white'
        ? '#5A5D66'
        : '#6A5E30';
      const accentCol = isFinal
        ? '#38BDF8'
        : lit > 0.35
        ? tone === 'white'
          ? '#FACC15'
          : '#FFFFFF'
        : '#3E4048';

      const stemW = size === 'lg' ? 2 : 1;
      for (let i = 0; i < h; i++) {
        const fx = cx + Math.round(sway * (i / h));
        px(fx, gy - i, stemW, 1, stemCol);
      }

      if (size === 'lg') {
        for (let d = 0; d < 8; d++) {
          px(cx - d - 1, gy - 14 - Math.floor(d * 0.5), 2, 1, leafCol);
          px(cx + d + 2, gy - 20 - Math.floor(d * 0.5), 2, 1, leafCol);
        }
      } else if (size === 'md') {
        for (let d = 0; d < 5; d++) {
          px(cx - d - 1, gy - 8 - Math.floor(d * 0.6), 1, 1, leafCol);
          px(cx + d + 1, gy - 11 - Math.floor(d * 0.6), 1, 1, leafCol);
        }
      }

      if (size === 'xs') {
        drawDiamond(hx, hy, 3, mainCol, false);
        px(hx, hy, 1, 1, accentCol);
        return { x: hx, y: hy - 4 };
      }
      if (size === 'sm') {
        pgCtx.strokeStyle = mainCol;
        pgCtx.lineWidth = 1;
        pgCtx.beginPath();
        pgCtx.arc(hx, hy, 4.5, 0, Math.PI * 2);
        pgCtx.stroke();
        px(hx - 1, hy - 1, 2, 2, accentCol);
        return { x: hx, y: hy - 6 };
      }
      if (size === 'md') {
        drawDiamond(hx, hy - 5, 3, mainCol, true);
        drawDiamond(hx, hy + 5, 3, mainCol, true);
        drawDiamond(hx - 5, hy, 3, mainCol, true);
        drawDiamond(hx + 5, hy, 3, mainCol, true);
        drawCirclePx(hx, hy, 2, accentCol);
        return { x: hx, y: hy - 9 };
      }

      if (isFinal) {
        const pulse = 0.16 + Math.sin(t * 2.6) * 0.06;
        drawCirclePx(hx, hy, 26, `rgba(250,204,21,${(pulse * 0.3).toFixed(3)})`);
        pgCtx.strokeStyle = 'rgba(74,222,128,0.55)';
        pgCtx.lineWidth = 1;
        pgCtx.beginPath();
        pgCtx.arc(hx, hy, 20, 0, Math.PI * 2);
        pgCtx.stroke();

        drawDiamond(hx, hy, 16, '#F43F5E', false);
        drawDiamond(hx, hy, 12, '#FB923C', true);
        pgCtx.save();
        pgCtx.translate(hx, hy);
        pgCtx.rotate(Math.PI / 4);
        pgCtx.fillStyle = '#FACC15';
        pgCtx.fillRect(-8, -8, 16, 16);
        pgCtx.restore();
        drawCirclePx(hx, hy, 6, '#38BDF8');
        drawCirclePx(hx, hy, 3, '#FFFFFF');
        px(hx - 1, hy - 22, 2, 2, '#FFFFFF');
        px(hx - 1, hy + 20, 2, 2, '#FACC15');
        px(hx - 22, hy - 1, 2, 2, '#FACC15');
        px(hx + 20, hy - 1, 2, 2, '#FFFFFF');
        return { x: hx, y: hy - 20 };
      }

      if (lit > 0.25) {
        drawCirclePx(hx, hy, 18, `rgba(250,204,21,${(0.08 * lit).toFixed(3)})`);
      }
      const shape = Math.round(phase * 10) % 3;
      if (shape === 0) {
        pgCtx.strokeStyle = mainCol;
        pgCtx.lineWidth = 1.4;
        pgCtx.beginPath();
        pgCtx.arc(hx, hy, 12, 0, Math.PI * 2);
        pgCtx.stroke();
        drawDiamond(hx, hy, 8, mainCol, false);
        drawCirclePx(hx, hy, 3, accentCol);
      } else if (shape === 1) {
        drawDiamond(hx, hy - 8, 5, mainCol, true);
        drawDiamond(hx, hy + 8, 5, mainCol, true);
        drawDiamond(hx - 8, hy, 5, mainCol, true);
        drawDiamond(hx + 8, hy, 5, mainCol, true);
        drawCirclePx(hx, hy, 3, accentCol);
      } else {
        pgCtx.save();
        pgCtx.translate(hx, hy);
        pgCtx.strokeStyle = mainCol;
        pgCtx.lineWidth = 1.4;
        pgCtx.strokeRect(-8, -8, 16, 16);
        pgCtx.rotate(Math.PI / 4);
        pgCtx.fillStyle = mainCol;
        pgCtx.fillRect(-6, -6, 12, 12);
        pgCtx.restore();
        drawCirclePx(hx, hy, 3, accentCol);
      }
      return { x: hx, y: hy - 16 };
    };

    const drawDetailedBee = (bx: number, by: number, facingRight: boolean, tilt: number, t: number) => {
      const wingFrame = Math.sin(t * 42);
      const wingLift = wingFrame * 3.5;

      pgCtx.save();
      pgCtx.translate(bx, by);
      if (!facingRight) pgCtx.scale(-1, 1);
      pgCtx.rotate(tilt);

      drawCirclePx(0, 0, 14, 'rgba(250,204,21,0.12)');

      pgCtx.save();
      pgCtx.translate(-3, -5);
      pgCtx.rotate(-0.45 - wingLift * 0.08);
      pgCtx.fillStyle = 'rgba(255,255,255,0.58)';
      pgCtx.beginPath();
      pgCtx.ellipse(-2, -6, 6, 9, -0.2, 0, Math.PI * 2);
      pgCtx.fill();
      pgCtx.restore();

      pgCtx.save();
      pgCtx.translate(3, -5);
      pgCtx.rotate(0.25 + wingLift * 0.1);
      pgCtx.fillStyle = 'rgba(255,255,255,0.88)';
      pgCtx.beginPath();
      pgCtx.ellipse(2, -7, 6.5, 9.5, 0.2, 0, Math.PI * 2);
      pgCtx.fill();
      pgCtx.strokeStyle = 'rgba(11,11,15,0.45)';
      pgCtx.lineWidth = 1;
      pgCtx.stroke();
      pgCtx.restore();

      pgCtx.strokeStyle = '#E5E7EB';
      pgCtx.lineWidth = 1.2;
      pgCtx.beginPath();
      pgCtx.moveTo(-4, 6);
      pgCtx.lineTo(-6, 10);
      pgCtx.moveTo(0, 7);
      pgCtx.lineTo(-1, 11);
      pgCtx.moveTo(4, 6);
      pgCtx.lineTo(3, 10);
      pgCtx.stroke();

      px(-15, 0, 3, 2, '#FFFFFF');

      pgCtx.fillStyle = '#0B0B0F';
      pgCtx.beginPath();
      pgCtx.ellipse(0, 0, 12.5, 8.5, 0, 0, Math.PI * 2);
      pgCtx.fill();

      pgCtx.fillStyle = '#FACC15';
      pgCtx.beginPath();
      pgCtx.ellipse(0, 0, 11.2, 7.2, 0, 0, Math.PI * 2);
      pgCtx.fill();

      pgCtx.fillStyle = '#D97706';
      pgCtx.beginPath();
      pgCtx.ellipse(-1, 4.2, 8.5, 2.5, 0, 0, Math.PI * 2);
      pgCtx.fill();

      pgCtx.fillStyle = '#FEF08A';
      pgCtx.beginPath();
      pgCtx.ellipse(1, -3.5, 7.5, 2.2, 0, 0, Math.PI * 2);
      pgCtx.fill();

      pgCtx.save();
      pgCtx.beginPath();
      pgCtx.ellipse(0, 0, 11.2, 7.2, 0, 0, Math.PI * 2);
      pgCtx.clip();
      px(-8, -9, 3, 18, '#0B0B0F');
      px(-2, -9, 3, 18, '#0B0B0F');
      px(4, -9, 2, 18, '#0B0B0F');
      pgCtx.restore();

      px(7, -3, 3, 3, '#0B0B0F');
      px(8, -3, 1, 1, '#FFFFFF');
      px(7, 2, 2, 1, '#FB7185');

      pgCtx.strokeStyle = '#FFFFFF';
      pgCtx.lineWidth = 1.1;
      pgCtx.beginPath();
      pgCtx.moveTo(8, -5);
      pgCtx.quadraticCurveTo(12, -11, 15, -9);
      pgCtx.moveTo(6, -6);
      pgCtx.quadraticCurveTo(9, -12, 12, -11);
      pgCtx.stroke();
      px(15, -10, 2, 2, '#FACC15');
      px(12, -12, 2, 2, '#FACC15');

      pgCtx.restore();
    };

    const evalFlightOffset = (segIdx: number, f: number) => {
      const pattern = segIdx % 3;
      if (pattern === 0) {
        const lift = Math.sin(f * Math.PI) * 58;
        const swirlX =
          Math.sin(f * Math.PI * 2) *
          (f > 0.2 && f < 0.8 ? 22 : 0) *
          Math.sin(((f - 0.2) / 0.6) * Math.PI);
        const swirlY = (1 - Math.cos(f * Math.PI * 2)) * (f > 0.25 && f < 0.75 ? -14 : 0);
        return { ox: swirlX, oy: -(lift + Math.abs(swirlY)) };
      } else if (pattern === 1) {
        const lift = Math.sin(f * Math.PI) * 48 + Math.sin(f * Math.PI * 3) * 16 * Math.sin(f * Math.PI);
        const driftX = Math.sin(f * Math.PI * 2) * 14;
        return { ox: driftX, oy: -lift };
      } else {
        const lift = Math.sin(f * Math.PI) * 66;
        const swirlX = Math.sin(f * Math.PI * 2.5) * 18 * Math.sin(f * Math.PI);
        return { ox: swirlX, oy: -lift };
      }
    };

    const mapScrollToJourney = (pct: number) => {
      const totalSegs = stopCount - 1;
      const scaled = clamp(pct, 0, 1) * totalSegs;
      const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
      const rawLocal = scaled - segIdx;

      const DWELL = 0.2;
      let flyT = 0;
      let fRaw = 0;
      let activeStop = segIdx;
      let calloutAlpha = 1;

      if (rawLocal <= DWELL) {
        flyT = 0;
        activeStop = segIdx;
        calloutAlpha = 1;
      } else if (rawLocal >= 1 - DWELL) {
        flyT = 1;
        activeStop = segIdx + 1;
        calloutAlpha = 1;
      } else {
        fRaw = (rawLocal - DWELL) / (1 - 2 * DWELL);
        flyT = fRaw * fRaw * (3 - 2 * fRaw);
        activeStop = fRaw < 0.5 ? segIdx : segIdx + 1;
        const distEdge = Math.min(fRaw, 1 - fRaw);
        calloutAlpha = clamp(1 - distEdge * 3.2, 0, 1);
      }

      if (pct <= 0.015) {
        activeStop = 0;
        calloutAlpha = 1;
      }
      if (pct >= 0.985) {
        activeStop = stopCount - 1;
        calloutAlpha = 1;
      }

      const worldCamX = FLOWER_XS[segIdx] + (FLOWER_XS[segIdx + 1] - FLOWER_XS[segIdx]) * flyT;
      const flight = fRaw > 0 ? evalFlightOffset(segIdx, fRaw) : { ox: 0, oy: 0 };
      return { segIdx, flyT, fRaw, worldCamX, flight, activeStop, calloutAlpha };
    };

    let lastT = 0;
    let prevBeeX = 0;
    let rafId = 0;

    const renderGarden = (nowMs: number) => {
      const t = nowMs * 0.001;
      const dt = Math.min(0.05, (nowMs - lastT) * 0.001 || 0.016);
      lastT = nowMs;

      const pgProgress = pgProgressRef.current;
      pgSmoothRef.current += (pgProgress - pgSmoothRef.current) * Math.min(1, dt * 8.0);
      if (Math.abs(pgProgress - pgSmoothRef.current) < 0.0002) {
        pgSmoothRef.current = pgProgress;
      }

      const state = mapScrollToJourney(pgSmoothRef.current);
      const camX = state.worldCamX - VW * 0.5;
      const groundY = VH - 28;

      px(0, 0, VW, VH, '#050507');

      CLOUDS.forEach((c, i) => {
        const cx =
          (((c.x - camX * 0.08 + t * (1.5 + i * 0.3)) % (VW + 180)) + (VW + 180)) % (VW + 180) - 90;
        drawGrayCloud(cx, c.y, c.w);
      });

      const mShift = camX * 0.16;
      for (let sx = 0; sx < VW; sx += 2) {
        const wx = sx + mShift;
        const peakA = Math.max(0, Math.sin(wx * 0.0085)) * 34;
        const peakB = Math.max(0, Math.cos(wx * 0.015 + 1.4)) * 20;
        const mh = 18 + Math.round(peakA + peakB);
        px(sx, groundY - mh, 2, mh, '#141519');
        if (mh > 38) px(sx, groundY - mh, 2, 1, '#22242B');
      }

      const midShift = camX * 0.44;
      HOUSES.forEach((h) => {
        drawMiniHouse(h.x - midShift, groundY - 2, h.variant);
        drawMiniTree(h.x - 28 - midShift, groundY - 2, 26);
        drawMiniTree(h.x + 48 - midShift, groundY - 2, 20);
      });

      px(0, groundY, VW, VH - groundY, '#111114');
      px(0, groundY, VW, 2, '#FACC15');
      px(0, groundY + 2, VW, 1, '#A17E10');

      const gStart = Math.floor(camX / 10) - 2;
      const gEnd = gStart + Math.ceil(VW / 10) + 4;
      for (let g = gStart; g <= gEnd; g++) {
        const gx = g * 10 - camX;
        const gh = 4 + Math.floor(hash(g + 7) * 5);
        px(
          gx,
          groundY - gh,
          1,
          gh,
          hash(g + 13) > 0.7 ? 'rgba(255,255,255,0.28)' : 'rgba(250,204,21,0.34)'
        );
      }

      MEADOW_FLOWERS.forEach((f) => {
        const fx = f.x - camX;
        if (fx < -24 || fx > VW + 24) return;
        const nearLit = state.worldCamX >= f.x - 36;
        drawMarioFlower(fx, groundY, f.h, f.size, nearLit ? 1 : 0, false, f.tone, t, f.phase);
      });

      const landingPts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < stopCount; i++) {
        const sx = FLOWER_XS[i] - camX;
        const isFinal = i === stopCount - 1;
        const distStops = (state.worldCamX - FLOWER_XS[i]) / STOP_GAP;
        const lit = distStops >= -0.35 ? clamp(1 - Math.max(0, -distStops - 0.05) * 3, 0, 1) : 0;
        const hh = isFinal ? 84 : 58 + (i % 3) * 8;
        landingPts.push(
          drawMarioFlower(sx, groundY, hh, 'lg', lit, isFinal, i % 2 === 0 ? 'white' : 'yellow', t, i * 1.3)
        );
      }

      const pA = landingPts[state.segIdx];
      const pB = landingPts[state.segIdx + 1];
      const isFlying = state.fRaw > 0.01 && state.fRaw < 0.99;
      const hoverBob = Math.sin(t * 4.8) * (isFlying ? 1.2 : 3.2);
      const beeX = pA.x + (pB.x - pA.x) * state.flyT + state.flight.ox;
      const beeY = pA.y + (pB.y - pA.y) * state.flyT + state.flight.oy + hoverBob;

      const worldBeeX = beeX + camX;
      const facingRight = worldBeeX >= prevBeeX - 0.02;
      const tilt = isFlying
        ? clamp(
            (state.flight.oy < -25 ? -0.22 : 0.14) + Math.cos(state.fRaw * Math.PI * 2) * 0.14,
            -0.38,
            0.35
          )
        : Math.sin(t * 2.5) * 0.06;
      prevBeeX = worldBeeX;

      if (isFlying && Math.random() < 0.65) {
        POLLEN.push({
          x: worldBeeX,
          y: beeY,
          life: 1.0,
          color: Math.random() > 0.4 ? '#FACC15' : '#FFFFFF',
        });
      }
      for (let i = POLLEN.length - 1; i >= 0; i--) {
        const p = POLLEN[i];
        p.life -= dt * 1.1;
        p.y += dt * 4;
        if (p.life <= 0) {
          POLLEN.splice(i, 1);
          continue;
        }
        px(
          p.x - camX,
          p.y,
          2,
          2,
          p.life > 0.5 ? p.color : `rgba(250,204,21,${(p.life * 0.7).toFixed(2)})`
        );
      }

      drawDetailedBee(beeX, beeY, facingRight, tilt, t);

      if (activeStopRef.current !== state.activeStop) {
        activeStopRef.current = state.activeStop;
        setActiveStopIdx(state.activeStop);
      }

      const calloutEl = pgCalloutRef.current;
      if (calloutEl) {
        const alpha = editModeRef.current ? Math.max(0.92, state.calloutAlpha) : state.calloutAlpha;
        calloutEl.style.opacity = alpha.toFixed(2);
        const yLift = (1 - alpha) * 14;
        calloutEl.style.transform = `translate(-50%, ${yLift.toFixed(1)}px)`;
      }

      hudStepRefs.current.forEach((btn, i) => {
        if (!btn) return;
        btn.classList.toggle('is-active', i === state.activeStop);
        btn.classList.toggle('is-visited', i < state.activeStop);
      });

      if (pgBottomHintRef.current) {
        pgBottomHintRef.current.style.opacity = pgSmoothRef.current > 0.92 ? '0' : '0.82';
      }

      rafId = requestAnimationFrame(renderGarden);
    };

    rafId = requestAnimationFrame(renderGarden);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeGarden);
    };
  }, []);

  // Keyboard Escape and Backspace close modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) {
        setModalOpen(false);
      }
    };
    const onBeforeBack = (e: Event) => {
      if (modalOpen) {
        e.preventDefault();
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hue:before-back', onBeforeBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hue:before-back', onBeforeBack);
    };
  }, [modalOpen]);

  const activeStop = content.journeyStops[activeStopIdx] || content.journeyStops[0];
  const isCurrentStop = activeStop.period.toLowerCase().includes('present');

  return (
    <div
      ref={scrollContainerRef}
      onScroll={updateAllOnScroll}
      className="fixed inset-0 z-40 bg-white text-[#0B0B0F] overflow-y-auto overflow-x-clip scroll-smooth leading-relaxed"
    >
      {/* Top-Left Back Button — symmetrically aligned with fixed TopRightNav */}
      <div className="fixed top-3.5 left-4 sm:top-5 sm:left-7 lg:top-6 lg:left-9 z-[60]">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-hue-outline group inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[12.5px] sm:text-[13.5px] font-semibold tracking-[-0.015em] text-[#111111] bg-white/95 backdrop-blur-md border-[1.5px] border-[#111111] shadow-xs cursor-pointer"
        >
          <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
          <span>Back</span>
        </button>
      </div>

      <main>
        {/* ============================================================
            HERO SECTION (Portrait, Curved Carousel, Star Secret Unlock, Bio)
        ============================================================ */}
        <section
          ref={heroRef}
          id="hero"
          className="relative min-h-[100svh] flex flex-col items-center justify-start pt-[68px] sm:pt-[76px] pb-10 px-4 sm:px-8 lg:px-12 bg-white overflow-hidden"
          style={{ touchAction: 'pan-y' }}
        >
          {/* Radiating Dotted Pattern & Mad Hue Star Behind Portrait */}
          <div
            aria-hidden="true"
            className="hueman-dot-halo absolute top-[34%] left-1/2 w-[92vw] max-w-[760px] aspect-square rounded-full pointer-events-none z-0"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            fill="none"
            className="hueman-star-motif absolute top-[30%] left-1/2 w-[74vw] max-w-[540px] aspect-square pointer-events-none z-0 opacity-[0.14]"
          >
            <path
              d="M100 6 Q104 96 194 100 Q104 104 100 194 Q96 104 6 100 Q96 96 100 6 Z"
              fill="#F5B800"
            />
          </svg>

          {/* Secret Corner Yellow 4-Pointed Star Unlock Target (4–5 clicks/taps toggles edit mode; looks purely decorative) */}
          <div
            onClick={handleStarSecretTap}
            title={editMode ? 'Tap 4–5 times to lock edit mode' : undefined}
            className={`hueman-doodle-float absolute top-[12%] sm:top-[14%] left-[4%] sm:left-[6%] w-[30px] sm:w-[34px] z-[25] select-none cursor-default ${
              editMode ? 'drop-shadow-[0_0_12px_rgba(245,184,0,0.85)] opacity-100' : 'opacity-72'
            }`}
            style={{ animationDelay: '0s', touchAction: 'manipulation' }}
          >
            <svg viewBox="0 0 40 40" fill="none" className="w-full h-auto block">
              <path
                d="M20 4 Q21 19 36 20 Q21 21 20 36 Q19 21 4 20 Q19 19 20 4 Z"
                fill="#F5B800"
                stroke="#0B0B0F"
                strokeWidth="1.6"
              />
            </svg>
          </div>

          {/* Wavy Curved-Path Carousel Behind Hero Portrait */}
          <div
            className={`curved-carousel-stage absolute top-[120px] sm:top-[clamp(110px,16vh,185px)] left-0 right-0 h-[190px] sm:h-[240px] overflow-hidden ${
              editMode ? 'z-[20] pointer-events-auto' : 'z-[1] pointer-events-none'
            }`}
            aria-hidden={!editMode}
          >
            {content.carouselCards.map((card, idx) => {
              const cardTheme =
                card.variant === 'dark'
                  ? 'bg-[#0B0B0F] text-white border-[#0B0B0F]'
                  : card.variant === 'cream'
                  ? 'bg-[#FFFDF5] text-[#0B0B0F] border-[#F5B800]/40'
                  : 'bg-[#FAFAFC] text-[#0B0B0F] border-[#0B0B0F]/10';
              return (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`absolute top-4 sm:top-6 left-0 w-[86px] h-[100px] sm:w-[102px] sm:h-[116px] rounded-[13px] sm:rounded-[14px] p-2 sm:p-[11px] flex flex-col justify-between border shadow-[0_8px_20px_rgba(11,11,15,0.05)] will-change-transform ${cardTheme}`}
                >
                  {MINI_CARD_ICONS[idx % MINI_CARD_ICONS.length]}
                  <div>
                    <EditableField
                      as="div"
                      editMode={editMode}
                      darkSurface={card.variant === 'dark'}
                      value={card.title}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          carouselCards: prev.carouselCards.map((c, i) =>
                            i === idx ? { ...c, title: next } : c
                          ),
                        }))
                      }
                      className="text-[10.5px] sm:text-[11.2px] font-bold leading-[1.15] tracking-[-0.02em]"
                    />
                    <EditableField
                      as="div"
                      editMode={editMode}
                      darkSurface={card.variant === 'dark'}
                      value={card.sub}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          carouselCards: prev.carouselCards.map((c, i) =>
                            i === idx ? { ...c, sub: next } : c
                          ),
                        }))
                      }
                      className="text-[8.8px] sm:text-[9.3px] leading-[1.25] opacity-68 mt-0.5"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative z-[2] w-full max-w-[1040px] flex flex-col items-center text-center gap-[clamp(14px,2.8vw,26px)] pointer-events-none">
            {/* Portrait Stage */}
            <div
              className="relative w-[96vw] max-w-[940px] aspect-[4/3] select-none transition-all duration-250 pointer-events-none"
              aria-label="Madhukar Khare portrait"
            >
              {/* Remaining 5 Floating Doodles Framing Portrait */}
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                style={{ animationDelay: '1.1s' }}
                className="hueman-doodle-float absolute pointer-events-none z-[3] opacity-45 sm:opacity-72 top-[16%] sm:top-[22%] right-[5%] sm:right-[7%] w-6 sm:w-[32px]"
              >
                <ellipse cx="15" cy="14" rx="6" ry="3.5" fill="#FFFFFF" stroke="#0B0B0F" strokeWidth="1.4" transform="rotate(-22 15 14)" />
                <ellipse cx="22" cy="13" rx="5.5" ry="3.2" fill="#FFFFFF" stroke="#0B0B0F" strokeWidth="1.4" transform="rotate(18 22 13)" />
                <ellipse cx="19" cy="21" rx="9" ry="6" fill="#FACC15" stroke="#0B0B0F" strokeWidth="1.6" />
                <path d="M16 15 L16 27 M21 15 L21 27" stroke="#0B0B0F" strokeWidth="1.6" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                style={{ animationDelay: '2.0s' }}
                className="hueman-doodle-float absolute pointer-events-none z-[3] opacity-45 sm:opacity-72 top-[52%] sm:top-[54%] left-[2%] sm:left-[3%] w-6 sm:w-[30px]"
              >
                <path d="M8 26 Q14 14 20 22 T33 14" stroke="#0B0B0F" strokeWidth="2" strokeLinecap="round" fill="none" />
                <circle cx="33" cy="14" r="2.5" fill="#F5B800" stroke="#0B0B0F" strokeWidth="1.4" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                style={{ animationDelay: '0.6s' }}
                className="hueman-doodle-float absolute pointer-events-none z-[3] opacity-45 sm:opacity-72 top-[54%] sm:top-[58%] right-[3%] sm:right-[4%] w-6 sm:w-[34px]"
              >
                <path d="M21 6 L11 22 H20 L18 34 L29 18 H20 Z" fill="#FEF08A" stroke="#0B0B0F" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                style={{ animationDelay: '1.7s' }}
                className="hueman-doodle-float absolute pointer-events-none z-[3] opacity-45 sm:opacity-72 bottom-[14%] sm:bottom-[16%] left-[7%] sm:left-[10%] w-5 sm:w-[26px]"
              >
                <path d="M12 16 H26 V26 A6 6 0 0 1 20 32 H18 A6 6 0 0 1 12 26 Z" fill="#FFFFFF" stroke="#0B0B0F" strokeWidth="1.6" />
                <path d="M26 18 H29 A3 3 0 0 1 29 24 H26" stroke="#0B0B0F" strokeWidth="1.6" />
                <path d="M16 9 Q17 12 15 14 M21 9 Q22 12 20 14" stroke="#F5B800" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                style={{ animationDelay: '2.6s' }}
                className="hueman-doodle-float absolute pointer-events-none z-[3] opacity-45 sm:opacity-72 bottom-[14%] sm:bottom-[18%] right-[7%] sm:right-[10%] w-5 sm:w-[28px]"
              >
                <path d="M20 7 L28 23 L20 33 L12 23 Z" fill="#FFFFFF" stroke="#0B0B0F" strokeWidth="1.6" strokeLinejoin="round" />
                <line x1="20" y1="7" x2="20" y2="21" stroke="#0B0B0F" strokeWidth="1.5" />
                <circle cx="20" cy="22" r="2" fill="#F5B800" />
              </svg>

              {/* Portrait & Sparkly Glasses Overlay */}
              <div className="hueman-portrait-mask relative w-full h-full">
                <img
                  src="/assets/hueman/portrait-prism.webp"
                  alt="Madhukar Khare rainbow prism glasses portrait"
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none z-[1]"
                />
                <div
                  aria-hidden="true"
                  className="hueman-glasses-sparkle absolute left-[44.5%] top-[27.5%] w-[20.5%] h-[11.5%] pointer-events-none z-[3] rounded-[14px]"
                />
                <canvas
                  ref={portraitSparkleCanvasRef}
                  aria-hidden="true"
                  className="absolute left-[43%] top-[25%] w-[23%] h-[16%] pointer-events-none z-[4]"
                />
              </div>
            </div>

            {/* Larger Upward-Curved Heading Enveloping Base of Portrait */}
            <div className="w-[96vw] max-w-[960px] -mt-[42px] sm:mt-[clamp(-115px,-11vw,-54px)] relative z-[5] pointer-events-auto">
              <svg
                className="w-full h-auto block overflow-visible pointer-events-none"
                viewBox="0 0 960 165"
                aria-label={content.curvedHeading}
              >
                <defs>
                  <path id="hmHeadingArc" d="M 28 36 Q 480 162 932 36" />
                </defs>
                <text
                  textAnchor="middle"
                  className="fill-[#0B0B0F] font-black tracking-[-0.035em] text-[54px] sm:text-[62px]"
                >
                  <textPath href="#hmHeadingArc" startOffset="50%">
                    {content.curvedHeading}
                  </textPath>
                </text>
              </svg>

              {editMode && (
                <div className="mt-1 mb-2 flex justify-center">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.curvedHeading}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, curvedHeading: next }))
                    }
                    className="text-[13px] font-bold text-[#0B0B0F] px-2 py-0.5 bg-[#FFFDF2] rounded"
                  />
                </div>
              )}

              <EditableField
                as="p"
                editMode={editMode}
                value={content.heroWarning}
                onChange={(next) => updateContent((prev) => ({ ...prev, heroWarning: next }))}
                className="font-hand text-[clamp(1.05rem,2vw,1.35rem)] font-semibold text-[#5A5B66] -mt-3.5 mb-1.5 tracking-[0.01em] -rotate-1 inline-block"
              />
            </div>

            {/* Bio Copy & Action Buttons */}
            <div className="max-w-[680px] flex flex-col items-center gap-4 -mt-3 pointer-events-auto">
              <EditableField
                as="p"
                editMode={editMode}
                multiline
                value={content.heroBio}
                onChange={(next) => updateContent((prev) => ({ ...prev, heroBio: next }))}
                className="text-[clamp(0.95rem,1.55vw,1.1rem)] font-normal leading-[1.68] text-[#2E3039] max-w-[680px]"
              />

              <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!editMode) setModalOpen(true);
                  }}
                  className="btn-hue-dark inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-[#111111] text-white border-[1.5px] border-[#111111] hover:-translate-y-0.5 cursor-pointer"
                >
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.heroSayHelloLabel}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, heroSayHelloLabel: next }))
                    }
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!editMode) handleSeeWorkClick();
                  }}
                  className="btn-hue-outline inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-white text-[#111111] border-[1.5px] border-[#111111] hover:-translate-y-0.5 cursor-pointer"
                >
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.heroSeeWorkLabel}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, heroSeeWorkLabel: next }))
                    }
                  />
                </button>
              </div>
            </div>

            {/* Dual-Row Brand Logo Runner Below Description (Important logos shine & highlight) */}
            <div
              aria-label="Brands and partners collaborated with"
              className="hm-logo-runner-stage hm-logo-runner-mask w-full max-w-[1120px] mt-3 sm:mt-4 pointer-events-auto overflow-hidden py-1.5"
            >
              {[
                { key: 'row-1', logos: ABOUT_LOGO_ROW_1, trackClass: 'hm-logo-track-left' },
                { key: 'row-2', logos: ABOUT_LOGO_ROW_2, trackClass: 'hm-logo-track-right' },
              ].map((row, rowIdx) => (
                <div key={row.key} className={`overflow-x-hidden py-1.5 ${rowIdx === 0 ? 'mb-1 sm:mb-1.5' : ''}`}>
                  <div className={`${row.trackClass} flex w-max items-center`}>
                    {[0, 1].map((dupIdx) => (
                      <div key={`${row.key}-${dupIdx}`} className="flex items-center gap-2.5 sm:gap-3.5 pr-2.5 sm:pr-3.5">
                        {row.logos.map((logo: AboutBrandLogo, idx: number) => {
                          const isImp = Boolean(logo.important);
                          const shineDelay = `${((idx * 0.55 + rowIdx * 0.9) % 3.2).toFixed(2)}s`;
                          return (
                            <div
                              key={`${row.key}-${dupIdx}-${logo.id}`}
                              style={
                                isImp
                                  ? ({ '--shine-delay': shineDelay } as React.CSSProperties)
                                  : undefined
                              }
                              className={`hm-logo-card shrink-0 flex items-center justify-center rounded-[12px] sm:rounded-[14px] w-[108px] h-[52px] sm:w-[136px] sm:h-[62px] px-2.5 py-2 sm:px-3 sm:py-2.5 select-none ${
                                isImp
                                  ? 'hm-logo-important border opacity-100 scale-[1.02] hover:scale-[1.05]'
                                  : 'bg-[#FAFAFC] border border-[#0B0B0F]/[0.07] opacity-75 hover:opacity-100 hover:border-[#0B0B0F]/20'
                              }`}
                            >
                              <img
                                src={logo.src}
                                alt={logo.alt}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                draggable={false}
                                className={`relative z-[1] max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-200 ${
                                  isImp ? 'contrast-[1.04] saturate-[1.06]' : 'contrast-[0.96]'
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-1 inline-flex items-center gap-2 text-[12px] font-medium text-[#5A5B66]/80 pointer-events-auto">
              <span className="hueman-pulse-dot w-1.5 h-1.5 rounded-full bg-[#F5B800]" />
              <EditableField
                as="span"
                editMode={editMode}
                value={content.scrollCueLabel}
                onChange={(next) => updateContent((prev) => ({ ...prev, scrollCueLabel: next }))}
              />
            </div>
          </div>
        </section>

        {/* ============================================================
            SCROLL CHOREOGRAPHY: 3D CUBE + SENTENCE-CASE MARQUEE + EMERGING BEE
        ============================================================ */}
        <section
          ref={cubeTrackRef}
          id="cubeTrack"
          className="relative h-[185vh] sm:h-[210vh] bg-white"
          style={{ touchAction: 'pan-y' }}
        >
          <div
            className="sticky top-0 h-[100dvh] w-full flex flex-col items-center justify-center overflow-hidden bg-white"
            style={{ touchAction: 'pan-y' }}
          >
            {/* Sentence-Case Inter Marquee Behind Cube */}
            <div
              aria-hidden={!editMode}
              className={`absolute inset-0 flex items-center overflow-hidden z-[1] ${
                editMode ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div ref={marqueeTrackRef} className="flex whitespace-nowrap will-change-transform">
                <div className="text-[clamp(4.5rem,13vw,11.5rem)] font-bold tracking-[-0.03em] leading-[0.95] text-[#0B0B0F]/[0.055] select-none pr-[0.25em]">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.marqueeText}
                    onChange={(next) => updateContent((prev) => ({ ...prev, marqueeText: next }))}
                  />{' '}
                  &bull;&nbsp;
                </div>
                <div className="text-[clamp(4.5rem,13vw,11.5rem)] font-bold tracking-[-0.03em] leading-[0.95] text-[#0B0B0F]/[0.055] select-none pr-[0.25em]">
                  {content.marqueeText} &bull;&nbsp;
                </div>
              </div>
            </div>

            {/* 3D Spinning Yellow & Black Cube */}
            <div ref={prismStageRef} className="hueman-prism-stage">
              <div ref={prismBoxRef} className="hueman-prism-box">
                {content.cubeFaces.map((face, fIdx) => {
                  const isYellow = face.key === 'right' || face.key === 'left';
                  const faceClass =
                    face.key === 'front'
                      ? 'hueman-prism-face--front'
                      : face.key === 'right'
                      ? 'hueman-prism-face--right'
                      : face.key === 'back'
                      ? 'hueman-prism-face--back'
                      : 'hueman-prism-face--left';

                  return (
                    <div
                      key={face.key}
                      className={`hueman-prism-face ${faceClass} rounded-[24px] sm:rounded-[28px] border-2 shadow-[0_24px_60px_rgba(11,11,15,0.18)] flex flex-col items-center justify-center text-center p-5 sm:p-7 ${
                        isYellow
                          ? 'bg-[#FACC15] text-[#0B0B0F] border-[#0B0B0F]'
                          : 'bg-[#0B0B0F] text-white border-[#FACC15]'
                      }`}
                    >
                      {face.key === 'right' ? (
                        <div className="text-[clamp(1.6rem,3.6vw,2.35rem)] font-black tracking-[-0.04em] leading-[1.12] text-[#0B0B0F]">
                          <EditableField
                            as="span"
                            editMode={editMode}
                            value={face.valMain}
                            onChange={(next) =>
                              updateContent((prev) => ({
                                ...prev,
                                cubeFaces: prev.cubeFaces.map((cf, i) =>
                                  i === fIdx ? { ...cf, valMain: next } : cf
                                ),
                              }))
                            }
                          />
                          <br />
                          <EditableField
                            as="span"
                            editMode={editMode}
                            value={face.valAccent}
                            onChange={(next) =>
                              updateContent((prev) => ({
                                ...prev,
                                cubeFaces: prev.cubeFaces.map((cf, i) =>
                                  i === fIdx ? { ...cf, valAccent: next } : cf
                                ),
                              }))
                            }
                          />{' '}
                          <EditableField
                            as="span"
                            editMode={editMode}
                            value={face.valSuffix || ''}
                            onChange={(next) =>
                              updateContent((prev) => ({
                                ...prev,
                                cubeFaces: prev.cubeFaces.map((cf, i) =>
                                  i === fIdx ? { ...cf, valSuffix: next } : cf
                                ),
                              }))
                            }
                          />
                        </div>
                      ) : (
                        <>
                          <div className="text-[clamp(2.5rem,6vw,4.1rem)] font-black tracking-[-0.04em] leading-none">
                            <EditableField
                              as="span"
                              editMode={editMode}
                              darkSurface={!isYellow}
                              value={face.valMain}
                              onChange={(next) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  cubeFaces: prev.cubeFaces.map((cf, i) =>
                                    i === fIdx ? { ...cf, valMain: next } : cf
                                  ),
                                }))
                              }
                            />
                            <span className={isYellow ? 'text-[#0B0B0F]' : 'text-[#F5B800]'}>
                              <EditableField
                                as="span"
                                editMode={editMode}
                                darkSurface={!isYellow}
                                value={face.valAccent}
                                onChange={(next) =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    cubeFaces: prev.cubeFaces.map((cf, i) =>
                                      i === fIdx ? { ...cf, valAccent: next } : cf
                                    ),
                                  }))
                                }
                              />
                            </span>
                          </div>
                          <EditableField
                            as="div"
                            editMode={editMode}
                            darkSurface={!isYellow}
                            value={face.label}
                            onChange={(next) =>
                              updateContent((prev) => ({
                                ...prev,
                                cubeFaces: prev.cubeFaces.map((cf, i) =>
                                  i === fIdx ? { ...cf, label: next } : cf
                                ),
                              }))
                            }
                            className="mt-2.5 text-[13px] sm:text-[14px] font-semibold tracking-[-0.01em]"
                          />
                        </>
                      )}

                      <EditableField
                        as="div"
                        editMode={editMode}
                        darkSurface={!isYellow}
                        value={face.sub}
                        onChange={(next) =>
                          updateContent((prev) => ({
                            ...prev,
                            cubeFaces: prev.cubeFaces.map((cf, i) =>
                              i === fIdx ? { ...cf, sub: next } : cf
                            ),
                          }))
                        }
                        className={`mt-1.5 text-[11.5px] sm:text-[12px] max-w-[210px] leading-snug ${
                          isYellow ? 'text-[#0B0B0F]/78' : 'text-white/72'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Honeybee Emerging from Inside the Cube at the End of the Spin */}
            <div
              ref={cubeEmergeBeeRef}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%,-50%) scale(0.4)',
                opacity: 0,
                zIndex: 6,
                pointerEvents: 'none',
                willChange: 'transform,opacity',
              }}
            >
              <svg width="72" height="72" viewBox="-28 -28 56 56" fill="none" aria-hidden="true">
                <ellipse cx="-6" cy="-12" rx="10" ry="6" fill="rgba(255,255,255,0.92)" stroke="#0B0B0F" strokeWidth="1.8" transform="rotate(-24 -6 -12)" />
                <ellipse cx="6" cy="-13" rx="9" ry="5.5" fill="rgba(255,255,255,0.92)" stroke="#0B0B0F" strokeWidth="1.8" transform="rotate(20 6 -13)" />
                <ellipse cx="0" cy="0" rx="16" ry="10.5" fill="#FACC15" stroke="#0B0B0F" strokeWidth="2.2" />
                <path d="M -5 -10 L -5 10 M 3 -10 L 3 10" stroke="#0B0B0F" strokeWidth="2.8" />
                <circle cx="11" cy="-1.5" r="2.2" fill="#0B0B0F" />
                <path d="M -16 0 L -22 0" stroke="#0B0B0F" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </section>

        {/* ============================================================
            PIXEL GARDEN PARALLAX JOURNEY (Retro Detailed Garden on Black)
        ============================================================ */}
        <section
          ref={journeyTrackRef}
          className="pg-track"
          id="journeyTrack"
          aria-label="Career journey pixel garden"
        >
          <div className="pg-sticky">
            <canvas ref={pgCanvasRef} id="pixelGardenCanvas" aria-hidden="true" />
            <div className="pg-sky-vignette" aria-hidden="true" />

            {/* Minimal Pixel HUD */}
            <header className="pg-hud">
              <div className="pg-hud-left">
                <span className="pg-hud-badge">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    darkSurface
                    value={content.pgHudBadge}
                    onChange={(next) => updateContent((prev) => ({ ...prev, pgHudBadge: next }))}
                  />
                </span>
                <div className="pg-hud-title">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    darkSurface
                    value={content.pgHudTitle}
                    onChange={(next) => updateContent((prev) => ({ ...prev, pgHudTitle: next }))}
                  />
                  <span>
                    <EditableField
                      as="span"
                      editMode={editMode}
                      darkSurface
                      value={content.pgHudSubtitle}
                      onChange={(next) =>
                        updateContent((prev) => ({ ...prev, pgHudSubtitle: next }))
                      }
                    />
                  </span>
                </div>
              </div>

              <nav className="pg-hud-nav" aria-label="Jump to career stop">
                {content.journeyStops.map((item, idx) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      hudStepRefs.current[idx] = el;
                    }}
                    type="button"
                    data-no-hue-hover
                    onClick={() => scrollToStop(idx)}
                    aria-label={`Jump to ${item.company} (${item.period})`}
                    title={`${item.company} (${item.period})`}
                    className={`pg-hud-step ${idx === content.journeyStops.length - 1 ? 'is-final' : ''}`}
                  />
                ))}
                <span className="pg-hud-count">
                  {String(activeStopIdx + 1).padStart(2, '0')}/
                  {String(content.journeyStops.length).padStart(2, '0')}
                </span>
              </nav>
            </header>

            {/* Dynamic Non-Boxy Callout Floating Above the Active Flower */}
            <div ref={pgCalloutRef} className="pg-callout" aria-live="polite">
              <div className={`pg-callout-inner ${isCurrentStop ? 'is-current' : ''}`}>
                <div className="pg-callout-meta">
                  <span className="pg-year">
                    <EditableField
                      as="span"
                      editMode={editMode}
                      darkSurface
                      value={activeStop.period}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          journeyStops: prev.journeyStops.map((st, i) =>
                            i === activeStopIdx ? { ...st, period: next } : st
                          ),
                        }))
                      }
                    />
                  </span>
                  <span className="pg-flower-name">
                    <EditableField
                      as="span"
                      editMode={editMode}
                      darkSurface
                      value={activeStop.flowerLabel}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          journeyStops: prev.journeyStops.map((st, i) =>
                            i === activeStopIdx ? { ...st, flowerLabel: next } : st
                          ),
                        }))
                      }
                    />
                  </span>
                  {isCurrentStop && (
                    <span className="pg-current-badge">
                      <EditableField
                        as="span"
                        editMode={editMode}
                        value={content.pgCurrentBadgeLabel}
                        onChange={(next) =>
                          updateContent((prev) => ({ ...prev, pgCurrentBadgeLabel: next }))
                        }
                      />
                    </span>
                  )}
                </div>

                <EditableField
                  as="h3"
                  editMode={editMode}
                  darkSurface
                  value={activeStop.role}
                  onChange={(next) =>
                    updateContent((prev) => ({
                      ...prev,
                      journeyStops: prev.journeyStops.map((st, i) =>
                        i === activeStopIdx ? { ...st, role: next } : st
                      ),
                    }))
                  }
                  className="pg-role"
                />

                <EditableField
                  as="div"
                  editMode={editMode}
                  darkSurface
                  value={activeStop.company}
                  onChange={(next) =>
                    updateContent((prev) => ({
                      ...prev,
                      journeyStops: prev.journeyStops.map((st, i) =>
                        i === activeStopIdx ? { ...st, company: next } : st
                      ),
                    }))
                  }
                  className="pg-company"
                />

                <div className="pg-tabs" role="tablist">
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => setPgTabMode('impact')}
                    className={`pg-tab-btn ${pgTabMode === 'impact' ? 'active' : ''}`}
                  >
                    <EditableField
                      as="span"
                      editMode={editMode}
                      darkSurface
                      value={content.pgImpactTabLabel}
                      onChange={(next) =>
                        updateContent((prev) => ({ ...prev, pgImpactTabLabel: next }))
                      }
                    />
                  </button>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => setPgTabMode('skills')}
                    className={`pg-tab-btn ${pgTabMode === 'skills' ? 'active' : ''}`}
                  >
                    <EditableField
                      as="span"
                      editMode={editMode}
                      darkSurface
                      value={content.pgSkillsTabLabel}
                      onChange={(next) =>
                        updateContent((prev) => ({ ...prev, pgSkillsTabLabel: next }))
                      }
                    />
                  </button>
                </div>

                {pgTabMode === 'impact' ? (
                  <div>
                    <ul className="pg-list">
                      {activeStop.impact.map((line, bIdx) => (
                        <li key={`${activeStop.id}-b-${bIdx}`} className="group flex items-start gap-2">
                          <div className="flex-1">
                            <EditableField
                              as="span"
                              editMode={editMode}
                              darkSurface
                              multiline
                              value={line}
                              onChange={(next) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  journeyStops: prev.journeyStops.map((st, i) =>
                                    i === activeStopIdx
                                      ? {
                                          ...st,
                                          impact: st.impact.map((b, bi) =>
                                            bi === bIdx ? next : b
                                          ),
                                        }
                                      : st
                                  ),
                                }))
                              }
                            />
                          </div>
                          {editMode && activeStop.impact.length > 1 && (
                            <button
                              type="button"
                              data-no-hue-hover
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  journeyStops: prev.journeyStops.map((st, i) =>
                                    i === activeStopIdx
                                      ? {
                                          ...st,
                                          impact: st.impact.filter((_, bi) => bi !== bIdx),
                                        }
                                      : st
                                  ),
                                }))
                              }
                              className="text-[11px] text-[#FACC15] hover:text-white px-1.5 cursor-pointer"
                              title="Remove bullet"
                            >
                              ×
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    {editMode && (
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            journeyStops: prev.journeyStops.map((st, i) =>
                              i === activeStopIdx
                                ? { ...st, impact: [...st.impact, 'New milestone highlight'] }
                                : st
                            ),
                          }))
                        }
                        className="mt-2 font-pixel text-[9px] text-[#FACC15] border border-[#FACC15]/45 px-2 py-1 hover:bg-[#FACC15]/15 cursor-pointer"
                      >
                        + ADD BULLET
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="pg-skills">
                      {activeStop.skills.map((skill, sIdx) => (
                        <span key={`${activeStop.id}-s-${sIdx}`} className="pg-skill inline-flex items-center gap-1.5">
                          <EditableField
                            as="span"
                            editMode={editMode}
                            darkSurface
                            value={skill}
                            onChange={(next) =>
                              updateContent((prev) => ({
                                ...prev,
                                journeyStops: prev.journeyStops.map((st, i) =>
                                  i === activeStopIdx
                                    ? {
                                        ...st,
                                        skills: st.skills.map((sk, si) => (si === sIdx ? next : sk)),
                                      }
                                    : st
                                ),
                              }))
                            }
                          />
                          {editMode && activeStop.skills.length > 1 && (
                            <button
                              type="button"
                              data-no-hue-hover
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  journeyStops: prev.journeyStops.map((st, i) =>
                                    i === activeStopIdx
                                      ? {
                                          ...st,
                                          skills: st.skills.filter((_, si) => si !== sIdx),
                                        }
                                      : st
                                  ),
                                }))
                              }
                              className="text-[#FACC15] hover:text-white cursor-pointer leading-none"
                              title="Remove skill"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                      {editMode && (
                        <button
                          type="button"
                          data-no-hue-hover
                          onClick={() =>
                            updateContent((prev) => ({
                              ...prev,
                              journeyStops: prev.journeyStops.map((st, i) =>
                                i === activeStopIdx
                                  ? { ...st, skills: [...st.skills, 'New Skill'] }
                                  : st
                              ),
                            }))
                          }
                          className="pg-skill border-dashed text-[#FACC15] cursor-pointer"
                        >
                          + Skill
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <span className="pg-callout-stem" aria-hidden="true" />
              </div>
            </div>

            <div ref={pgBottomHintRef} className="pg-bottom-hint">
              <EditableField
                as="span"
                editMode={editMode}
                darkSurface
                value={content.pgBottomHint}
                onChange={(next) => updateContent((prev) => ({ ...prev, pgBottomHint: next }))}
              />
              <span className="pg-hint-arrow">&#9660;</span>
            </div>
          </div>
        </section>

        {/* ============================================================
            TOOLKIT SUMMARY BAND
        ============================================================ */}
        <div className="bg-white px-[clamp(18px,4vw,36px)] pt-[34px]">
          <div className="hm-toolkit-card max-w-[1080px] mx-auto" data-parallax="-0.04">
            <div>
              <EditableField
                as="h3"
                editMode={editMode}
                value={content.toolkitDesignTitle}
                onChange={(next) =>
                  updateContent((prev) => ({ ...prev, toolkitDesignTitle: next }))
                }
              />
              <div className="hm-skill-tags">
                {content.toolkitDesignTags.map((tool, tIdx) => (
                  <span key={`dt-${tIdx}`} className="hm-skill-tag inline-flex items-center gap-1">
                    <EditableField
                      as="span"
                      editMode={editMode}
                      value={tool}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          toolkitDesignTags: prev.toolkitDesignTags.map((tg, i) =>
                            i === tIdx ? next : tg
                          ),
                        }))
                      }
                    />
                    {editMode && content.toolkitDesignTags.length > 1 && (
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            toolkitDesignTags: prev.toolkitDesignTags.filter((_, i) => i !== tIdx),
                          }))
                        }
                        className="text-[#9A6B00] hover:text-black cursor-pointer leading-none"
                        title="Remove tag"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {editMode && (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() =>
                      updateContent((prev) => ({
                        ...prev,
                        toolkitDesignTags: [...prev.toolkitDesignTags, 'New Tool'],
                      }))
                    }
                    className="hm-skill-tag border-dashed border-[#F5B800] text-[#9A6B00] cursor-pointer"
                  >
                    + Add
                  </button>
                )}
              </div>
            </div>

            <div>
              <EditableField
                as="h3"
                editMode={editMode}
                value={content.toolkitStrategyTitle}
                onChange={(next) =>
                  updateContent((prev) => ({ ...prev, toolkitStrategyTitle: next }))
                }
              />
              <div className="hm-skill-tags">
                {content.toolkitStrategyTags.map((skill, sIdx) => (
                  <span key={`st-${sIdx}`} className="hm-skill-tag inline-flex items-center gap-1">
                    <EditableField
                      as="span"
                      editMode={editMode}
                      value={skill}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          toolkitStrategyTags: prev.toolkitStrategyTags.map((sk, i) =>
                            i === sIdx ? next : sk
                          ),
                        }))
                      }
                    />
                    {editMode && content.toolkitStrategyTags.length > 1 && (
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            toolkitStrategyTags: prev.toolkitStrategyTags.filter(
                              (_, i) => i !== sIdx
                            ),
                          }))
                        }
                        className="text-[#9A6B00] hover:text-black cursor-pointer leading-none"
                        title="Remove tag"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {editMode && (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() =>
                      updateContent((prev) => ({
                        ...prev,
                        toolkitStrategyTags: [...prev.toolkitStrategyTags, 'New Skill'],
                      }))
                    }
                    className="hm-skill-tag border-dashed border-[#F5B800] text-[#9A6B00] cursor-pointer"
                  >
                    + Add
                  </button>
                )}
              </div>
            </div>

            <div>
              <EditableField
                as="h3"
                editMode={editMode}
                value={content.toolkitOriginTitle}
                onChange={(next) =>
                  updateContent((prev) => ({ ...prev, toolkitOriginTitle: next }))
                }
              />
              <p className="text-[13px] text-[#5A5B66] leading-[1.6]">
                <strong className="text-[#0B0B0F]">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.toolkitOriginDegree}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, toolkitOriginDegree: next }))
                    }
                  />
                </strong>{' '}
                <EditableField
                  as="span"
                  editMode={editMode}
                  value={content.toolkitOriginYears}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, toolkitOriginYears: next }))
                  }
                />
                <br />
                <EditableField
                  as="span"
                  editMode={editMode}
                  value={content.toolkitOriginUniversity}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, toolkitOriginUniversity: next }))
                  }
                />
                <br />
                <EditableField
                  as="span"
                  editMode={editMode}
                  value={content.toolkitOriginLanguages}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, toolkitOriginLanguages: next }))
                  }
                />
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================
            EDITORIAL BELOW-GARDEN SECTIONS (Line-Art Visuals + Parallax Scroll)
        ============================================================ */}
        <div className="hm-editorial-wrap">
          {/* From Concrete to Concepts */}
          <section className="hm-origin-band" id="origin">
            <span className="hm-origin-bg-num" data-parallax="-0.11" aria-hidden="true">
              01
            </span>
            <div className="hm-split">
              <div className="hueman-reveal" data-parallax="0.03">
                <span className="hueman-eyebrow">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.originEyebrow}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, originEyebrow: next }))
                    }
                  />
                </span>
                <EditableField
                  as="h2"
                  editMode={editMode}
                  value={content.originHeading}
                  onChange={(next) => updateContent((prev) => ({ ...prev, originHeading: next }))}
                  className="hueman-h2"
                />
                <EditableField
                  as="p"
                  editMode={editMode}
                  multiline
                  value={content.originPara1}
                  onChange={(next) => updateContent((prev) => ({ ...prev, originPara1: next }))}
                  className="hueman-p"
                />
                <EditableField
                  as="p"
                  editMode={editMode}
                  multiline
                  value={content.originPara2}
                  onChange={(next) => updateContent((prev) => ({ ...prev, originPara2: next }))}
                  className="hueman-p mt-3.5"
                />
              </div>

              {/* Minimal Line-Art Visual: Engineering Blueprint Grid -> Bézier Pen & Mad Hue Star */}
              <div className="hm-lineart-box hueman-reveal" data-parallax="-0.08">
                <svg viewBox="0 0 360 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <g stroke="rgba(11,11,15,0.09)" strokeWidth="1">
                    <line x1="28" y1="70" x2="188" y2="70" />
                    <line x1="28" y1="110" x2="188" y2="110" />
                    <line x1="28" y1="150" x2="188" y2="150" />
                    <line x1="28" y1="190" x2="188" y2="190" />
                    <line x1="28" y1="230" x2="188" y2="230" />
                    <line x1="28" y1="70" x2="28" y2="230" />
                    <line x1="68" y1="70" x2="68" y2="230" />
                    <line x1="108" y1="70" x2="108" y2="230" />
                    <line x1="148" y1="70" x2="148" y2="230" />
                    <line x1="188" y1="70" x2="188" y2="230" />
                  </g>
                  <g stroke="#0B0B0F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M26 218 L178 218" />
                    <path d="M44 218 L74 162 L104 218 L134 162 L164 218" />
                    <path d="M74 162 L134 162" />
                    <path d="M44 218 L44 234 M164 218 L164 234" strokeDasharray="3 4" strokeOpacity="0.5" />
                    <path d="M68 122 A64 64 0 0 1 156 96" strokeDasharray="4 4" strokeOpacity="0.55" />
                  </g>
                  <path
                    d="M164 162 C 218 162, 198 78, 256 78 C 304 78, 304 168, 256 188 C 214 205, 212 252, 276 254"
                    stroke="#F5B800"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <g stroke="#0B0B0F" strokeWidth="1.2">
                    <line x1="214" y1="78" x2="298" y2="78" strokeDasharray="3 3" strokeOpacity="0.6" />
                    <circle cx="214" cy="78" r="3.5" fill="#FFFFFF" />
                    <circle cx="298" cy="78" r="3.5" fill="#FFFFFF" />
                    <rect x="252" y="74" width="8" height="8" fill="#FACC15" />
                  </g>
                  <path
                    d="M276 112 Q280 144 312 148 Q280 152 276 184 Q272 152 240 148 Q272 144 276 112 Z"
                    fill="#FEF08A"
                    stroke="#0B0B0F"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="276" cy="148" r="5" fill="#0B0B0F" />
                  <polygon points="312,212 328,221 328,239 312,248 296,239 296,221" stroke="#0B0B0F" strokeWidth="1.4" fill="none" />
                  <polygon points="312,219 321,224 321,236 312,241 303,236 303,224" stroke="#F5B800" strokeWidth="1.4" fill="rgba(250,204,21,0.18)" />
                  <line x1="28" y1="254" x2="178" y2="254" stroke="rgba(11,11,15,0.4)" strokeWidth="1.1" />
                  <line x1="28" y1="249" x2="28" y2="259" stroke="rgba(11,11,15,0.4)" strokeWidth="1.1" />
                  <line x1="178" y1="249" x2="178" y2="259" stroke="rgba(11,11,15,0.4)" strokeWidth="1.1" />
                  <circle cx="276" cy="254" r="6" fill="#0B0B0F" />
                  <circle cx="276" cy="254" r="2.5" fill="#FACC15" />
                </svg>
                <EditableField
                  as="span"
                  editMode={editMode}
                  value={content.originArtCaption}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, originArtCaption: next }))
                  }
                  className="hm-lineart-caption"
                />
              </div>
            </div>
          </section>

          {/* The Human Behind Mad Hue (Easter Eggs) */}
          <section className="hm-egg-band" id="easter-eggs">
            <div className="hm-egg-inner">
              <div className="hueman-reveal mb-7">
                <span className="hueman-eyebrow">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.eggsEyebrow}
                    onChange={(next) => updateContent((prev) => ({ ...prev, eggsEyebrow: next }))}
                  />
                </span>
                <h2 className="hueman-h2">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.eggsHeadingLead}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, eggsHeadingLead: next }))
                    }
                  />
                  <em>
                    <EditableField
                      as="span"
                      editMode={editMode}
                      value={content.eggsHeadingAccent}
                      onChange={(next) =>
                        updateContent((prev) => ({ ...prev, eggsHeadingAccent: next }))
                      }
                    />
                  </em>
                </h2>
              </div>

              <div className="hueman-grid-3">
                {content.eggCards.map((card, cIdx) => {
                  const themeClass =
                    card.theme === 'yellow' ? 'yellow' : card.theme === 'dark' ? 'dark' : '';
                  const parallax =
                    cIdx === 0 ? '0.035' : cIdx === 1 ? '-0.02' : '0.045';
                  return (
                    <article
                      key={card.id}
                      className={`hueman-card ${themeClass} hueman-reveal`}
                      data-parallax={parallax}
                    >
                      {cIdx === 0 && (
                        <svg className="hm-egg-card-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                          <polygon points="24,6 38,14 38,30 24,38 10,30 10,14" stroke="#0B0B0F" strokeWidth="1.8" fill="rgba(255,255,255,0.55)" />
                          <ellipse cx="24" cy="23" rx="8" ry="5.5" fill="#0B0B0F" />
                          <path d="M21 18 L21 28 M25 18 L25 28" stroke="#FACC15" strokeWidth="2" />
                          <ellipse cx="19" cy="15" rx="5" ry="3.2" stroke="#0B0B0F" strokeWidth="1.4" fill="#FFFFFF" transform="rotate(-24 19 15)" />
                          <ellipse cx="28" cy="14" rx="4.5" ry="2.8" stroke="#0B0B0F" strokeWidth="1.4" fill="#FFFFFF" transform="rotate(20 28 14)" />
                        </svg>
                      )}
                      {cIdx === 1 && (
                        <svg className="hm-egg-card-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                          <rect x="8" y="16" width="32" height="24" rx="3" stroke="#0B0B0F" strokeWidth="1.8" fill="#FFFDF5" />
                          <path d="M8 22 L40 22" stroke="#0B0B0F" strokeWidth="1.5" />
                          <path d="M9 16 L38 10 L40 16 Z" stroke="#0B0B0F" strokeWidth="1.6" fill="#FACC15" />
                          <line x1="16" y1="14" x2="18" y2="16" stroke="#0B0B0F" strokeWidth="1.8" />
                          <line x1="25" y1="12" x2="27" y2="16" stroke="#0B0B0F" strokeWidth="1.8" />
                          <polygon points="21,26 21,35 30,30.5" fill="#0B0B0F" />
                        </svg>
                      )}
                      {cIdx === 2 && (
                        <svg className="hm-egg-card-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                          <path d="M14 14 L34 14 L31 38 L17 38 Z" stroke="#FACC15" strokeWidth="1.8" fill="rgba(250,204,21,0.12)" />
                          <path d="M16 25 L32 25 L30.5 36 L17.5 36 Z" fill="#FACC15" />
                          <rect x="19" y="28" width="5" height="5" rx="0.8" fill="rgba(255,255,255,0.72)" transform="rotate(-12 19 28)" />
                          <rect x="24" y="26" width="4.5" height="4.5" rx="0.8" fill="rgba(255,255,255,0.62)" transform="rotate(14 24 26)" />
                          <path d="M31 12 A6 6 0 0 1 39 18" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      )}

                      <EditableField
                        as="h3"
                        editMode={editMode}
                        darkSurface={card.theme === 'dark'}
                        value={card.title}
                        onChange={(next) =>
                          updateContent((prev) => ({
                            ...prev,
                            eggCards: prev.eggCards.map((ec, i) =>
                              i === cIdx ? { ...ec, title: next } : ec
                            ),
                          }))
                        }
                      />
                      <EditableField
                        as="p"
                        editMode={editMode}
                        darkSurface={card.theme === 'dark'}
                        multiline
                        value={card.body}
                        onChange={(next) =>
                          updateContent((prev) => ({
                            ...prev,
                            eggCards: prev.eggCards.map((ec, i) =>
                              i === cIdx ? { ...ec, body: next } : ec
                            ),
                          }))
                        }
                      />
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* What I Lead (Big 3D Yellow & Black Icon Showcase Grid) */}
          <section className="cap3d-section" id="capabilities">
            <div className="cap3d-head hueman-reveal">
              <div>
                <span className="hueman-eyebrow">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.capEyebrow}
                    onChange={(next) => updateContent((prev) => ({ ...prev, capEyebrow: next }))}
                  />
                </span>
                <EditableField
                  as="h2"
                  editMode={editMode}
                  value={content.capHeading}
                  onChange={(next) => updateContent((prev) => ({ ...prev, capHeading: next }))}
                  className="hueman-h2 mb-0"
                  style={{ marginBottom: 0 }}
                />
              </div>
              <EditableField
                as="p"
                editMode={editMode}
                multiline
                value={content.capSub}
                onChange={(next) => updateContent((prev) => ({ ...prev, capSub: next }))}
                className="cap3d-sub"
              />
            </div>

            <div className="cap3d-grid">
              {content.capabilities.map((cap, idx) => {
                const parallax = idx % 2 === 0 ? '0.015' : '-0.015';
                return (
                  <article
                    key={cap.id}
                    className={`cap3d-card hueman-reveal ${cap.highlight ? 'is-highlight' : ''}`}
                    data-parallax={parallax}
                  >
                    <span className="cap3d-num">
                      <EditableField
                        as="span"
                        editMode={editMode}
                        value={cap.num}
                        onChange={(next) =>
                          updateContent((prev) => ({
                            ...prev,
                            capabilities: prev.capabilities.map((c, i) =>
                              i === idx ? { ...c, num: next } : c
                            ),
                          }))
                        }
                      />
                    </span>
                    <div className="cap3d-icon-wrap">
                      <img
                        className="cap3d-icon"
                        src={cap.iconSrc}
                        alt={cap.iconAlt}
                        loading="lazy"
                      />
                    </div>
                    <EditableField
                      as="h3"
                      editMode={editMode}
                      value={cap.title}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          capabilities: prev.capabilities.map((c, i) =>
                            i === idx ? { ...c, title: next } : c
                          ),
                        }))
                      }
                    />
                    <EditableField
                      as="p"
                      editMode={editMode}
                      multiline
                      value={cap.desc}
                      onChange={(next) =>
                        updateContent((prev) => ({
                          ...prev,
                          capabilities: prev.capabilities.map((c, i) =>
                            i === idx ? { ...c, desc: next } : c
                          ),
                        }))
                      }
                    />
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* ============================================================
            CONTACT US FOOTER — JUST SAY HI
        ============================================================ */}
        <footer className="relative py-[72px] px-6 pb-[88px] bg-[#FFFDF5] border-t border-[#0B0B0F]/10 text-center flex flex-col items-center gap-5">
          <span className="hueman-eyebrow mb-1">
            <EditableField
              as="span"
              editMode={editMode}
              value={content.footerEyebrow}
              onChange={(next) => updateContent((prev) => ({ ...prev, footerEyebrow: next }))}
            />
          </span>
          <EditableField
            as="h2"
            editMode={editMode}
            multiline
            value={content.footerHeading}
            onChange={(next) => updateContent((prev) => ({ ...prev, footerHeading: next }))}
            className="text-[clamp(1.5rem,3.4vw,2.5rem)] font-extrabold tracking-[-0.035em] leading-[1.15] max-w-[740px] text-[#0B0B0F]"
          />
          <EditableField
            as="p"
            editMode={editMode}
            multiline
            value={content.footerBody}
            onChange={(next) => updateContent((prev) => ({ ...prev, footerBody: next }))}
            className="text-[15px] text-[#5A5B66] max-w-[600px] leading-[1.65]"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 mt-1.5">
            <button
              type="button"
              onClick={() => {
                if (!editMode) setModalOpen(true);
              }}
              className="btn-hue-dark inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-[#111111] text-white border-[1.5px] border-[#111111] hover:-translate-y-0.5 cursor-pointer"
            >
              <EditableField
                as="span"
                editMode={editMode}
                value={content.footerEmailCta}
                onChange={(next) => updateContent((prev) => ({ ...prev, footerEmailCta: next }))}
              />
            </button>

            {editMode ? (
              <span className="inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-white text-[#111111] border-[1.5px] border-[#111111]">
                <EditableField
                  as="span"
                  editMode={editMode}
                  value={content.footerLinkedinCta}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, footerLinkedinCta: next }))
                  }
                />
              </span>
            ) : (
              <a
                href={content.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hue-outline inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-white text-[#111111] border-[1.5px] border-[#111111] hover:-translate-y-0.5"
              >
                {content.footerLinkedinCta}
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                if (!editMode) handleSeeWorkClick();
              }}
              className="btn-hue-outline inline-flex items-center justify-center gap-2 px-6 py-[13px] rounded-full text-[14px] font-semibold tracking-[-0.01em] bg-white text-[#111111] border-[1.5px] border-[#111111] hover:-translate-y-0.5 cursor-pointer"
            >
              <EditableField
                as="span"
                editMode={editMode}
                value={content.footerWorkCta}
                onChange={(next) => updateContent((prev) => ({ ...prev, footerWorkCta: next }))}
              />
            </button>
          </div>

          <div className="mt-4 text-[12px] text-[#5A5B66] flex flex-wrap justify-center gap-4">
            <EditableField
              as="span"
              editMode={editMode}
              value={content.footerMeta1}
              onChange={(next) => updateContent((prev) => ({ ...prev, footerMeta1: next }))}
            />
            <EditableField
              as="span"
              editMode={editMode}
              value={content.footerMeta2}
              onChange={(next) => updateContent((prev) => ({ ...prev, footerMeta2: next }))}
            />
            <EditableField
              as="span"
              editMode={editMode}
              value={content.footerMeta3}
              onChange={(next) => updateContent((prev) => ({ ...prev, footerMeta3: next }))}
            />
          </div>
        </footer>
      </main>

      {/* ============================================================
          SECRET EDIT MODE FLOATING BAR (ONLY SHOWN WHEN UNLOCKED)
      ============================================================ */}
      {editMode && (
        <div
          data-edit-toolbar="true"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[110] flex flex-wrap items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl bg-[#0B0B0F]/95 text-white border border-[#FACC15]/55 shadow-[0_14px_38px_rgba(11,11,15,0.42)] backdrop-blur-md max-w-[95vw]"
        >
          <span className="w-2 h-2 rounded-full bg-[#FACC15] shrink-0" />
          <span className="text-[11.5px] sm:text-[12px] font-semibold truncate max-w-[230px]">
            {savedNotice ||
              (!authUser
                ? 'Preview mode · Sign in to save live'
                : adminChecking
                ? 'Checking access…'
                : !isAdmin
                ? `Signed in as ${authUser.email}`
                : isDirty
                ? 'Unsaved changes · Hit Save Live'
                : 'Edit mode · Click any text')}
          </span>

          {!authUser ? (
            <button
              type="button"
              data-no-hue-hover
              onClick={() => onSignInGoogle?.().catch(() => flashNotice('Sign-in cancelled'))}
              className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#FACC15] hover:bg-[#FDE047] text-[#0B0B0F] transition-colors cursor-pointer shrink-0"
            >
              Sign in with Google
            </button>
          ) : !adminChecking && !isAdmin ? (
            <button
              type="button"
              data-no-hue-hover
              onClick={() => onSignOutGoogle?.().catch(() => {})}
              className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-white transition-colors cursor-pointer shrink-0"
            >
              Switch account
            </button>
          ) : !adminChecking ? (
            <>
              <button
                type="button"
                data-no-hue-hover
                disabled={savingLive || !isDirty}
                onClick={handleSaveLive}
                className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-45 disabled:cursor-not-allowed text-[#0B0B0F] transition-colors cursor-pointer shrink-0"
              >
                {savingLive ? 'Saving…' : 'Save Live'}
              </button>
              {isDirty && (
                <button
                  type="button"
                  data-no-hue-hover
                  disabled={savingLive}
                  onClick={handleDiscardEdits}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer shrink-0"
                >
                  Discard
                </button>
              )}
              {!confirmReset ? (
                <button
                  type="button"
                  data-no-hue-hover
                  disabled={savingLive}
                  onClick={() => setConfirmReset(true)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer shrink-0"
                >
                  Reset
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={handleResetEdits}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-500 hover:bg-red-600 text-white cursor-pointer shrink-0"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => setConfirmReset(false)}
                    className="text-[11px] font-bold px-2 py-1 rounded-full bg-white/12 text-white/80 cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                </>
              )}
              <button
                type="button"
                data-no-hue-hover
                onClick={() => onSignOutGoogle?.().catch(() => {})}
                className="text-[11px] font-medium px-2 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 cursor-pointer shrink-0"
              >
                Sign out
              </button>
            </>
          ) : null}

          <button
            type="button"
            data-no-hue-hover
            onClick={() => {
              setEditMode(false);
              setConfirmReset(false);
            }}
            className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
          >
            Done
          </button>
        </div>
      )}

      {!editMode && savedNotice && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full bg-[#0B0B0F] text-[#FACC15] text-[12px] font-bold shadow-lg pointer-events-none">
          {savedNotice}
        </div>
      )}

      {/* ============================================================
          SAY HELLO CONTACT MODAL
      ============================================================ */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="huemanModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-[100] bg-[#0B0B0F]/45 backdrop-blur-[6px] flex items-center justify-center p-4 sm:p-5"
        >
          <div className="relative w-full max-w-[440px] bg-white rounded-[22px] sm:rounded-[24px] p-5 sm:p-7 shadow-[0_28px_64px_rgba(11,11,15,0.22)]">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setModalOpen(false)}
              className="btn-hue-outline absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-8 h-8 rounded-full bg-white border-[1.5px] border-[#111111] text-[18px] leading-none flex items-center justify-center text-[#111111] cursor-pointer"
            >
              &times;
            </button>

            <h2
              id="huemanModalTitle"
              className="text-[22px] sm:text-[24px] font-extrabold tracking-[-0.03em] text-[#0B0B0F]"
            >
              <EditableField
                as="span"
                editMode={editMode}
                value={content.modalTitle}
                onChange={(next) => updateContent((prev) => ({ ...prev, modalTitle: next }))}
              />
            </h2>
            <EditableField
              as="p"
              editMode={editMode}
              multiline
              value={content.modalSubtitle}
              onChange={(next) => updateContent((prev) => ({ ...prev, modalSubtitle: next }))}
              className="mt-1.5 text-[13px] sm:text-[14px] text-[#5A5B66] leading-relaxed"
            />

            <div className="mt-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 px-3.5 py-3 rounded-[14px] bg-[#F6F6F4] border border-[#0B0B0F]/10 text-[12.5px] sm:text-[13.5px] font-semibold">
                <span className="min-w-0 truncate">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.contactEmail}
                    onChange={(next) => updateContent((prev) => ({ ...prev, contactEmail: next }))}
                  />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('email', content.contactEmail)}
                  className="btn-hue-dark shrink-0 bg-[#111111] text-white px-3 py-1 rounded-full text-[11.5px] sm:text-[12px] font-semibold border-[1.5px] border-[#111111] cursor-pointer"
                >
                  {copiedField === 'email' ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 px-3.5 py-3 rounded-[14px] bg-[#F6F6F4] border border-[#0B0B0F]/10 text-[12.5px] sm:text-[13.5px] font-semibold">
                <span className="min-w-0 truncate">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.contactPhone}
                    onChange={(next) => updateContent((prev) => ({ ...prev, contactPhone: next }))}
                  />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', content.contactPhone)}
                  className="btn-hue-dark shrink-0 bg-[#111111] text-white px-3 py-1 rounded-full text-[11.5px] sm:text-[12px] font-semibold border-[1.5px] border-[#111111] cursor-pointer"
                >
                  {copiedField === 'phone' ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <a
                href={content.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hue-outline flex items-center justify-between gap-2 px-3.5 py-3 rounded-[14px] bg-white border-[1.5px] border-[#111111] text-[12.5px] sm:text-[13.5px] font-semibold text-[#111111]"
              >
                <span className="min-w-0 truncate">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.linkedinLabel}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, linkedinLabel: next }))
                    }
                  />
                </span>
                <span className="shrink-0">&#8599;</span>
              </a>

              <button
                type="button"
                onClick={handleSeeWorkClick}
                className="btn-hue-outline flex items-center justify-between gap-2 px-3.5 py-3 rounded-[14px] bg-white border-[1.5px] border-[#111111] text-[12.5px] sm:text-[13.5px] font-semibold text-[#111111] text-left cursor-pointer"
              >
                <span className="min-w-0 truncate">
                  <EditableField
                    as="span"
                    editMode={editMode}
                    value={content.portfolioLabel}
                    onChange={(next) =>
                      updateContent((prev) => ({ ...prev, portfolioLabel: next }))
                    }
                  />
                </span>
                <span className="shrink-0">&#8594;</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
