import React, { useEffect, useRef, useState } from 'react';
import { MediaSlide } from '../types/portfolio';
import { extractImageEdgeSwatch, SwatchResult } from '../utils/imageSwatch';

const SLIDE_PALETTES = [
  {
    bg: 'linear-gradient(135deg, #f6f4fb 0%, #ebe6f7 100%)',
    accent: '#4A0E78',
    sub: '#FACC15',
    ink: '#111111',
  },
  {
    bg: 'linear-gradient(135deg, #16161b 0%, #24222c 100%)',
    accent: '#FACC15',
    sub: '#9f6ce0',
    ink: '#ffffff',
  },
  {
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    accent: '#111111',
    sub: '#4A0E78',
    ink: '#111111',
  },
  {
    bg: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
    accent: '#4A0E78',
    sub: '#111111',
    ink: '#111111',
  },
];

interface SlideVisualProps {
  brandName: string;
  category: string;
  slide: MediaSlide;
  index: number;
  compact?: boolean;
  fitMode?: 'cover' | 'contain' | 'fill-width';
  hideFallbackText?: boolean;
  swatches?: string[];
  adaptBackground?: boolean;
}

export const SlideVisual: React.FC<SlideVisualProps> = ({
  brandName,
  category,
  slide,
  index,
  compact = false,
  fitMode,
  hideFallbackText = false,
  swatches,
  adaptBackground = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const [adaptedSwatch, setAdaptedSwatch] = useState<SwatchResult | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setAdaptedSwatch(null);
    const imgEl = imgRef.current;
    if (adaptBackground && imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      const sw = extractImageEdgeSwatch(imgEl, slide.src);
      if (sw) setAdaptedSwatch(sw);
    }
  }, [slide.src, adaptBackground]);

  if (slide.src && !imgFailed) {
    const resolvedFit = fitMode ?? (compact ? 'cover' : 'contain');
    const fallbackBg = compact ? '#f5f5f7' : swatches?.[0] || '#F3F2EE';
    const resolvedBg = adaptBackground ? adaptedSwatch?.bg || fallbackBg : compact ? '#f5f5f7' : '#F3F2EE';

    const fitClass =
      resolvedFit === 'cover'
        ? compact
          ? 'object-cover object-center group-hover:scale-[1.04]'
          : 'object-cover object-center'
        : 'object-contain object-center';

    return (
      <div
        style={{ backgroundColor: resolvedBg }}
        className="w-full h-full flex items-center justify-center overflow-hidden transition-colors duration-500 ease-out"
      >
        <img
          ref={imgRef}
          src={slide.src}
          alt={`${brandName} — ${slide.caption}`}
          loading="eager"
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            if (adaptBackground) {
              const sw = extractImageEdgeSwatch(e.currentTarget, slide.src);
              if (sw) setAdaptedSwatch(sw);
            }
          }}
          onError={() => setImgFailed(true)}
          className={`w-full h-full block select-none ${
            compact ? 'transition-transform duration-700 ease-out ' : ''
          }${fitClass}`}
        />
      </div>
    );
  }

  const basePal = SLIDE_PALETTES[index % SLIDE_PALETTES.length];
  const pal =
    hideFallbackText && swatches && swatches.length >= 3
      ? {
          bg: `linear-gradient(135deg, ${swatches[0]} 0%, ${swatches[2]} 100%)`,
          accent: swatches[1] || basePal.accent,
          sub: swatches[3] || swatches[2] || basePal.sub,
          ink: '#ffffff',
        }
      : basePal;
  const variant = index % 4;

  return (
    <div
      style={{ background: pal.bg, color: pal.ink }}
      className={`w-full h-full relative flex flex-col justify-between overflow-hidden select-none transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
        compact ? 'px-5 py-4' : 'px-9 pt-7 pb-14'
      }`}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {variant === 0 && (
          <>
            <circle cx="78%" cy="32%" r={compact ? 38 : 68} fill={pal.sub} opacity="0.32" />
            <rect
              x="8%"
              y="22%"
              width={compact ? 54 : 96}
              height={compact ? 54 : 96}
              rx="18"
              fill={pal.accent}
              opacity="0.16"
            />
          </>
        )}
        {variant === 1 && (
          <>
            <rect
              x="64%"
              y="14%"
              width={compact ? 68 : 130}
              height={compact ? 84 : 150}
              rx="16"
              fill={pal.accent}
              opacity="0.18"
            />
            <circle cx="20%" cy="74%" r={compact ? 26 : 48} fill={pal.sub} opacity="0.28" />
          </>
        )}
        {variant === 2 && (
          <>
            <path
              d="M0 78% Q 38% 54%, 72% 72% T 100% 52% L 100% 100% L 0 100% Z"
              fill={pal.accent}
              opacity="0.12"
            />
            <circle cx="76%" cy="26%" r={compact ? 22 : 42} fill={pal.sub} opacity="0.45" />
          </>
        )}
        {variant === 3 && (
          <rect
            x="10%"
            y="16%"
            width="80%"
            height="68%"
            rx="14"
            fill="none"
            stroke={pal.accent}
            strokeWidth="1.5"
            strokeDasharray="6 6"
            opacity="0.35"
          />
        )}
      </svg>

      {!hideFallbackText && (
        <>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span
              className={`font-semibold tracking-wide opacity-70 truncate ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {brandName} · {category}
            </span>
            <span
              className={`font-semibold opacity-55 tabular-nums shrink-0 ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>

          <div className="relative z-10 my-auto">
            <div
              className={`font-bold tracking-tight leading-snug ${
                compact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {slide.caption}
            </div>
            {!compact && (
              <div className="text-xs opacity-65 mt-2">
                Visual frame {index + 1} — {brandName}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

interface HoverCarouselTileProps {
  brandName: string;
  category: string;
  slides: MediaSlide[];
  className?: string;
  cleanOverlayMode?: boolean;
  swatches?: string[];
  fitMode?: 'cover' | 'contain';
  adaptBackground?: boolean;
}

export const HoverCarouselTile: React.FC<HoverCarouselTileProps> = ({
  brandName,
  category,
  slides,
  className = '',
  cleanOverlayMode = false,
  swatches,
  fitMode,
  adaptBackground = false,
}) => {
  const safeSlides: MediaSlide[] =
    slides.length > 0 ? slides : [{ id: 'fallback', caption: category }];
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovering, setHovering] = useState(false);
  const firstTimer = useRef<number | null>(null);
  const loopTimer = useRef<number | null>(null);

  const stopCycle = () => {
    setHovering(false);
    if (firstTimer.current) {
      window.clearTimeout(firstTimer.current);
      firstTimer.current = null;
    }
    if (loopTimer.current) {
      window.clearInterval(loopTimer.current);
      loopTimer.current = null;
    }
    setActiveIdx(0);
  };

  const startCycle = () => {
    setHovering(true);
    if (safeSlides.length <= 1) return;
    if (firstTimer.current || loopTimer.current) return;
    firstTimer.current = window.setTimeout(() => {
      firstTimer.current = null;
      setActiveIdx((prev) => (prev + 1) % safeSlides.length);
      loopTimer.current = window.setInterval(() => {
        setActiveIdx((prev) => (prev + 1) % safeSlides.length);
      }, 1250);
    }, 380);
  };

  useEffect(() => {
    return () => {
      if (firstTimer.current) window.clearTimeout(firstTimer.current);
      if (loopTimer.current) window.clearInterval(loopTimer.current);
    };
  }, []);

  return (
    <div
      onMouseEnter={startCycle}
      onMouseLeave={stopCycle}
      onFocus={startCycle}
      onBlur={stopCycle}
      className={`relative overflow-hidden bg-[#f5f5f7] ${className}`}
    >
      {safeSlides.map((slide, i) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-500 ease-out pointer-events-none ${
            i === activeIdx ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <SlideVisual
            brandName={brandName}
            category={category}
            slide={slide}
            index={i}
            compact
            fitMode={fitMode}
            adaptBackground={adaptBackground}
            hideFallbackText={cleanOverlayMode}
            swatches={swatches}
          />
        </div>
      ))}

      {/* Subtle corner open cue */}
      {!cleanOverlayMode && (
        <span
          aria-hidden="true"
          className={`absolute top-3 right-3.5 z-20 w-7 h-7 rounded-full bg-white/90 grid place-items-center text-sm text-[#111111] transition-all duration-200 pointer-events-none ${
            hovering ? 'opacity-100 translate-x-0.5 -translate-y-0.5' : 'opacity-0'
          }`}
        >
          ↗
        </span>
      )}

      {/* Multi-slide indicator dots */}
      {!cleanOverlayMode && safeSlides.length > 1 && (
        <div
          className={`absolute bottom-2.5 right-3 z-20 flex gap-1.5 px-2 py-1 rounded-full bg-[#111111]/50 backdrop-blur-sm transition-opacity duration-200 pointer-events-none ${
            hovering ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {safeSlides.map((s, i) => (
            <span
              key={s.id}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
                i === activeIdx ? 'bg-[#FACC15] scale-125' : 'bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
