import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Hand, RotateCcw } from 'lucide-react';
import { BrochurePage } from '../types/portfolio';

interface BrochureFlipSlideProps {
  brandName: string;
  title: string;
  pages: BrochurePage[];
  layout?: 'book' | 'spread';
  kindLabel?: string;
  aspect?: number;
  compact?: boolean;
}

interface SpreadEntry {
  left?: BrochurePage;
  right?: BrochurePage;
  leftIdx?: number;
  rightIdx?: number;
  isCover?: boolean;
  isBackCover?: boolean;
  isFullSpread?: boolean;
}

const PageFace: React.FC<{
  page: BrochurePage;
  pageNumber: number;
  totalPages: number;
  side: 'left' | 'right' | 'cover' | 'spread';
  brandName: string;
  compact?: boolean;
}> = ({ page, pageNumber, totalPages, side, brandName, compact = false }) => {
  const bg = page.bg ?? (side === 'cover' ? '#111111' : '#FFFFFF');
  const ink = page.ink ?? (side === 'cover' ? '#FAF9F6' : '#111111');
  const accent = page.accent ?? '#FFAE00';

  if (page.imageSrc) {
    return (
      <div
        style={{ backgroundColor: '#FFFFFF' }}
        className="relative w-full h-full overflow-hidden select-none flex items-center justify-center"
      >
        <img
          src={page.imageSrc}
          alt={`${brandName} — ${page.title}`}
          draggable={false}
          className="w-full h-full object-contain block pointer-events-none select-none bg-white"
          referrerPolicy="no-referrer"
        />
        <span
          className={`pointer-events-none absolute bottom-2 ${
            side === 'left' ? 'left-2.5' : 'right-2.5'
          } text-[9.5px] font-semibold tracking-wider px-2 py-0.5 rounded-full bg-black/55 text-white/95 backdrop-blur-xs tabular-nums`}
        >
          {side === 'spread'
            ? `${String(pageNumber).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`
            : String(pageNumber).padStart(2, '0')}
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: bg, color: ink }}
      className={`relative w-full h-full flex flex-col justify-between overflow-hidden select-none ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      {/* Subtle architectural paper grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Top folio header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-current/15">
        <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] opacity-65 truncate">
          {page.tag || brandName}
        </span>
        <span className="text-[9.5px] sm:text-[10px] font-semibold tabular-nums opacity-55">
          {String(pageNumber).padStart(2, '0')}
        </span>
      </div>

      {/* Main editorial content */}
      <div className="relative z-10 my-auto py-3">
        <div
          style={{ backgroundColor: accent }}
          className="w-7 h-1 rounded-full mb-3 opacity-90"
        />
        <h4
          className={`font-bold tracking-[-0.03em] leading-[1.08] ${
            side === 'cover'
              ? compact
                ? 'text-xl sm:text-2xl'
                : 'text-2xl sm:text-3xl'
              : compact
              ? 'text-base sm:text-lg'
              : 'text-lg sm:text-[21px]'
          }`}
        >
          {page.title}
        </h4>
        {page.subtitle && (
          <p className="mt-1.5 text-[11px] sm:text-xs font-medium opacity-70 leading-snug">
            {page.subtitle}
          </p>
        )}
        {page.body && (
          <p className="mt-2.5 text-[11px] sm:text-[12.5px] leading-relaxed opacity-80 line-clamp-5">
            {page.body}
          </p>
        )}

        {page.specs && page.specs.length > 0 && (
          <div className="mt-3.5 pt-2.5 border-t border-current/15 grid grid-cols-2 gap-x-3 gap-y-2">
            {page.specs.map((spec) => (
              <div key={spec.label} className="min-w-0">
                <div className="text-[9px] uppercase tracking-[0.1em] opacity-55 truncate">
                  {spec.label}
                </div>
                <div className="text-[11px] sm:text-xs font-semibold truncate">{spec.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom folio */}
      <div className="relative z-10 flex items-center justify-between pt-2 border-t border-current/10 text-[9.5px] opacity-55">
        <span className="truncate">{brandName}</span>
        <span className="tabular-nums">
          {side === 'cover'
            ? 'COVER'
            : `${String(pageNumber).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`}
        </span>
      </div>
    </div>
  );
};

/**
 * Interactive 3D Flippable HTML Brochure component.
 * - Uses ResizeObserver geometry fitting so the brochure frame ALWAYS matches its
 *   exact physical page proportions across desktop and phone viewports (never squished).
 * - Opens as Front Cover -> facing 2-page book spreads -> Back Cover on both desktop
 *   and phone; 'spread' brochures fit full double-spread images cleanly.
 * - Never intercepts wheel events so scrolling always scrubs the outer case study carousel.
 */
export const BrochureFlipSlide: React.FC<BrochureFlipSlideProps> = ({
  brandName,
  title,
  pages,
  layout = 'book',
  kindLabel,
  aspect,
  compact = false,
}) => {
  const safePages: BrochurePage[] = useMemo(
    () =>
      pages.length >= 1
        ? pages
        : [
            { title, subtitle: `${brandName} Specification Brochure`, tag: 'COVER' },
            { title: 'Overview', body: 'Interactive brochure spread ready for viewing.' },
          ],
    [brandName, pages, title]
  );

  // Measure the available stage rectangle to hug true brochure aspect ratio cleanly
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      setStageSize({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Build spreads:
  // - 'spread' layout -> 1 full double-spread image per step
  // - 'book' layout -> Cover -> facing 2-page pairs -> Back Cover (desktop & phone)
  const spreads: SpreadEntry[] = useMemo(() => {
    if (layout === 'spread') {
      return safePages.map((p, idx) => ({
        right: p,
        rightIdx: idx + 1,
        isFullSpread: true,
      }));
    }

    const list: SpreadEntry[] = [];
    list.push({ right: safePages[0], rightIdx: 1, isCover: true });
    for (let i = 1; i < safePages.length; i += 2) {
      const hasRight = Boolean(safePages[i + 1]);
      if (!hasRight && i === safePages.length - 1) {
        list.push({
          left: safePages[i],
          leftIdx: i + 1,
          isBackCover: true,
        });
      } else {
        list.push({
          left: safePages[i],
          leftIdx: i + 1,
          right: safePages[i + 1],
          rightIdx: hasRight ? i + 2 : undefined,
        });
      }
    }
    return list;
  }, [layout, safePages]);

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);
  const [hasFlippedOnce, setHasFlippedOnce] = useState(false);
  const [dragTiltDeg, setDragTiltDeg] = useState(0);

  const flipTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; lastX: number; moved: boolean }>({
    active: false,
    startX: 0,
    lastX: 0,
    moved: false,
  });

  // Reset cleanly when switching brochures or toggling phone/desktop mode
  useEffect(() => {
    setSpreadIdx((prev) => Math.min(prev, Math.max(0, spreads.length - 1)));
  }, [spreads.length]);

  useEffect(() => {
    setSpreadIdx(0);
    setFlipDir(null);
    setHasFlippedOnce(false);
    setDragTiltDeg(0);
  }, [title, pages]);

  // Preload adjacent spreads so page turns are instant
  useEffect(() => {
    const indicesToPreload = [spreadIdx - 1, spreadIdx + 1, spreadIdx + 2].filter(
      (i) => i >= 0 && i < spreads.length
    );
    indicesToPreload.forEach((idx) => {
      const s = spreads[idx];
      if (s?.left?.imageSrc) {
        const img = new Image();
        img.src = s.left.imageSrc;
      }
      if (s?.right?.imageSrc) {
        const img = new Image();
        img.src = s.right.imageSrc;
      }
    });
  }, [spreadIdx, spreads]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const flipTo = useCallback(
    (nextIdx: number, dir?: 'next' | 'prev') => {
      if (nextIdx < 0 || nextIdx >= spreads.length || nextIdx === spreadIdx) return;
      const resolvedDir = dir ?? (nextIdx > spreadIdx ? 'next' : 'prev');
      setFlipDir(resolvedDir);
      setSpreadIdx(nextIdx);
      setHasFlippedOnce(true);
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => setFlipDir(null), 430);
    },
    [spreadIdx, spreads.length]
  );

  const current = spreads[spreadIdx] || spreads[0];
  const canPrev = spreadIdx > 0;
  const canNext = spreadIdx < spreads.length - 1;
  const isSingleFace = Boolean(current.isCover || current.isBackCover);

  // Dynamically detect natural aspect from image-backed pages when explicit aspect is omitted
  const [measuredAspect, setMeasuredAspect] = useState<number | null>(null);
  useEffect(() => {
    setMeasuredAspect(null);
    if (aspect) return;
    const sampleSrc = safePages.find((p) => Boolean(p.imageSrc))?.imageSrc;
    if (!sampleSrc) return;
    const probe = new Image();
    probe.onload = () => {
      if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        setMeasuredAspect(probe.naturalWidth / probe.naturalHeight);
      }
    };
    probe.src = sampleSrc;
  }, [aspect, safePages]);

  // Exact fitted dimensions preserving brochure aspect ratio inside stageSize
  const fittedBookStyle = useMemo<React.CSSProperties>(() => {
    const resolvedSingleAspect = aspect ?? measuredAspect ?? (current.isFullSpread ? 1.5 : 0.71);
    const targetAspect = current.isFullSpread
      ? resolvedSingleAspect
      : isSingleFace
      ? resolvedSingleAspect
      : Math.min(2.1, resolvedSingleAspect * 2);
    if (stageSize.w < 40 || stageSize.h < 40) {
      return {
        aspectRatio: String(targetAspect),
        maxWidth: '100%',
        maxHeight: '100%',
        width: current.isFullSpread ? '100%' : 'auto',
        height: current.isFullSpread ? 'auto' : '100%',
      };
    }

    const padX = compact ? 6 : 16;
    const padY = compact ? 6 : 10;
    const maxW = Math.max(100, stageSize.w - padX);
    const maxH = Math.max(100, stageSize.h - padY);

    let width = maxW;
    let height = width / targetAspect;
    if (height > maxH) {
      height = maxH;
      width = height * targetAspect;
    }

    return {
      width: `${Math.round(width)}px`,
      height: `${Math.round(height)}px`,
    };
  }, [aspect, compact, current.isFullSpread, isSingleFace, measuredAspect, stageSize.h, stageSize.w]);

  // Horizontal pointer drag-to-flip directly on the brochure stage
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    dragRef.current = { active: true, startX: e.clientX, lastX: e.clientX, moved: false };
    setDragTiltDeg(0);
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.lastX = e.clientX;
    if (Math.abs(dx) > 8) {
      dragRef.current.moved = true;
      const clamped = Math.max(-14, Math.min(14, dx * 0.08));
      setDragTiltDeg(clamped);
    }
  };

  const onStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.startX;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    setDragTiltDeg(0);

    if (wasMoved && Math.abs(dx) > 34) {
      if (dx < 0 && canNext) flipTo(spreadIdx + 1, 'next');
      else if (dx > 0 && canPrev) flipTo(spreadIdx - 1, 'prev');
    }
  };

  const pageReadout = useMemo(() => {
    if (current.isFullSpread) {
      return `Spread ${String(current.rightIdx || 1).padStart(2, '0')} / ${String(
        safePages.length
      ).padStart(2, '0')}`;
    }
    if (current.isCover) {
      return `Cover · 01 / ${String(safePages.length).padStart(2, '0')}`;
    }
    if (current.isBackCover) {
      return `Back Cover · ${String(current.leftIdx || safePages.length).padStart(2, '0')} / ${String(
        safePages.length
      ).padStart(2, '0')}`;
    }
    const l = String(current.leftIdx || 1).padStart(2, '0');
    const r = current.rightIdx ? `–${String(current.rightIdx).padStart(2, '0')}` : '';
    return `Pages ${l}${r} / ${String(safePages.length).padStart(2, '0')}`;
  }, [current, safePages.length]);

  return (
    <div
      data-interactive-slide="true"
      onPointerDown={(e) => e.stopPropagation()}
      className={`w-full h-full rounded-[14px] sm:rounded-[16px] bg-[#EFECE5] border border-[#E2DFD7] flex flex-col justify-between select-none overflow-hidden ${
        compact ? 'px-2.5 pt-2 pb-2' : 'px-3.5 sm:px-6 pt-3 pb-3'
      }`}
    >
      {/* Top Interactive Brochure Header & Intuitive Flip Cue */}
      <div className={`shrink-0 flex items-center justify-between gap-2 ${compact ? 'pb-1.5' : 'pb-2'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`rounded-full bg-[#111111] text-[#FFAE00] flex items-center justify-center shrink-0 ${
              compact ? 'w-5 h-5' : 'w-6 h-6'
            }`}
          >
            <BookOpen className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          </span>
          <div className="min-w-0">
            <div className="text-[11.5px] sm:text-[13px] font-semibold text-[#111111] truncate leading-tight">
              {title}
            </div>
            <div className="text-[10px] text-[#5C5C58] truncate leading-tight hidden sm:block">
              {kindLabel || 'Interactive Flippable Brochure'} · {safePages.length}{' '}
              {layout === 'spread' ? 'spreads' : 'pages'}
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full font-medium border transition-colors ${
              compact ? 'px-2 py-0.5 text-[9.5px]' : 'px-2.5 py-1 text-[10.5px]'
            } ${
              hasFlippedOnce
                ? 'bg-white/75 text-[#5C5C58] border-[#DFDCD4]'
                : 'bg-[#111111] text-white border-[#111111] shadow-xs'
            }`}
          >
            <Hand className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FFAE00] shrink-0" />
            <span className="hidden md:inline">Click or drag page to flip</span>
            <span className="md:hidden">Tap / drag</span>
          </span>
        </div>
      </div>

      {/* Interactive 3D Brochure Book Stage (pixel-fitted via ResizeObserver) */}
      <div
        ref={stageRef}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        className="relative w-full flex-1 min-h-0 flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y"
        style={{ perspective: '1700px' }}
      >
        <div
          key={spreadIdx}
          className="relative flex items-stretch justify-center transition-all duration-300 ease-out"
          style={{
            ...fittedBookStyle,
            transformStyle: 'preserve-3d',
            transform: dragTiltDeg !== 0 ? `rotateY(${dragTiltDeg}deg)` : undefined,
            animation:
              flipDir === 'next'
                ? 'brochureFlipInNext 0.42s cubic-bezier(0.22, 1, 0.36, 1)'
                : flipDir === 'prev'
                ? 'brochureFlipInPrev 0.42s cubic-bezier(0.22, 1, 0.36, 1)'
                : undefined,
          }}
        >
          {/* FULL LANDSCAPE DOUBLE-SPREAD MODE (e.g. KEC Civil Brochure) */}
          {current.isFullSpread && current.right ? (
            <div className="group relative w-full h-full rounded-[8px] sm:rounded-[10px] overflow-hidden border border-[#DCD9D0] bg-white shadow-[0_18px_40px_-14px_rgba(17,17,17,0.22)]">
              <PageFace
                page={current.right}
                pageNumber={current.rightIdx || 1}
                totalPages={safePages.length}
                side="spread"
                brandName={brandName}
                compact={compact}
              />

              {/* Subtle center book-fold spine crease */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 sm:w-10 bg-gradient-to-r from-transparent via-black/[0.09] to-transparent"
              />

              {/* Interactive Left-Half Hit Zone (Flip Back) */}
              {canPrev && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    flipTo(spreadIdx - 1, 'prev');
                  }}
                  aria-label="Flip to previous spread"
                  className="group/left absolute inset-y-0 left-0 w-1/2 cursor-pointer focus:outline-none text-left"
                >
                  <span className="pointer-events-none hidden sm:inline-block absolute top-1/2 left-3 -translate-y-1/2 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10.5px] font-medium opacity-0 group-hover/left:opacity-100 transition-opacity backdrop-blur-xs">
                    ← Flip back
                  </span>
                </button>
              )}

              {/* Interactive Right-Half Hit Zone (Flip Forward) */}
              {canNext && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    flipTo(spreadIdx + 1, 'next');
                  }}
                  aria-label="Flip to next spread"
                  className="group/right absolute inset-y-0 right-0 w-1/2 cursor-pointer focus:outline-none text-right"
                >
                  <span className="pointer-events-none hidden sm:inline-block absolute top-1/2 right-3 -translate-y-1/2 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10.5px] font-medium opacity-0 group-hover/right:opacity-100 transition-opacity backdrop-blur-xs">
                    Flip page →
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 right-0 w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-tl from-[#111111]/25 via-[#FAF9F6]/90 to-transparent rounded-tl-[16px] shadow-[-3px_-3px_10px_rgba(0,0,0,0.12)] transition-all duration-200 group-hover/right:w-14 group-hover/right:h-14 ${
                      !hasFlippedOnce ? 'brochure-corner-nudge' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          ) : (
            /* BOOK MODE (Desktop & Phone): Front Cover -> 2-Page Facing Spreads -> Back Cover */
            <>
              {canNext && !current.isBackCover && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 bottom-1.5 -right-1.5 w-2 rounded-r-[8px] bg-gradient-to-r from-[#DCD9D0] via-[#F7F5F0] to-[#CFCBC0] border border-[#CBC7BC] border-l-0 shadow-xs"
                />
              )}
              {canPrev && !current.isCover && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 bottom-1.5 -left-1.5 w-2 rounded-l-[8px] bg-gradient-to-l from-[#DCD9D0] via-[#F7F5F0] to-[#CFCBC0] border border-[#CBC7BC] border-r-0 shadow-xs"
                />
              )}

              {/* Left Page */}
              {!current.isCover && current.left && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    flipTo(spreadIdx - 1, 'prev');
                  }}
                  disabled={!canPrev}
                  aria-label="Flip to previous spread"
                  className={`group relative flex-1 h-full text-left overflow-hidden border border-[#DCD9D0] bg-white shadow-[0_20px_44px_-16px_rgba(17,17,17,0.22)] cursor-pointer disabled:cursor-default focus:outline-none ${
                    current.isBackCover ? 'rounded-[10px]' : 'rounded-l-[10px] border-r-0'
                  }`}
                >
                  <PageFace
                    page={current.left}
                    pageNumber={current.leftIdx || 1}
                    totalPages={safePages.length}
                    side={current.isBackCover ? 'cover' : 'left'}
                    brandName={brandName}
                    compact={compact}
                  />
                  {!current.isBackCover && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/[0.13] via-black/[0.04] to-transparent"
                    />
                  )}
                  {canPrev && (
                    <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs">
                      ← Flip back
                    </span>
                  )}
                </button>
              )}

              {/* Right Page (or Cover) */}
              {current.right && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    flipTo(spreadIdx + 1, 'next');
                  }}
                  disabled={!canNext}
                  aria-label={canNext ? 'Flip to next spread' : 'Last page'}
                  className={`group relative flex-1 h-full text-left overflow-hidden border border-[#DCD9D0] bg-white shadow-[0_20px_44px_-16px_rgba(17,17,17,0.24)] cursor-pointer disabled:cursor-default focus:outline-none ${
                    current.isCover ? 'rounded-[10px]' : 'rounded-r-[10px] border-l-0'
                  }`}
                >
                  <PageFace
                    page={current.right}
                    pageNumber={current.rightIdx || 1}
                    totalPages={safePages.length}
                    side={current.isCover ? 'cover' : 'right'}
                    brandName={brandName}
                    compact={compact}
                  />

                  {!current.isCover && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/[0.13] via-black/[0.04] to-transparent"
                    />
                  )}

                  {current.isCover && !hasFlippedOnce && canNext && (
                    <span className="pointer-events-none absolute bottom-3.5 sm:bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#111111]/88 text-white text-[10.5px] sm:text-[11px] font-semibold tracking-tight shadow-lg backdrop-blur-xs flex items-center gap-1.5">
                      <span>{compact ? 'Tap cover to open' : 'Click cover to open'}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#FFAE00]" />
                    </span>
                  )}

                  {canNext && (!current.isCover || hasFlippedOnce) && (
                    <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs">
                      Flip page →
                    </span>
                  )}

                  {canNext && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-0 right-0 w-10 h-10 bg-gradient-to-tl from-[#111111]/28 via-[#FAF9F6]/90 to-transparent rounded-tl-[16px] shadow-[-2px_-2px_8px_rgba(0,0,0,0.12)] transition-all duration-200 group-hover:w-13 group-hover:h-13 ${
                        !hasFlippedOnce ? 'brochure-corner-nudge' : ''
                      }`}
                    />
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tactile Bottom Spread Controls & Scrubber Bar */}
      <div className={`shrink-0 flex items-center justify-between gap-2 text-xs text-[#5C5C58] ${compact ? 'pt-1.5' : 'pt-2.5'}`}>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-no-hue-hover
            onClick={() => flipTo(spreadIdx - 1, 'prev')}
            disabled={!canPrev}
            aria-label="Previous spread"
            className={`inline-flex items-center gap-1 rounded-full border border-[#DCD9D0] bg-white hover:bg-[#111111] hover:text-white text-[#111111] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors ${
              compact ? 'px-2 py-1' : 'px-2.5 py-1'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-medium">Prev</span>
          </button>

          {spreadIdx > 0 && (
            <button
              type="button"
              data-no-hue-hover
              onClick={() => flipTo(0, 'prev')}
              title="Back to cover"
              aria-label="Back to cover"
              className="w-7 h-7 rounded-full border border-[#DCD9D0] bg-white hover:bg-[#111111] hover:text-white text-[#111111] flex items-center justify-center cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Center Page Readout + Fast Scrubber for Multi-Page PDFs */}
        <div className="flex-1 min-w-0 max-w-[320px] flex items-center gap-2 justify-center">
          <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#111111] tabular-nums whitespace-nowrap">
            {pageReadout}
          </span>
          {spreads.length > 3 && (
            <input
              type="range"
              min={0}
              max={spreads.length - 1}
              value={spreadIdx}
              aria-label="Jump to brochure spread"
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                const next = Number(e.target.value);
                flipTo(next);
              }}
              className="w-16 sm:w-32 h-1.5 accent-[#111111] cursor-pointer touch-none"
            />
          )}
        </div>

        <button
          type="button"
          data-no-hue-hover
          onClick={() => flipTo(spreadIdx + 1, 'next')}
          disabled={!canNext}
          aria-label="Next spread"
          className={`inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#111111] hover:bg-[#FFAE00] hover:border-[#FFAE00] hover:text-[#111111] text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors font-medium shrink-0 ${
            compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1'
          }`}
        >
          <span>{current.isCover ? 'Open' : 'Flip'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
