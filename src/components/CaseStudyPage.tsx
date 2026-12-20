import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileText,
  Film,
  Home,
  ImagePlus,
  Link2,
  Loader2,
  Maximize2,
  Menu,
  Music,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BRANDS } from '../data/portfolioData';
import { BrandItem, ComparisonSlideData, ImageGroupItem, MediaSlide, ProjectItem, VideoGroupItem } from '../types/portfolio';
import { SlideVisual } from './SlideVisual';
import { BrochureFlipSlide } from './BrochureFlipSlide';
import { ExpandedVideoData, FullscreenVideoModal } from './FullscreenVideoModal';
import { extractImageEdgeSwatch, SwatchResult } from '../utils/imageSwatch';
import { createDiscreteWheelController, normalizeWheelDelta } from '../utils/discreteWheel';
import {
  BrandTextEdits,
  getBlobMimeType,
  inferMediaKindFromUrl,
  ProjectTextEdits,
  saveMediaFileBlob,
} from '../utils/portfolioEdits';

interface CaseStudyPageProps {
  brandId: string;
  brands?: BrandItem[];
  projects: ProjectItem[];
  rawProjectMedia?: Record<string, MediaSlide[]>;
  onBackToWork: () => void;
  onGoHome?: () => void;
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
  onSelectBrand: (brandId: string) => void;
  onShowcaseScrolled?: () => void;
  onUpdateProjectMedia?: (projectId: string, nextMedia: MediaSlide[]) => void;
  onUpdateBrandHeader?: (brandId: string, headerImage: string) => void;
  onUpdateBrandText?: (brandId: string, patch: Partial<BrandTextEdits>) => void;
  onUpdateProjectText?: (projectId: string, patch: Partial<ProjectTextEdits>) => void;
  onResetBrandEdits?: (brandId: string) => void | Promise<void>;
  onSaveBrandEditsLive?: (
    brandId: string,
    projectIds: string[]
  ) => Promise<{ skippedLocalMedia: boolean }>;
  authUser?: User | null;
  isAdmin?: boolean;
  adminChecking?: boolean;
  onSignInGoogle?: () => Promise<void>;
  onSignOutGoogle?: () => Promise<void>;
}

interface FlatSlide {
  projectId: string;
  categoryLabel: string;
  slide: MediaSlide;
  indexInProject: number;
  globalIndex: number;
}

/** Interactive Before / After Comparison Slider matching the HTML template */
const ComparisonSlideView: React.FC<{
  brandName: string;
  data: ComparisonSlideData;
}> = ({ brandName, data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(50);
  const draggingRef = useRef(false);

  const updatePct = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPct((x / Math.max(rect.width, 1)) * 100);
  };

  return (
    <div
      ref={containerRef}
      data-interactive-slide="true"
      onPointerDown={(e) => {
        e.stopPropagation();
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updatePct(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        updatePct(e.clientX);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative w-full h-full rounded-[16px] overflow-hidden cursor-ew-resize select-none touch-none border border-[#E5E3DD] bg-white"
    >
      {/* AFTER LAYER (Full background) */}
      <div className="absolute inset-0 w-full h-full flex items-center justify-center p-5 sm:p-8 bg-[#FAF9F6]">
        {data.afterSrc ? (
          <img
            src={data.afterSrc}
            alt={`${brandName} — ${data.afterLabel}`}
            className="w-full h-full object-contain pointer-events-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full max-w-[440px] rounded-[12px] bg-white border border-[#E5E3DD] overflow-hidden shadow-sm">
            <div className="bg-[#111111] px-5 py-3.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.18em] text-[#FAF9F6] uppercase">
                {brandName}
              </span>
              <span className="text-xs font-semibold text-[#FFAE00]">AFTER</span>
            </div>
            <div className="p-5 sm:p-6 space-y-3">
              <h4 className="text-lg sm:text-xl font-bold tracking-tight text-[#111111]">
                {data.afterTitle}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#5C5C58] leading-relaxed">
                {data.afterSub}
              </p>
              {data.afterBullets && (
                <div className="pt-3 border-t border-[#E5E3DD] space-y-1.5">
                  {data.afterBullets.map((b) => (
                    <div key={b} className="flex items-center gap-2 text-xs font-medium text-[#111111]">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: data.accent || '#FFAE00' }}
                      />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        <span className="absolute bottom-4 right-4 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full pointer-events-none">
          {data.afterLabel}
        </span>
      </div>

      {/* BEFORE LAYER (Clipped by slider %) */}
      <div
        className="absolute inset-0 w-full h-full flex items-center justify-center p-5 sm:p-8 bg-[#F2F0EB]"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        {data.beforeSrc ? (
          <img
            src={data.beforeSrc}
            alt={`${brandName} — ${data.beforeLabel}`}
            className="w-full h-full object-contain pointer-events-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full max-w-[440px] rounded-[16px] bg-[#ECEBE6] border border-dashed border-[#B8B6AE] p-5 sm:p-6 space-y-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#777777]">
              Legacy Experience
            </span>
            <h4 className="text-lg sm:text-xl font-semibold italic text-[#555555]">
              {data.beforeTitle}
            </h4>
            <p className="text-xs sm:text-[13px] text-[#666666] leading-relaxed">
              {data.beforeSub}
            </p>
            {data.beforeBullets && (
              <div className="pt-3 border-t border-[#D2D0C8] space-y-1.5">
                {data.beforeBullets.map((b) => (
                  <div key={b} className="text-xs text-[#666666]">
                    • {b}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <span className="absolute bottom-4 left-4 bg-white text-[#111111] border border-[#E5E3DD] text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full pointer-events-none">
          {data.beforeLabel}
        </span>
      </div>

      {/* Draggable Vertical Divider & Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-[#111111] pointer-events-none"
        style={{ left: `${pct}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-[#111111] shadow-md flex items-center justify-center text-[#111111]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3m8-6l3 3-3 3" />
          </svg>
        </div>
      </div>
    </div>
  );
};

function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/** Video Slide Renderer: streams active slide only, retries autoplay once frames arrive, adapts backdrop to poster swatch */
const VideoSlideView: React.FC<{
  brandName: string;
  accentColor?: string;
  slide: MediaSlide;
  isActive: boolean;
  onExpandVideo?: (data: ExpandedVideoData) => void;
}> = ({ brandName, accentColor = '#FFAE00', slide, isActive, onExpandVideo }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const tapPosRef = useRef<{ x: number; y: number } | null>(null);

  const [playing, setPlaying] = useState(isActive);
  const [muted, setMuted] = useState(true);
  const [buffering, setBuffering] = useState(isActive);
  const [loadError, setLoadError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [posterSwatch, setPosterSwatch] = useState<SwatchResult | null>(null);

  // Extract subtle edge swatch from video poster so bright/dark widescreen films sit cleanly without clashing bars
  useEffect(() => {
    setPosterSwatch(null);
    const posterSrc = slide.poster || slide.src;
    if (!posterSrc) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const sw = extractImageEdgeSwatch(img, posterSrc);
      if (sw) setPosterSwatch(sw);
    };
    img.src = posterSrc;
    return () => {
      cancelled = true;
    };
  }, [slide.poster, slide.src]);

  const attemptPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || !isActiveRef.current) return;
    const res = v.play();
    if (res && typeof res.then === 'function') {
      res
        .then(() => {
          setPlaying(true);
          setBuffering(false);
          setLoadError(false);
        })
        .catch(() => {
          // Enforce muted autoplay policy fallback
          v.muted = true;
          setMuted(true);
          v.play()
            .then(() => {
              setPlaying(true);
              setBuffering(false);
              setLoadError(false);
            })
            .catch(() => setPlaying(false));
        });
    }
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    if (isActive) {
      setLoadError(false);
      if (v.readyState < 2) {
        setBuffering(true);
        if (v.networkState === HTMLMediaElement.NETWORK_EMPTY || v.readyState === 0) {
          v.load();
        }
      }
      attemptPlay();
    } else {
      if (!v.paused) v.pause();
      setPlaying(false);
      setBuffering(false);
    }
  }, [isActive, slide.videoSrc, muted, attemptPlay]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (v) {
      if (v.paused) {
        v.play()
          .then(() => {
            setPlaying(true);
            setBuffering(false);
          })
          .catch(() => attemptPlay());
      } else {
        v.pause();
        setPlaying(false);
      }
    } else {
      setPlaying((p) => !p);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (v) v.muted = !muted;
    setMuted((m) => !m);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    const nextTime = Number(e.target.value);
    if (v && Number.isFinite(nextTime)) {
      v.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const retryLoad = () => {
    const v = videoRef.current;
    if (!v) return;
    setLoadError(false);
    setBuffering(true);
    v.load();
    attemptPlay();
  };

  const stageBg = posterSwatch?.bg || '#0E0E11';
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      style={{ backgroundColor: stageBg }}
      className="relative w-full h-full rounded-[16px] overflow-hidden text-white flex items-center justify-center border border-[#111111]/10 transition-colors duration-500 ease-out"
    >
      {slide.videoSrc ? (
        <video
          ref={videoRef}
          src={slide.videoSrc}
          poster={slide.poster || slide.src}
          autoPlay={isActive}
          playsInline
          loop
          muted={muted}
          preload={isActive ? 'auto' : 'none'}
          onLoadStart={() => {
            if (isActiveRef.current) setBuffering(true);
          }}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onLoadedData={() => {
            setBuffering(false);
            if (isActiveRef.current) attemptPlay();
          }}
          onCanPlay={() => {
            setBuffering(false);
            if (isActiveRef.current && videoRef.current?.paused) {
              attemptPlay();
            }
          }}
          onWaiting={() => {
            if (isActiveRef.current) setBuffering(true);
          }}
          onPlaying={() => {
            setBuffering(false);
            setPlaying(true);
            setLoadError(false);
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onError={() => {
            setBuffering(false);
            setPlaying(false);
            setLoadError(true);
          }}
          onPointerDown={(e) => {
            tapPosRef.current = { x: e.clientX, y: e.clientY };
          }}
          onClick={(e) => {
            if (
              tapPosRef.current &&
              Math.hypot(e.clientX - tapPosRef.current.x, e.clientY - tapPosRef.current.y) > 8
            ) {
              return;
            }
            togglePlay();
          }}
          style={{ backgroundColor: stageBg }}
          className="w-full h-full object-contain cursor-pointer transition-colors duration-500 ease-out"
        />
      ) : (
        <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 overflow-hidden bg-gradient-to-br from-[#141418] via-[#1c1b22] to-[#0d0d11]">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 w-64 h-64 rounded-full blur-3xl opacity-30 transition-transform duration-1000"
            style={{
              backgroundColor: accentColor,
              transform: playing ? 'scale(1.12)' : 'scale(0.92)',
            }}
          />
          <div className="relative z-10 flex items-center justify-between text-[11px] font-medium text-white/65">
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-[#FFAE00]" />
              <span>Motion Reel</span>
            </span>
          </div>

          <div className="relative z-10 my-auto text-center px-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#FFAE00] font-semibold mb-2">
              {brandName}
            </p>
            <h4 className="text-xl sm:text-3xl font-bold tracking-tight text-white max-w-md mx-auto">
              {slide.caption}
            </h4>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="h-[3px] flex-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FFAE00]"
                style={{
                  width: playing ? '68%' : '35%',
                  transition: 'width 1.6s ease-in-out',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Subtle Loading Spinner */}
      {slide.videoSrc && isActive && buffering && !loadError && (
        <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10.5px] font-medium text-white">
          <Loader2 className="w-3 h-3 animate-spin text-[#FFAE00]" />
          <span>Loading video…</span>
        </div>
      )}

      {/* Error Recovery Overlay */}
      {slide.videoSrc && loadError && (
        <div className="absolute inset-0 z-20 bg-black/80 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-xs font-medium text-white/85 max-w-xs">
            This video took too long to stream or was interrupted.
          </p>
          <button
            type="button"
            data-no-hue-hover
            onClick={retryLoad}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFAE00] text-[#111111] text-xs font-semibold cursor-pointer hover:brightness-105"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Playback</span>
          </button>
        </div>
      )}

      {/* Bottom Readability Scrim + Scrubbing Timeline + Clean Controls */}
      {slide.videoSrc ? (
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/45 to-transparent pt-8 pb-3 px-3.5 sm:px-4 flex flex-col gap-2">
          {/* Interactive Progress & Scrub Bar (keeps drag scrubbing separate from card swipe) */}
          <div
            data-interactive-slide="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="relative flex items-center gap-2.5 group/seek"
          >
            <div className="relative flex-1 h-4 flex items-center">
              <div className="w-full h-[3px] group-hover/seek:h-[5px] transition-all rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full bg-[#FFAE00] rounded-full transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Seek video timeline"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-[10.5px] font-medium text-white/85 tabular-nums shrink-0">
              {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 border border-white/12 text-[11px] font-medium text-white/95 max-w-[70%]">
              <Film className="w-3 h-3 text-[#FFAE00] shrink-0" />
              <span className="truncate">{slide.caption}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-no-hue-hover
                onClick={togglePlay}
                aria-label={playing ? 'Pause video' : 'Play video'}
                className="w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
              <button
                type="button"
                data-no-hue-hover
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                className="w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              {onExpandVideo && slide.videoSrc && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpandVideo({
                      videoSrc: slide.videoSrc!,
                      poster: slide.poster || slide.src,
                      caption: slide.caption,
                      brandName,
                      initialTime: videoRef.current?.currentTime || 0,
                    });
                  }}
                  aria-label="Enlarge video player"
                  className="w-8 h-8 rounded-full bg-black/75 hover:bg-[#FFAE00] hover:text-[#111111] text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-1.5">
          <button
            type="button"
            data-no-hue-hover
            onClick={togglePlay}
            aria-label={playing ? 'Pause video' : 'Play video'}
            className="w-8 h-8 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center backdrop-blur-sm border border-white/15 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
        </div>
      )}
    </div>
  );
};

/** Multi-Video Side-by-Side Vertical Reel Group (2 to 3 portrait reels autoplaying smoothly together) */
const VideoGroupSlideView: React.FC<{
  brandName: string;
  slide: MediaSlide;
  isActive: boolean;
  isMobile?: boolean;
  onExpandVideo?: (data: ExpandedVideoData) => void;
}> = ({ brandName, slide, isActive, isMobile = false, onExpandVideo }) => {
  const videos = (slide.videos || []).slice(0, 3);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const tapPosRef = useRef<{ x: number; y: number } | null>(null);
  const [playingMap, setPlayingMap] = useState<Record<number, boolean>>({});
  const [mutedMap, setMutedMap] = useState<Record<number, boolean>>({});

  // Auto-play all grouped vertical reels when active (streams only active group), pause when away
  useEffect(() => {
    if (isActive) {
      videoRefs.current.forEach((v, idx) => {
        if (!v) return;
        v.muted = mutedMap[idx] ?? true;
        if (v.networkState === HTMLMediaElement.NETWORK_EMPTY || v.readyState === 0) {
          v.load();
        }
        v.play()
          .then(() => setPlayingMap((prev) => ({ ...prev, [idx]: true })))
          .catch(() => {
            v.muted = true;
            setMutedMap((prev) => ({ ...prev, [idx]: true }));
            v.play()
              .then(() => setPlayingMap((prev) => ({ ...prev, [idx]: true })))
              .catch(() => {});
          });
      });
    } else {
      videoRefs.current.forEach((v) => {
        if (v && !v.paused) v.pause();
      });
      setPlayingMap({});
    }
  }, [isActive]);

  const togglePlayAt = (idx: number) => {
    const v = videoRefs.current[idx];
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setPlayingMap((prev) => ({ ...prev, [idx]: true })))
        .catch(() => {});
    } else {
      v.pause();
      setPlayingMap((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const toggleMuteAt = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRefs.current[idx];
    const nextMuted = !(mutedMap[idx] ?? true);
    const updated: Record<number, boolean> = { ...mutedMap, [idx]: nextMuted };
    if (!nextMuted) {
      videoRefs.current.forEach((other, oIdx) => {
        if (oIdx !== idx) {
          if (other) other.muted = true;
          updated[oIdx] = true;
        }
      });
    }
    if (v) v.muted = nextMuted;
    setMutedMap(updated);
  };

  return (
    <div
      className={`w-full h-full rounded-[14px] sm:rounded-[16px] bg-[#EFECE5] border border-[#E2DFD7] flex flex-col justify-between select-none overflow-hidden ${
        isMobile ? 'px-2.5 pt-2 pb-2.5' : 'px-5 lg:px-7 pt-3.5 pb-4'
      }`}
    >
      {/* Subtle Top Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-full bg-[#111111] text-[#FFAE00] flex items-center justify-center shrink-0">
            <Film className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#111111] truncate">
            {slide.caption}
          </span>
        </div>
        <span className="shrink-0 text-[10px] sm:text-[11px] font-medium text-[#5C5C58] tabular-nums">
          {videos.length} Reels · Tap for sound
        </span>
      </div>

      {/* 2–3 Side-by-Side Portrait Video Stage */}
      <div
        className={`flex-1 min-h-0 w-full flex items-center justify-center ${
          isMobile ? 'gap-2' : 'gap-4 lg:gap-6'
        }`}
      >
        {videos.map((vid, idx) => {
          const isPlaying = Boolean(playingMap[idx]);
          const isMuted = mutedMap[idx] ?? true;

          return (
            <div
              key={`${vid.videoSrc}-${idx}`}
              className="h-full max-h-[540px] min-w-0 flex-1 max-w-[300px] flex flex-col items-center justify-center"
            >
              <div
                onPointerDown={(e) => {
                  tapPosRef.current = { x: e.clientX, y: e.clientY };
                }}
                onClick={(e) => {
                  if (
                    tapPosRef.current &&
                    Math.hypot(e.clientX - tapPosRef.current.x, e.clientY - tapPosRef.current.y) > 8
                  ) {
                    return;
                  }
                  togglePlayAt(idx);
                }}
                style={{ aspectRatio: String(vid.aspectRatio || 9 / 16) }}
                className={`group relative ${
                  isMobile
                    ? 'w-full max-h-full'
                    : (vid.aspectRatio || 9 / 16) >= 0.9
                    ? 'w-full max-h-full'
                    : 'h-full max-h-full max-w-full'
                } rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#0E0E11] border border-[#111111]/12 shadow-[0_14px_30px_-14px_rgba(17,17,17,0.28)] cursor-pointer`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={vid.videoSrc}
                  poster={vid.poster}
                  autoPlay={isActive}
                  playsInline
                  loop
                  muted={isMuted}
                  preload={isActive ? 'auto' : 'none'}
                  onCanPlay={(e) => {
                    if (isActiveRef.current && e.currentTarget.paused) {
                      e.currentTarget.muted = true;
                      e.currentTarget
                        .play()
                        .then(() => setPlayingMap((prev) => ({ ...prev, [idx]: true })))
                        .catch(() => {});
                    }
                  }}
                  onPlay={() => setPlayingMap((prev) => ({ ...prev, [idx]: true }))}
                  onPause={() => setPlayingMap((prev) => ({ ...prev, [idx]: false }))}
                  className="w-full h-full object-contain bg-[#0E0E11]"
                />

                {/* Gradient bottom readability wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                />

                {/* Center Play/Pause pill on hover or paused */}
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayAt(idx);
                  }}
                  aria-label={isPlaying ? `Pause ${vid.caption}` : `Play ${vid.caption}`}
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/75 hover:bg-[#FFAE00] text-white hover:text-[#111111] flex items-center justify-center border border-white/20 transition-all duration-200 cursor-pointer ${
                    isPlaying
                      ? 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto scale-95'
                      : 'opacity-100 pointer-events-auto scale-100'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  ) : (
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-0.5" />
                  )}
                </button>

                {/* Caption + Mute + Enlarge Controls */}
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 z-10">
                  <span className="text-[9.5px] sm:text-[10.5px] font-medium text-white/95 truncate drop-shadow-xs">
                    {vid.caption}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      data-no-hue-hover
                      onClick={(e) => toggleMuteAt(idx, e)}
                      aria-label={isMuted ? `Unmute ${vid.caption}` : `Mute ${vid.caption}`}
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                    </button>
                    {onExpandVideo && vid.videoSrc && (
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={(e) => {
                          e.stopPropagation();
                          onExpandVideo({
                            videoSrc: vid.videoSrc,
                            poster: vid.poster,
                            caption: vid.caption,
                            brandName,
                            initialTime: videoRefs.current[idx]?.currentTime || 0,
                          });
                        }}
                        aria-label={`Enlarge ${vid.caption}`}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/75 hover:bg-[#FFAE00] hover:text-[#111111] text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Multi-Image Grid Slide (up to 6 in a 3×2 grid on desktop; 3 stacked vertically on phone) */
const ImageGroupSlideView: React.FC<{
  slide: MediaSlide;
  isMobile?: boolean;
}> = ({ slide, isMobile = false }) => {
  const images = (slide.images || []).slice(0, isMobile ? 3 : 6);
  const count = images.length;

  return (
    <div
      className={`w-full h-full rounded-[14px] sm:rounded-[16px] bg-[#EFECE5] border border-[#E2DFD7] flex flex-col justify-between select-none overflow-hidden ${
        isMobile ? 'px-2.5 pt-2 pb-2.5' : 'px-5 lg:px-6 pt-3.5 pb-4'
      }`}
    >
      {/* Subtle Top Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-full bg-[#111111] text-[#FFAE00] flex items-center justify-center shrink-0">
            <ImagePlus className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#111111] truncate">
            {slide.caption}
          </span>
        </div>
        <span className="shrink-0 text-[10px] sm:text-[11px] font-medium text-[#5C5C58] tabular-nums">
          {count} {count === 1 ? 'Creative' : 'Creatives'}
        </span>
      </div>

      {/* Desktop: 3×2 grid (6 per slide) | Phone: vertical stack (3 per slide) */}
      {isMobile ? (
        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center gap-2.5">
          {images.map((img, idx) => (
            <figure
              key={`${img.src}-${idx}`}
              className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden"
            >
              <img
                src={img.src}
                alt={img.caption}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-[10px] bg-white border border-[#111111]/8 shadow-[0_8px_18px_-10px_rgba(17,17,17,0.22)]"
              />
            </figure>
          ))}
        </div>
      ) : (
        <div
          className={`flex-1 min-h-0 w-full grid gap-3 lg:gap-4 items-center justify-items-center ${
            count <= 2
              ? 'grid-cols-2 grid-rows-1'
              : count <= 3
              ? 'grid-cols-3 grid-rows-1'
              : 'grid-cols-3 grid-rows-2'
          }`}
        >
          {images.map((img, idx) => (
            <figure
              key={`${img.src}-${idx}`}
              className="group relative w-full h-full min-h-0 flex items-center justify-center overflow-hidden p-1"
            >
              <img
                src={img.src}
                alt={img.caption}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-[12px] bg-white border border-[#111111]/8 shadow-[0_12px_24px_-14px_rgba(17,17,17,0.26)] transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </figure>
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Phone-only single-image slide viewer:
 * - Default mode: fills the rounded card (object-cover) and glides continuously across the overflow axis.
 * - Single tap: toggles between fill+pan mode and standard fitted view (SlideVisual).
 * - Safe against swipes, pinch-to-zoom, and double-tap zoom (cancels single-tap toggle on second tap).
 */
const MobilePanImageSlide: React.FC<{
  brandName: string;
  category: string;
  slide: MediaSlide;
  index: number;
  swatches?: string[];
  isActive: boolean;
  isZoomed: boolean;
}> = ({ brandName, category, slide, index, swatches, isActive, isZoomed }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fitted, setFitted] = useState(false);
  const [panAxis, setPanAxis] = useState<'x' | 'y' | 'none'>('none');
  const naturalRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const pointerDownRef = useRef<{ x: number; y: number; active: boolean; pointers: number }>({
    x: 0,
    y: 0,
    active: false,
    pointers: 0,
  });
  const activePointersRef = useRef<Set<number>>(new Set());
  const singleTapTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ at: number; x: number; y: number }>({ at: 0, x: 0, y: 0 });

  const computePanAxis = useCallback(() => {
    const el = containerRef.current;
    const { w: natW, h: natH } = naturalRef.current;
    if (!el || natW <= 0 || natH <= 0) return;
    const boxW = el.clientWidth;
    const boxH = el.clientHeight;
    if (boxW <= 0 || boxH <= 0) return;
    const imgRatio = natW / natH;
    const boxRatio = boxW / boxH;
    const rel = imgRatio / boxRatio;
    if (rel > 1.05) {
      setPanAxis('x');
    } else if (rel < 0.95) {
      setPanAxis('y');
    } else {
      setPanAxis('none');
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(computePanAxis);
    ro.observe(el);
    return () => ro.disconnect();
  }, [computePanAxis]);

  // Reset back to fill & pan when leaving this slide
  useEffect(() => {
    if (!isActive) {
      setFitted(false);
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.add(e.pointerId);
    if (activePointersRef.current.size > 1) {
      pointerDownRef.current.active = false;
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      return;
    }
    pointerDownRef.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
      pointers: activePointersRef.current.size,
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    const down = pointerDownRef.current;
    pointerDownRef.current.active = false;
    if (!down.active || activePointersRef.current.size > 0 || isZoomed) return;
    const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (dist > 8) return;

    const now = Date.now();
    const last = lastTapRef.current;
    if (now - last.at < 310 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 36) {
      // Double-tap -> let deck wrapper zoom in; cancel pending single-tap fit toggle
      lastTapRef.current = { at: 0, x: 0, y: 0 };
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      return;
    }

    lastTapRef.current = { at: now, x: e.clientX, y: e.clientY };
    if (singleTapTimerRef.current) window.clearTimeout(singleTapTimerRef.current);
    singleTapTimerRef.current = window.setTimeout(() => {
      singleTapTimerRef.current = null;
      setFitted((prev) => !prev);
    }, 260);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    pointerDownRef.current.active = false;
  };

  const panClass =
    panAxis === 'x' ? 'mobile-pan-x' : panAxis === 'y' ? 'mobile-pan-y' : 'object-center';
  const pauseClass = !isActive || isZoomed ? 'mobile-pan-paused' : '';

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className="relative w-full h-full rounded-[16px] overflow-hidden border border-[#E5E3DD]/60 bg-white select-none"
    >
      {fitted ? (
        <SlideVisual
          brandName={brandName}
          category={category}
          slide={slide}
          index={index}
          fitMode={slide.fit ?? 'contain'}
          adaptBackground
          swatches={swatches}
        />
      ) : (
        <img
          src={slide.src}
          alt={`${brandName} — ${slide.caption}`}
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            naturalRef.current = {
              w: e.currentTarget.naturalWidth,
              h: e.currentTarget.naturalHeight,
            };
            computePanAxis();
          }}
          className={`w-full h-full object-cover block pointer-events-none select-none ${panClass} ${pauseClass}`}
        />
      )}

      <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-black/55 text-white/95 backdrop-blur-xs text-[10px] font-medium tracking-tight">
        {fitted ? 'Tap to fill' : 'Tap to fit'}
      </span>
    </div>
  );
};

/** Inline click-to-edit text field active only while 4-tap Edit Mode is unlocked */
const CaseEditableText: React.FC<{
  value: string;
  onChange: (next: string) => void;
  editMode: boolean;
  multiline?: boolean;
  surface?: 'light' | 'amber' | 'dark';
  as?: 'span' | 'p' | 'h1' | 'div';
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
}> = ({
  value,
  onChange,
  editMode,
  multiline = false,
  surface = 'light',
  as = 'span',
  className = '',
  style,
  placeholder = 'Click to edit...',
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!editMode) setEditing(false);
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
      color: surface === 'dark' ? '#FFFFFF' : '#111111',
      background:
        surface === 'dark'
          ? 'rgba(17,17,17,0.94)'
          : surface === 'amber'
          ? 'rgba(255,255,255,0.94)'
          : '#FFFDF2',
      border: '1.5px solid #111111',
      borderRadius: '8px',
      padding: multiline ? '6px 9px' : '2px 8px',
      outline: 'none',
      width: multiline ? '100%' : `${Math.max(12, Math.min(46, draft.length + 3))}ch`,
      maxWidth: '100%',
      minWidth: multiline ? '200px' : '80px',
      ...style,
    };

    if (multiline) {
      return (
        <textarea
          autoFocus
          data-interactive-slide="true"
          rows={Math.min(10, Math.max(2, Math.ceil((draft.length || 40) / 48)))}
          value={draft}
          placeholder={placeholder}
          onPointerDown={(e) => e.stopPropagation()}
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
        data-interactive-slide="true"
        value={draft}
        placeholder={placeholder}
        onPointerDown={(e) => e.stopPropagation()}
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
  const editOutline = editMode
    ? surface === 'amber'
      ? 'cursor-text rounded-[6px] outline-1 outline-dashed outline-[#111111]/45 hover:bg-white/35 px-1 -mx-1 transition-colors'
      : surface === 'dark'
      ? 'cursor-text rounded-[6px] outline-1 outline-dashed outline-[#FFAE00]/75 hover:bg-white/10 px-1 -mx-1 transition-colors'
      : 'cursor-text rounded-[6px] outline-1 outline-dashed outline-[#FFAE00]/90 hover:bg-[#FFF9E6] px-1 -mx-1 transition-colors'
    : '';

  return (
    <Tag
      className={`${className} ${editOutline}`.trim()}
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
      {value || (editMode ? placeholder : '')}
    </Tag>
  );
};

/** Audio Slide Renderer for MP3/WAV/OGG/M4A/etc. uploads */
const AudioSlideView: React.FC<{
  brandName: string;
  slide: MediaSlide;
}> = ({ brandName, slide }) => {
  const audioUrl = slide.audioSrc || slide.src || '';
  return (
    <div
      data-interactive-slide="true"
      onPointerDown={(e) => e.stopPropagation()}
      className="w-full h-full rounded-[16px] bg-gradient-to-br from-[#141418] via-[#1E1D24] to-[#0E0E12] text-white border border-[#111111]/15 p-6 sm:p-10 flex flex-col items-center justify-center gap-6 select-none"
    >
      <div className="w-20 h-20 rounded-full bg-[#FFAE00]/15 border border-[#FFAE00]/45 flex items-center justify-center text-[#FFAE00] shadow-[0_12px_32px_rgba(255,174,0,0.2)]">
        <Music className="w-9 h-9" />
      </div>
      <div className="text-center space-y-1.5 max-w-md">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFAE00]">
          {brandName} · Audio
        </p>
        <h4 className="text-lg sm:text-2xl font-bold tracking-tight text-white">
          {slide.caption || slide.fileName || 'Audio Track'}
        </h4>
        {slide.fileName && (
          <p className="text-xs text-white/55 truncate">{slide.fileName}</p>
        )}
      </div>
      {audioUrl && (
        <audio
          src={audioUrl}
          controls
          className="w-full max-w-md"
        />
      )}
    </div>
  );
};

/** Document / PDF / Arbitrary File Slide Renderer */
const DocumentSlideView: React.FC<{
  brandName: string;
  slide: MediaSlide;
}> = ({ brandName, slide }) => {
  const docUrl = slide.src || '';
  const isPdf =
    (slide.mimeType || '').toLowerCase().includes('pdf') ||
    (slide.fileName || '').toLowerCase().endsWith('.pdf') ||
    docUrl.split('?')[0].toLowerCase().endsWith('.pdf') ||
    docUrl.startsWith('data:application/pdf');

  if (isPdf && docUrl) {
    return (
      <div
        data-interactive-slide="true"
        onPointerDown={(e) => e.stopPropagation()}
        className="relative w-full h-full rounded-[16px] overflow-hidden border border-[#E5E3DD] bg-white flex flex-col"
      >
        <div className="shrink-0 px-4 py-2 bg-[#FAF9F6] border-b border-[#E5E3DD] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#FFAE00] shrink-0" />
            <span className="text-xs font-semibold text-[#111111] truncate">
              {slide.caption || slide.fileName || 'Document'}
            </span>
          </div>
          <a
            href={docUrl}
            download={slide.fileName || 'document.pdf'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111111] hover:bg-[#FFAE00] text-white hover:text-[#111111] text-[11px] font-semibold transition-colors shrink-0"
          >
            <Download className="w-3 h-3" />
            <span>Download</span>
          </a>
        </div>
        <iframe
          src={docUrl}
          title={slide.caption || slide.fileName || 'PDF Document'}
          className="w-full flex-1 border-0 bg-white"
        />
      </div>
    );
  }

  return (
    <div
      data-interactive-slide="true"
      onPointerDown={(e) => e.stopPropagation()}
      className="w-full h-full rounded-[16px] bg-[#FAF9F6] border border-[#E5E3DD] text-[#111111] p-6 sm:p-10 flex flex-col items-center justify-center gap-4 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-[#FFAE00]/18 border border-[#FFAE00]/45 flex items-center justify-center text-[#111111]">
        <FileText className="w-8 h-8" />
      </div>
      <div className="space-y-1 max-w-md">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5C58]">
          {brandName} · Media File
        </p>
        <h4 className="text-lg sm:text-xl font-bold tracking-tight">
          {slide.caption || slide.fileName || 'Attached File'}
        </h4>
        {slide.fileName && (
          <p className="text-xs text-[#5C5C58] truncate">{slide.fileName}</p>
        )}
      </div>
      {docUrl && (
        <a
          href={docUrl}
          download={slide.fileName || true}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#FFAE00] text-white hover:text-[#111111] text-xs font-semibold transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download File</span>
        </a>
      )}
    </div>
  );
};

/** Borderless 320x188 Header Visual Mark / Hero Media with adaptive edge-swatch background */
const BrandHeaderMark: React.FC<{ brand: BrandItem; compact?: boolean }> = ({ brand, compact = false }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [headerSwatch, setHeaderSwatch] = useState<SwatchResult | null>(null);
  const bannerSrc = brand.bannerImage || brand.headerImage;

  const isVideoHeader = Boolean(
    bannerSrc &&
      (inferMediaKindFromUrl(bannerSrc) === 'video' ||
        getBlobMimeType(bannerSrc)?.startsWith('video/'))
  );

  useEffect(() => {
    setHeaderSwatch(null);
    const el = imgRef.current;
    if (!isVideoHeader && el && el.complete && el.naturalWidth > 0 && bannerSrc) {
      const sw = extractImageEdgeSwatch(el, bannerSrc);
      if (sw) setHeaderSwatch(sw);
    }
  }, [bannerSrc, isVideoHeader]);

  if (bannerSrc) {
    return (
      <div
        style={{ backgroundColor: headerSwatch?.bg || '#FFFFFF' }}
        className="w-full h-full rounded-[8px] overflow-hidden transition-colors duration-300 ease-out"
      >
        {isVideoHeader ? (
          <video
            src={bannerSrc}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-contain object-center block"
          />
        ) : (
          <img
            ref={imgRef}
            src={bannerSrc}
            alt={`${brand.name} logo`}
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const sw = extractImageEdgeSwatch(e.currentTarget, bannerSrc);
              if (sw) setHeaderSwatch(sw);
            }}
            className="w-full h-full object-contain object-center block"
          />
        )}
      </div>
    );
  }

  const monogram = brand.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  const accent = brand.accentColor || '#FFAE00';

  return (
    <svg
      viewBox="0 0 320 188"
      className="w-full h-full block"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`${brand.name} Visual Emblem`}
    >
      <rect width="320" height="188" rx="8" fill="#F2F0EB" />
      <line x1="106" y1="0" x2="106" y2="188" stroke="#111111" strokeOpacity="0.08" />
      <line x1="0" y1="94" x2="320" y2="94" stroke="#111111" strokeOpacity="0.08" />
      <circle cx={compact ? 160 : 106} cy="94" r={compact ? 50 : 44} stroke="#111111" strokeWidth="1.5" />
      <circle
        cx={compact ? 160 : 106}
        cy="94"
        r={compact ? 34 : 29}
        stroke="#111111"
        strokeOpacity="0.22"
        strokeDasharray="2 3"
      />
      <text
        x={compact ? 160 : 106}
        y="102"
        textAnchor="middle"
        fill="#111111"
        fontWeight="700"
        fontSize={compact ? '28' : '22'}
        letterSpacing="-0.5"
      >
        {monogram}
      </text>
      <circle cx={compact ? 196 : 134} cy={compact ? 58 : 62} r={compact ? 7 : 5.5} fill={accent} />
      {!compact && (
        <>
          <text x="172" y="88" fill="#111111" fontWeight="700" fontSize="13.5" letterSpacing="1.6">
            {brand.name.slice(0, 14).toUpperCase()}
          </text>
          <text x="172" y="108" fill="#5C5C58" fontWeight="500" fontSize="10" letterSpacing="0.3">
            {brand.industry.slice(0, 22).toUpperCase()}
          </text>
        </>
      )}
    </svg>
  );
};

/** Draggable, wheel-scrollable, overflow-aware category tab strip inside the #FFAE00 panel */
const DeliverableTabStrip: React.FC<{
  projects: ProjectItem[];
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
}> = ({ projects, activeProjectId, onSelectProject }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [overflow, setOverflow] = useState({ left: false, right: false });
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });
  const suppressClickRef = useRef(false);

  const updateOverflow = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setOverflow((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    );
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateOverflow();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateOverflow())
        : null;
    ro?.observe(el);
    window.addEventListener('resize', updateOverflow, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateOverflow);
    };
  }, [projects.length, updateOverflow]);

  // Smoothly center/reveal active tab when slide or brand changes
  useEffect(() => {
    const scroller = scrollerRef.current;
    const btn = tabRefs.current[activeProjectId];
    if (!scroller || !btn || dragRef.current.active) return;

    const btnLeft = btn.offsetLeft;
    const btnRight = btnLeft + btn.offsetWidth;
    const pad = 34; // clearance for left/right chevron controls when overflowing
    const viewLeft = scroller.scrollLeft;
    const viewRight = viewLeft + scroller.clientWidth;

    if (btnLeft < viewLeft + pad || btnRight > viewRight - pad) {
      const targetLeft = Math.max(
        0,
        btnLeft - (scroller.clientWidth - btn.offsetWidth) / 2
      );
      scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
    const raf = window.requestAnimationFrame(updateOverflow);
    return () => window.cancelAnimationFrame(raf);
  }, [activeProjectId, projects, updateOverflow]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: scroller.scrollLeft,
    };
    suppressClickRef.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag.active || !scroller) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      suppressClickRef.current = true;
      setDragging(true);
      try {
        scroller.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic pointer capture errors
      }
    }
    scroller.scrollLeft = drag.startScrollLeft - dx;
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const wasMoved = drag.moved;
    drag.active = false;
    drag.moved = false;
    setDragging(false);
    try {
      if (scrollerRef.current?.hasPointerCapture(e.pointerId)) {
        scrollerRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (wasMoved) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const nudgeTabs = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(120, Math.round(el.clientWidth * 0.58));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div data-tab-strip="true" className="relative group/tabs">
      <div
        ref={scrollerRef}
        data-tab-scroller="true"
        role="tablist"
        aria-label="Deliverable categories"
        onScroll={updateOverflow}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={`flex items-center gap-1.5 px-0.5 overflow-x-auto no-scrollbar touch-pan-x select-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {projects.map((proj) => {
          const isActive = proj.id === activeProjectId;
          return (
            <button
              key={proj.id}
              ref={(el) => {
                tabRefs.current[proj.id] = el;
              }}
              type="button"
              data-no-hue-hover
              role="tab"
              aria-selected={isActive}
              draggable={false}
              onClick={() => {
                if (suppressClickRef.current) return;
                onSelectProject(proj.id);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                dragging ? 'cursor-grabbing' : 'cursor-pointer'
              } ${
                isActive
                  ? 'bg-white text-[#111111] font-semibold shadow-[0_1px_4px_rgba(17,17,17,0.12)]'
                  : 'bg-white/24 text-[#111111]/85 font-medium hover:bg-white/40 hover:text-[#111111]'
              }`}
            >
              {proj.tabLabel || proj.category}
            </button>
          );
        })}
      </div>

      {/* Left overflow fade + clickable prev arrow */}
      {overflow.left && (
        <div className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#FFAE00] via-[#FFAE00]/85 to-transparent flex items-center justify-start">
          <button
            type="button"
            data-no-hue-hover
            onClick={(e) => {
              e.stopPropagation();
              nudgeTabs(-1);
            }}
            aria-label="Scroll categories left"
            className="pointer-events-auto w-6 h-6 rounded-full bg-white/92 hover:bg-white text-[#111111] shadow-[0_2px_8px_rgba(17,17,17,0.16)] flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
        </div>
      )}

      {/* Right overflow fade + clickable next arrow */}
      {overflow.right && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#FFAE00] via-[#FFAE00]/85 to-transparent flex items-center justify-end">
          <button
            type="button"
            data-no-hue-hover
            onClick={(e) => {
              e.stopPropagation();
              nudgeTabs(1);
            }}
            aria-label="Scroll categories right"
            className="pointer-events-auto w-6 h-6 rounded-full bg-white/92 hover:bg-white text-[#111111] shadow-[0_2px_8px_rgba(17,17,17,0.16)] flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
        </div>
      )}
    </div>
  );
};

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({
  brandId,
  brands = BRANDS,
  projects,
  rawProjectMedia,
  onBackToWork,
  onGoHome,
  onOpenAbout,
  onOpenContact,
  onSelectBrand,
  onShowcaseScrolled,
  onUpdateProjectMedia,
  onUpdateBrandHeader,
  onUpdateBrandText,
  onUpdateProjectText,
  onResetBrandEdits,
  onSaveBrandEditsLive,
  authUser = null,
  isAdmin = false,
  adminChecking = false,
  onSignInGoogle,
  onSignOutGoogle,
}) => {
  const brandIndex = useMemo(
    () => Math.max(0, brands.findIndex((b) => b.id === brandId)),
    [brandId, brands]
  );
  const brand = brands[brandIndex] || brands[0];
  const prevFourBrands = useMemo(
    () =>
      [1, 2, 3, 4].map((offset) => {
        const idx = (brandIndex - offset + brands.length) % brands.length;
        return { brand: brands[idx], number: idx + 1 };
      }),
    [brandIndex, brands]
  );
  const prevBrand = prevFourBrands[0].brand;
  const nextFourBrands = useMemo(
    () =>
      [1, 2, 3, 4].map((offset) => {
        const idx = (brandIndex + offset) % brands.length;
        return { brand: brands[idx], number: idx + 1 };
      }),
    [brandIndex, brands]
  );
  const nextBrand = nextFourBrands[0].brand;

  // Deliverable tabs inside #FFAE00 narrative box = all projects for this client
  const brandProjects = useMemo(
    () => projects.filter((p) => p.brandId === brand.id),
    [brand.id, projects]
  );

  // Mount ONLY the active viewport (desktop vs mobile) so hidden duplicate <video> elements never download or steal playback
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Flattened visual carousel slides mapped to each deliverable tab
  // Trade Kings video groups render 3 per slide on desktop and cleanly regroup into 2 per slide on phone
  const flatSlides: FlatSlide[] = useMemo(() => {
    const out: FlatSlide[] = [];
    brandProjects.forEach((proj) => {
      const list = proj.media.length > 0 ? proj.media : [{ id: `${proj.id}-empty`, caption: proj.title }];
      if (!isDesktopViewport && proj.brandId === 'tradekings') {
        let i = 0;
        let outIdx = 0;
        while (i < list.length) {
          if (list[i].kind === 'video-group' && list[i].videos?.length) {
            const pool: VideoGroupItem[] = [];
            const baseId = list[i].id;
            const baseCaption = list[i].caption.replace(/\s*\(\d+\s+.*?\)\s*$/, '').replace(/\s*—\s*Set\s*\d+$/i, '');
            while (i < list.length && list[i].kind === 'video-group' && list[i].videos?.length) {
              pool.push(...(list[i].videos || []));
              i++;
            }
            for (let p = 0; p < pool.length; p += 2) {
              const pair = pool.slice(p, p + 2);
              const setNum = Math.floor(p / 2) + 1;
              out.push({
                projectId: proj.id,
                categoryLabel: proj.category,
                slide: {
                  id: `${baseId}-m${setNum}`,
                  kind: 'video-group',
                  caption: `${baseCaption} — Set ${String(setNum).padStart(2, '0')}`,
                  videos: pair,
                },
                indexInProject: outIdx++,
                globalIndex: out.length,
              });
            }
          } else if (list[i].kind === 'image-group' && list[i].images?.length) {
            const imgPool: ImageGroupItem[] = [];
            const baseId = list[i].id;
            const baseCaption = `${proj.brandId === 'tradekings' ? 'Trade Kings Campaign Creatives' : list[i].caption.replace(/\s*—\s*Set\s*\d+$/i, '')}`;
            while (i < list.length && list[i].kind === 'image-group' && list[i].images?.length) {
              imgPool.push(...(list[i].images || []));
              i++;
            }
            for (let p = 0; p < imgPool.length; p += 3) {
              const trio = imgPool.slice(p, p + 3);
              const setNum = Math.floor(p / 3) + 1;
              out.push({
                projectId: proj.id,
                categoryLabel: proj.category,
                slide: {
                  id: `${baseId}-im${setNum}`,
                  kind: 'image-group',
                  caption: `${baseCaption} — Set ${String(setNum).padStart(2, '0')}`,
                  images: trio,
                },
                indexInProject: outIdx++,
                globalIndex: out.length,
              });
            }
          } else {
            out.push({
              projectId: proj.id,
              categoryLabel: proj.category,
              slide: list[i],
              indexInProject: outIdx++,
              globalIndex: out.length,
            });
            i++;
          }
        }
        return;
      }

      list.forEach((slide, idx) => {
        out.push({
          projectId: proj.id,
          categoryLabel: proj.category,
          slide,
          indexInProject: idx,
          globalIndex: out.length,
        });
      });
    });
    return out;
  }, [brandProjects, isDesktopViewport]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeProjectId, setActiveProjectId] = useState<string>(brandProjects[0]?.id || '');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Desktop amber box scroll-cue overflow indicator
  const desktopAmberScrollRef = useRef<HTMLDivElement>(null);
  const [showScrollCue, setShowScrollCue] = useState(false);

  // Desktop tuck-in heading state (starts open -> tucks smoothly up on first scroll) & Previous/Next 4 hover menus
  const [headerTucked, setHeaderTucked] = useState(false);
  const [prevMenuOpen, setPrevMenuOpen] = useState(false);
  const [nextMenuOpen, setNextMenuOpen] = useState(false);
  const headerTuckedRef = useRef(false);
  headerTuckedRef.current = headerTucked;

  // Desktop horizontal drag & scroll-lock state
  const desktopViewportRef = useRef<HTMLDivElement>(null);
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const [desktopDragging, setDesktopDragging] = useState(false);
  const [desktopDragPct, setDesktopDragPct] = useState(0);
  const wheelStateRef = useRef({
    accum: 0,
    lastStepAt: 0,
    lastEventAt: 0,
  });
  const amberScrollGuardUntilRef = useRef(0);
  const currentSlideRef = useRef(0);
  currentSlideRef.current = currentSlide;

  // Fullscreen YouTube-style popup video player state
  const [expandedVideo, setExpandedVideo] = useState<ExpandedVideoData | null>(null);

  // Hidden 4-tap edit mode state (zero visible edit button unless unlocked via 4 taps on top banner image)
  const [editMode, setEditMode] = useState(false);
  const [replaceTarget, setReplaceTarget] = useState<
    | { type: 'slide'; projectId: string; slideId: string; caption: string }
    | { type: 'banner'; brandId: string }
    | { type: 'add'; projectId: string }
    | null
  >(null);
  const [replaceUrlInput, setReplaceUrlInput] = useState('');
  const [replaceCaptionInput, setReplaceCaptionInput] = useState('');
  const [replaceMediaType, setReplaceMediaType] = useState<'auto' | 'image' | 'video' | 'audio' | 'document'>('auto');
  const [replaceBusy, setReplaceBusy] = useState(false);
  const [savingLive, setSavingLive] = useState(false);
  const [confirmResetBrand, setConfirmResetBrand] = useState(false);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const bannerTapRef = useRef({ count: 0, lastAt: 0 });

  // Mobile state: Top Pull-Down Client Drawer, Burger Menu, Tinder Swipe Deck, Bottom #FFAE00 Pull-Up Sheet
  const [mobileTopExpanded, setMobileTopExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [mobileSwipeState, setMobileSwipeState] = useState<'idle' | 'dragging'>('idle');
  const [mobileThrowDir, setMobileThrowDir] = useState<-1 | 0 | 1>(0);
  const [mobileZoomScale, setMobileZoomScale] = useState(1);
  const activeMobileCardRef = useRef<HTMLDivElement>(null);
  const mobileDeckStageRef = useRef<HTMLDivElement>(null);
  const mobileZoomRef = useRef({ scale: 1, tx: 0, ty: 0 });
  const mobilePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const mobilePinchStartRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    scale: number;
    tx: number;
    ty: number;
  } | null>(null);
  const mobilePanStartRef = useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
    moved: boolean;
  } | null>(null);
  const mobileLastTapRef = useRef<{ at: number; x: number; y: number }>({ at: 0, x: 0, y: 0 });
  const mobileDeckDragRef = useRef({
    active: false,
    moved: false,
    x: 0,
    dy: 0,
    rawDy: 0,
    startX: 0,
    startY: 0,
  });
  const mobileTopDragRef = useRef<{ active: boolean; startY: number; moved: boolean }>({
    active: false,
    startY: 0,
    moved: false,
  });
  const mobileSheetDragRef = useRef<{ active: boolean; startY: number; moved: boolean }>({
    active: false,
    startY: 0,
    moved: false,
  });
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const mobileContainerRef = useRef<HTMLDivElement>(null);
  const mobileAmberScrollRef = useRef<HTMLDivElement>(null);

  const clampMobileZoom = useCallback((scale: number, tx: number, ty: number) => {
    const s = Math.max(1, Math.min(4, scale));
    if (s <= 1.01) return { scale: 1, tx: 0, ty: 0 };
    const rect = mobileDeckStageRef.current?.getBoundingClientRect();
    const maxX = rect ? ((s - 1) * rect.width) / 2 : 0;
    const maxY = rect ? ((s - 1) * rect.height) / 2 : 0;
    return {
      scale: s,
      tx: Math.max(-maxX, Math.min(maxX, tx)),
      ty: Math.max(-maxY, Math.min(maxY, ty)),
    };
  }, []);

  const applyMobileZoomTransform = useCallback((scale: number, tx: number, ty: number, animate = false) => {
    const card = activeMobileCardRef.current;
    if (!card) return;
    card.style.transition = animate ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    card.style.transform =
      scale <= 1.005
        ? 'translate3d(0, 0, 0) rotate(0deg) scale(1)'
        : `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
  }, []);

  const resetMobileZoom = useCallback((animate = false) => {
    mobileZoomRef.current = { scale: 1, tx: 0, ty: 0 };
    mobilePinchStartRef.current = null;
    mobilePanStartRef.current = null;
    setMobileZoomScale(1);
    applyMobileZoomTransform(1, 0, 0, animate);
  }, [applyMobileZoomTransform]);

  // Reset mobile zoom whenever switching slides
  useEffect(() => {
    resetMobileZoom(false);
  }, [currentSlide, resetMobileZoom]);

  // Reset when switching between case studies
  useEffect(() => {
    setCurrentSlide(0);
    currentSlideRef.current = 0;
    setActiveProjectId(brandProjects[0]?.id || '');
    setExpandedVideo(null);
    setEditMode(false);
    setConfirmResetBrand(false);
    setReplaceTarget(null);
    setReplaceUrlInput('');
    bannerTapRef.current = { count: 0, lastAt: 0 };
    setHeaderTucked(false);
    setPrevMenuOpen(false);
    setNextMenuOpen(false);
    setMobileTopExpanded(false);
    setMobileMenuOpen(false);
    setMobileSheetExpanded(false);
    setMobileSwipeState('idle');
    setMobileThrowDir(0);
    mobilePointersRef.current.clear();
    resetMobileZoom(false);
    mobileDeckDragRef.current = { active: false, moved: false, x: 0, dy: 0, rawDy: 0, startX: 0, startY: 0 };
    if (activeMobileCardRef.current) {
      activeMobileCardRef.current.style.transition = '';
      activeMobileCardRef.current.style.transform = '';
    }
    wheelStateRef.current = { accum: 0, lastStepAt: 0, lastEventAt: 0 };
  }, [brand.id, brandProjects.length, resetMobileZoom]);

  useEffect(() => {
    if (currentSlide >= flatSlides.length && flatSlides.length > 0) {
      const clamped = flatSlides.length - 1;
      setCurrentSlide(clamped);
      currentSlideRef.current = clamped;
      const targetProjId = flatSlides[clamped]?.projectId;
      if (targetProjId) setActiveProjectId(targetProjId);
    }
  }, [currentSlide, flatSlides]);

  useEffect(() => {
    if (headerTucked || currentSlide > 0 || mobileSheetExpanded || mobileTopExpanded) {
      onShowcaseScrolled?.();
    }
  }, [headerTucked, currentSlide, mobileSheetExpanded, mobileTopExpanded, onShowcaseScrolled]);

  const activeProject = useMemo(
    () => brandProjects.find((p) => p.id === activeProjectId) || brandProjects[0],
    [activeProjectId, brandProjects]
  );
  const activeProjectIndex = useMemo(
    () => Math.max(0, brandProjects.findIndex((p) => p.id === activeProject?.id)),
    [activeProject?.id, brandProjects]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const handleSaveBrandLive = useCallback(async () => {
    if (!onSaveBrandEditsLive) return;
    if (!authUser) {
      showToast('Sign in with Google to save live');
      return;
    }
    setSavingLive(true);
    try {
      const res = await onSaveBrandEditsLive(
        brand.id,
        brandProjects.map((p) => p.id)
      );
      showToast(
        res.skippedLocalMedia
          ? 'Saved live (local file uploads stay on this device)'
          : 'Saved permanently for all visitors'
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('Missing or insufficient permissions')
          ? 'Only the site owner can publish live changes'
          : 'Could not save live right now';
      showToast(msg);
    } finally {
      setSavingLive(false);
    }
  }, [authUser, brand.id, brandProjects, onSaveBrandEditsLive, showToast]);

  const handleResetBrandLive = useCallback(async () => {
    setConfirmResetBrand(false);
    try {
      await onResetBrandEdits?.(brand.id);
      showToast('Restored original content');
    } catch {
      showToast('Could not reset content');
    }
  }, [brand.id, onResetBrandEdits, showToast]);

  // Bi-directional sync: slide -> deliverable tab
  const goToSlide = useCallback(
    (nextIndex: number, syncTab = true) => {
      if (flatSlides.length === 0) return;
      const wrapped = ((nextIndex % flatSlides.length) + flatSlides.length) % flatSlides.length;
      currentSlideRef.current = wrapped;
      setCurrentSlide(wrapped);
      if (syncTab) {
        const targetProjId = flatSlides[wrapped]?.projectId;
        if (targetProjId) setActiveProjectId(targetProjId);
      }
    },
    [flatSlides]
  );

  // Bi-directional sync: deliverable tab -> first slide of that deliverable
  const selectDeliverableTab = (projectId: string) => {
    setActiveProjectId(projectId);
    const idx = flatSlides.findIndex((s) => s.projectId === projectId);
    if (idx !== -1 && idx !== currentSlide) {
      currentSlideRef.current = idx;
      setCurrentSlide(idx);
    }
  };

  // Hidden 4-tap unlock on the top banner image
  const handleBannerTap = () => {
    const now = performance.now();
    const state = bannerTapRef.current;
    state.count = now - state.lastAt > 2000 ? 1 : state.count + 1;
    state.lastAt = now;
    if (state.count >= 4) {
      state.count = 0;
      setEditMode((prev) => {
        const next = !prev;
        setReplaceTarget(null);
        setReplaceUrlInput('');
        showToast(next ? 'Edit mode unlocked' : 'Edit mode closed');
        return next;
      });
    }
  };

  const getRawMedia = useCallback(
    (projectId: string): MediaSlide[] => {
      if (rawProjectMedia && rawProjectMedia[projectId]) {
        return rawProjectMedia[projectId];
      }
      const proj = brandProjects.find((p) => p.id === projectId);
      return proj ? proj.media : [];
    },
    [brandProjects, rawProjectMedia]
  );

  const applyReplacementSrc = (
    newSrc: string,
    explicitKind?: 'image' | 'video' | 'audio' | 'document',
    fileMeta?: { fileName?: string; mimeType?: string }
  ) => {
    const trimmed = newSrc.trim();
    if (!trimmed || !replaceTarget) return;

    const resolvedKind =
      explicitKind ||
      (replaceMediaType !== 'auto' ? replaceMediaType : inferMediaKindFromUrl(trimmed));
    const customCaption = replaceCaptionInput.trim();

    if (replaceTarget.type === 'banner') {
      onUpdateBrandHeader?.(replaceTarget.brandId, trimmed);
      showToast('Top banner updated');
    } else if (replaceTarget.type === 'slide') {
      const baseMedia = getRawMedia(replaceTarget.projectId);
      const nextMedia = baseMedia.map((s) => {
        if (s.id !== replaceTarget.slideId) return s;
        const caption = customCaption || s.caption;
        if (resolvedKind === 'video') {
          return {
            ...s,
            kind: 'video' as const,
            videoSrc: trimmed,
            src: undefined,
            audioSrc: undefined,
            caption,
            fileName: fileMeta?.fileName,
            mimeType: fileMeta?.mimeType,
          };
        }
        if (resolvedKind === 'audio') {
          return {
            ...s,
            kind: 'audio' as const,
            audioSrc: trimmed,
            src: trimmed,
            videoSrc: undefined,
            caption,
            fileName: fileMeta?.fileName,
            mimeType: fileMeta?.mimeType,
          };
        }
        if (resolvedKind === 'document') {
          return {
            ...s,
            kind: 'document' as const,
            src: trimmed,
            videoSrc: undefined,
            audioSrc: undefined,
            caption,
            fileName: fileMeta?.fileName,
            mimeType: fileMeta?.mimeType,
          };
        }
        return {
          ...s,
          kind: 'image' as const,
          src: trimmed,
          videoSrc: undefined,
          audioSrc: undefined,
          caption,
          fileName: fileMeta?.fileName,
          mimeType: fileMeta?.mimeType,
        };
      });
      onUpdateProjectMedia?.(replaceTarget.projectId, nextMedia);
      showToast('Media replaced');
    } else if (replaceTarget.type === 'add') {
      const baseMedia = getRawMedia(replaceTarget.projectId);
      const fallbackCaption =
        customCaption ||
        fileMeta?.fileName ||
        `${brand.name} — Custom ${resolvedKind === 'video' ? 'Video' : resolvedKind === 'audio' ? 'Audio' : resolvedKind === 'document' ? 'File' : 'Visual'}`;
      const newSlide: MediaSlide =
        resolvedKind === 'video'
          ? {
              id: `${replaceTarget.projectId}-custom-${Date.now()}`,
              kind: 'video',
              videoSrc: trimmed,
              caption: fallbackCaption,
              fileName: fileMeta?.fileName,
              mimeType: fileMeta?.mimeType,
            }
          : resolvedKind === 'audio'
          ? {
              id: `${replaceTarget.projectId}-custom-${Date.now()}`,
              kind: 'audio',
              audioSrc: trimmed,
              src: trimmed,
              caption: fallbackCaption,
              fileName: fileMeta?.fileName,
              mimeType: fileMeta?.mimeType,
            }
          : resolvedKind === 'document'
          ? {
              id: `${replaceTarget.projectId}-custom-${Date.now()}`,
              kind: 'document',
              src: trimmed,
              caption: fallbackCaption,
              fileName: fileMeta?.fileName,
              mimeType: fileMeta?.mimeType,
            }
          : {
              id: `${replaceTarget.projectId}-custom-${Date.now()}`,
              kind: 'image',
              src: trimmed,
              caption: fallbackCaption,
              fileName: fileMeta?.fileName,
              mimeType: fileMeta?.mimeType,
            };

      const nextMedia = [...baseMedia, newSlide];
      onUpdateProjectMedia?.(replaceTarget.projectId, nextMedia);
      const insertedIdx = flatSlides.findIndex((fs) => fs.projectId === replaceTarget.projectId);
      if (insertedIdx !== -1) {
        const targetIdx = insertedIdx + baseMedia.length;
        window.setTimeout(() => goToSlide(targetIdx, true), 40);
      }
      showToast('Media added');
    }

    setReplaceTarget(null);
    setReplaceUrlInput('');
    setReplaceCaptionInput('');
    setReplaceMediaType('auto');
  };

  const handleReplaceFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceTarget) return;
    setReplaceBusy(true);
    try {
      const saved = await saveMediaFileBlob(file);
      applyReplacementSrc(saved.token, saved.kind, {
        fileName: saved.fileName,
        mimeType: saved.mimeType,
      });
    } catch {
      showToast('Could not load selected file');
    } finally {
      setReplaceBusy(false);
    }
  };

  const handleRemoveSlide = (projectId: string, slideId: string) => {
    const baseMedia = getRawMedia(projectId);
    const nextMedia = baseMedia.filter((s) => s.id !== slideId);
    onUpdateProjectMedia?.(projectId, nextMedia);
    showToast('Media removed');
  };

  const handleUpdateSlideCaption = (projectId: string, slideId: string, nextCaption: string) => {
    const baseMedia = getRawMedia(projectId);
    const nextMedia = baseMedia.map((s) =>
      s.id === slideId ? { ...s, caption: nextCaption } : s
    );
    onUpdateProjectMedia?.(projectId, nextMedia);
  };

  const swipeMobileCard = useCallback(
    (delta: 1 | -1) => {
      if (flatSlides.length <= 1) return;
      mobileDeckDragRef.current.active = false;
      setMobileSwipeState('idle');
      if (activeMobileCardRef.current) {
        activeMobileCardRef.current.style.transition = '';
        activeMobileCardRef.current.style.transform = '';
      }
      setMobileThrowDir(delta);
      window.setTimeout(() => {
        setMobileThrowDir(0);
        goToSlide(currentSlide + delta, true);
      }, 170);
    },
    [currentSlide, flatSlides.length, goToSlide]
  );

  // Check amber scroll overflow
  const updateDesktopScrollCue = useCallback(() => {
    const el = desktopAmberScrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollHeight > el.clientHeight + 6;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
    setShowScrollCue(hasOverflow && !atBottom);
  }, []);

  useEffect(() => {
    const el = desktopAmberScrollRef.current;
    if (el) el.scrollTop = 0;
    const raf = window.requestAnimationFrame(updateDesktopScrollCue);
    const t = window.setTimeout(updateDesktopScrollCue, 560);
    window.addEventListener('resize', updateDesktopScrollCue, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', updateDesktopScrollCue);
    };
  }, [activeProjectId, brand.id, headerTucked, updateDesktopScrollCue]);

  // Keyboard navigation (Left/Right slides, Down/Up tuck header, Escape back to All Work)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (expandedVideo || replaceTarget) return;
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentSlide + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentSlide - 1, true);
      } else if (e.key === 'ArrowDown' && !headerTuckedRef.current) {
        e.preventDefault();
        setHeaderTucked(true);
      } else if (e.key === 'ArrowUp' && headerTuckedRef.current && currentSlideRef.current === 0) {
        e.preventDefault();
        setHeaderTucked(false);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        } else {
          onBackToWork();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSlide, expandedVideo, goToSlide, mobileMenuOpen, onBackToWork, replaceTarget]);

  // Desktop & tablet carousel pointer drag (handles horizontal slide scrub + vertical touch-scroll tuck/step)
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragDeltaXRef = useRef(0);
  const dragDeltaYRef = useRef(0);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);

  const onDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('[data-interactive-slide="true"]') ||
      target.closest('button') ||
      target.closest('input, textarea, a')
    ) {
      return;
    }
    setDesktopDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragDeltaXRef.current = 0;
    dragDeltaYRef.current = 0;
    dragAxisRef.current = null;
    setDesktopDragPct(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDesktopPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!desktopDragging) return;
    const dx = e.clientX - dragStartXRef.current;
    const dy = e.clientY - dragStartYRef.current;
    dragDeltaXRef.current = dx;
    dragDeltaYRef.current = dy;

    if (!dragAxisRef.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      dragAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (dragAxisRef.current === 'x') {
      const width = desktopViewportRef.current?.clientWidth || 1;
      setDesktopDragPct((dx / width) * 100);
    }
  };

  const onDesktopPointerUp = () => {
    if (!desktopDragging) return;
    setDesktopDragging(false);
    const dx = dragDeltaXRef.current;
    const dy = dragDeltaYRef.current;
    const axis = dragAxisRef.current;
    dragAxisRef.current = null;
    setDesktopDragPct(0);

    if (axis === 'y' && Math.abs(dy) > 42) {
      if (dy < 0) {
        if (!headerTuckedRef.current) {
          setHeaderTucked(true);
        } else if (currentSlideRef.current < flatSlides.length - 1) {
          goToSlide(currentSlideRef.current + 1, true);
        }
      } else if (headerTuckedRef.current) {
        if (currentSlideRef.current > 0) {
          goToSlide(currentSlideRef.current - 1, true);
        } else {
          setHeaderTucked(false);
        }
      }
      return;
    }

    if (Math.abs(dx) > 52) {
      goToSlide(currentSlideRef.current + (dx < 0 ? 1 : -1), true);
    }
  };

  // Zero-confusion desktop & tablet wheel + touch engine:
  // 1) First scroll/swipe down smoothly tucks the header up into the top-left corner, revealing full peaceful showcase.
  // 2) Subsequent scrolls/swipes scrub smoothly through the carousel (page never shifts vertically!).
  // 3) Scrolling/swiping up past Slide 0 smoothly untucks the full editorial header back down.
  // 4) Hovering/touching inside the left yellow box still scrolls its own narrative independently.
  useEffect(() => {
    const container = desktopContainerRef.current;
    if (!container) return;

    const wheelCtrl = createDiscreteWheelController({
      threshold: 16,
      cooldownMs: 260,
      streamPauseMs: 120,
    });

    const onNativeWheel = (e: WheelEvent) => {
      const targetEl = e.target as HTMLElement | null;

      // Wheel over the yellow category tab bar scrolls categories horizontally (never hijacks slides)
      const tabStrip = targetEl?.closest('[data-tab-strip="true"]');
      if (tabStrip) {
        const scroller = tabStrip.querySelector('[data-tab-scroller="true"]') as HTMLElement | null;
        if (scroller && scroller.scrollWidth > scroller.clientWidth + 2) {
          e.preventDefault();
          e.stopPropagation();
          scroller.scrollLeft += normalizeWheelDelta(e, true);
          return;
        }
      }

      const amberEl = desktopAmberScrollRef.current;
      // Let the yellow narrative box scroll its own text smoothly and absorb inertia at bounds
      if (amberEl && targetEl && amberEl.contains(targetEl)) {
        const canScrollDown = amberEl.scrollTop + amberEl.clientHeight < amberEl.scrollHeight - 2;
        const canScrollUp = amberEl.scrollTop > 2;
        if ((e.deltaY > 0 && canScrollDown) || (e.deltaY < 0 && canScrollUp)) {
          amberScrollGuardUntilRef.current = performance.now() + 280;
          wheelCtrl.reset();
          return;
        }
        if (performance.now() < amberScrollGuardUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }

      e.preventDefault();
      e.stopPropagation();

      const isHorizontalDominant = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const dominant = normalizeWheelDelta(e, isHorizontalDominant);
      const step = wheelCtrl.consume(dominant);
      if (step === 0) return;

      const slideIdx = currentSlideRef.current;
      const lastIdx = Math.max(0, flatSlides.length - 1);
      const insideImageryBox = Boolean(
        targetEl && desktopViewportRef.current && desktopViewportRef.current.contains(targetEl)
      );

      // Horizontal swipe directly scrubs slides 1-by-1 even before tucking
      if (isHorizontalDominant) {
        if (step > 0 && slideIdx < lastIdx) {
          goToSlide(slideIdx + 1, true);
        } else if (step < 0 && slideIdx > 0) {
          goToSlide(slideIdx - 1, true);
        }
        return;
      }

      // Vertical scroll down: respond immediately to every scroll on the imagery box
      // (tuck header cleanly on first scroll AND step carousel forward when scrolling inside imagery box or already focused)
      if (step > 0) {
        if (!headerTuckedRef.current) {
          setHeaderTucked(true);
          if (insideImageryBox && slideIdx < lastIdx) {
            goToSlide(slideIdx + 1, true);
          }
        } else if (slideIdx < lastIdx) {
          goToSlide(slideIdx + 1, true);
        }
        return;
      }

      // Vertical scroll up: step slides back smoothly, then untuck header at Slide 0
      if (step < 0) {
        if (slideIdx > 0) {
          goToSlide(slideIdx - 1, true);
        } else if (headerTuckedRef.current) {
          setHeaderTucked(false);
        }
      }
    };

    // Tablet landscape touch support anywhere outside interactive elements / scrollable amber box
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartedInViewport = false;
    let touchStartedInScrollableAmber = false;
    let touchStartedInTabStrip = false;
    let touchStartedInteractive = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      const targetEl = e.target as HTMLElement | null;
      const amberEl = desktopAmberScrollRef.current;
      touchStartedInViewport = Boolean(
        targetEl && desktopViewportRef.current && desktopViewportRef.current.contains(targetEl)
      );
      touchStartedInteractive = Boolean(targetEl?.closest('[data-interactive-slide="true"]'));
      touchStartedInTabStrip = Boolean(targetEl?.closest('[data-tab-strip="true"]'));
      touchStartedInScrollableAmber = Boolean(
        amberEl &&
          targetEl &&
          amberEl.contains(targetEl) &&
          amberEl.scrollHeight > amberEl.clientHeight + 4
      );
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) return;
      // Viewport already handles non-interactive pointer drags directly
      if (touchStartedInViewport && !touchStartedInteractive) return;
      if (touchStartedInScrollableAmber || touchStartedInTabStrip) return;

      const dx = touchStartX - e.changedTouches[0].clientX;
      const dy = touchStartY - e.changedTouches[0].clientY;
      const slideIdx = currentSlideRef.current;
      const lastIdx = Math.max(0, flatSlides.length - 1);

      if (Math.abs(dy) > 44 && Math.abs(dy) >= Math.abs(dx) * 1.15) {
        if (dy > 0) {
          if (!headerTuckedRef.current) setHeaderTucked(true);
          else if (slideIdx < lastIdx) goToSlide(slideIdx + 1, true);
        } else if (headerTuckedRef.current) {
          if (slideIdx > 0) goToSlide(slideIdx - 1, true);
          else setHeaderTucked(false);
        }
      } else if (!touchStartedInteractive && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && slideIdx < lastIdx) goToSlide(slideIdx + 1, true);
        else if (dx < 0 && slideIdx > 0) goToSlide(slideIdx - 1, true);
      }
    };

    container.addEventListener('wheel', onNativeWheel, { passive: false });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      container.removeEventListener('wheel', onNativeWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchend', onTouchEnd);
    };
  }, [flatSlides.length, goToSlide, isDesktopViewport]);

  // Portrait tablet & phone (< 900px) mouse-wheel / trackpad support
  useEffect(() => {
    const mobileEl = mobileContainerRef.current;
    if (!mobileEl) return;

    const mobileWheelCtrl = createDiscreteWheelController({
      threshold: 16,
      cooldownMs: 260,
      streamPauseMs: 120,
    });

    const onMobileWheel = (e: WheelEvent) => {
      const targetEl = e.target as HTMLElement | null;

      const tabStrip = targetEl?.closest('[data-tab-strip="true"]');
      if (tabStrip) {
        const scroller = tabStrip.querySelector('[data-tab-scroller="true"]') as HTMLElement | null;
        if (scroller && scroller.scrollWidth > scroller.clientWidth + 2) {
          e.preventDefault();
          e.stopPropagation();
          scroller.scrollLeft += normalizeWheelDelta(e, true);
          return;
        }
      }

      const amberEl = mobileAmberScrollRef.current;
      if (amberEl && targetEl && amberEl.contains(targetEl)) {
        const canDown = amberEl.scrollTop + amberEl.clientHeight < amberEl.scrollHeight - 2;
        const canUp = amberEl.scrollTop > 2;
        if ((e.deltaY > 0 && canDown) || (e.deltaY < 0 && canUp)) {
          amberScrollGuardUntilRef.current = performance.now() + 280;
          mobileWheelCtrl.reset();
          return;
        }
        if (performance.now() < amberScrollGuardUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }

      e.preventDefault();
      e.stopPropagation();

      const dominant = normalizeWheelDelta(e, true);
      const dir = mobileWheelCtrl.consume(dominant);
      if (dir !== 0) {
        goToSlide(currentSlideRef.current + dir, true);
      }
    };

    mobileEl.addEventListener('wheel', onMobileWheel, { passive: false });
    return () => mobileEl.removeEventListener('wheel', onMobileWheel);
  }, [goToSlide, isDesktopViewport]);

  // Allow idle scroll reminder button to smoothly advance showcase on desktop & mobile
  useEffect(() => {
    const onNudgeScroll = () => {
      if (window.innerWidth >= 900) {
        if (!headerTuckedRef.current) {
          setHeaderTucked(true);
        } else {
          goToSlide(currentSlideRef.current + 1, true);
        }
      } else {
        swipeMobileCard(1);
      }
    };
    window.addEventListener('hue:nudge-scroll', onNudgeScroll);
    return () => window.removeEventListener('hue:nudge-scroll', onNudgeScroll);
  }, [goToSlide, swipeMobileCard]);

  // Mobile & portrait tablet gestures: 2-finger pinch-zoom + 1-finger pan when zoomed + double-tap zoom + 1x swipe deck
  const onMobileDeckPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isInteractive = Boolean(target.closest('[data-interactive-slide="true"]'));

    mobilePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 2 fingers down -> enter pinch-to-zoom immediately (works even over interactive slides)
    if (mobilePointersRef.current.size === 2) {
      mobileDeckDragRef.current.active = false;
      mobileDeckDragRef.current.moved = false;
      mobilePanStartRef.current = null;
      const pts = Array.from(mobilePointersRef.current.values()) as Array<{ x: number; y: number }>;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const { scale, tx, ty } = mobileZoomRef.current;
      mobilePinchStartRef.current = { dist, midX, midY, scale, tx, ty };
      setMobileSwipeState('dragging');
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer events
      }
      return;
    }

    if (mobilePointersRef.current.size > 2) return;

    // 1 finger down while already zoomed in -> pan around the zoomed slide instead of swiping slides
    if (mobileZoomRef.current.scale > 1.02) {
      mobileDeckDragRef.current.active = false;
      mobilePanStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        tx: mobileZoomRef.current.tx,
        ty: mobileZoomRef.current.ty,
        moved: false,
      };
      return;
    }

    if (isInteractive) return;
    mobileDeckDragRef.current = {
      active: true,
      moved: false,
      x: 0,
      dy: 0,
      rawDy: 0,
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const onMobileDeckPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!mobilePointersRef.current.has(e.pointerId)) return;
    mobilePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Active 2-finger pinch zoom (anchored at finger midpoint)
    if (mobilePointersRef.current.size === 2 && mobilePinchStartRef.current) {
      const pts = Array.from(mobilePointersRef.current.values()) as Array<{ x: number; y: number }>;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const start = mobilePinchStartRef.current;
      const rect = mobileDeckStageRef.current?.getBoundingClientRect();
      const rawScale = start.scale * (dist / start.dist);

      let nextTx = start.tx + (midX - start.midX);
      let nextTy = start.ty + (midY - start.midY);
      if (rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const scaleRatio = Math.max(1, Math.min(4, rawScale)) / start.scale;
        nextTx = (start.midX - cx) - ((start.midX - cx) - start.tx) * scaleRatio + (midX - start.midX);
        nextTy = (start.midY - cy) - ((start.midY - cy) - start.ty) * scaleRatio + (midY - start.midY);
      }

      const clamped = clampMobileZoom(rawScale, nextTx, nextTy);
      mobileZoomRef.current = clamped;
      applyMobileZoomTransform(clamped.scale, clamped.tx, clamped.ty, false);
      return;
    }

    // Active 1-finger pan while zoomed in
    if (mobilePanStartRef.current && mobilePointersRef.current.size === 1) {
      const pan = mobilePanStartRef.current;
      const dx = e.clientX - pan.x;
      const dy = e.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) < 6) return;
      if (!pan.moved) {
        pan.moved = true;
        setMobileSwipeState('dragging');
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
      }
      const clamped = clampMobileZoom(mobileZoomRef.current.scale, pan.tx + dx, pan.ty + dy);
      mobileZoomRef.current = clamped;
      applyMobileZoomTransform(clamped.scale, clamped.tx, clamped.ty, false);
      return;
    }

    const drag = mobileDeckDragRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    const rawDy = e.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, rawDy) < 8) return;
      drag.moved = true;
      if (activeMobileCardRef.current) {
        activeMobileCardRef.current.style.transition = 'none';
      }
      setMobileSwipeState('dragging');
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic pointer events in tests may not map to an active hardware pointerId
      }
    }
    const dy = rawDy * 0.14;
    drag.x = dx;
    drag.dy = dy;
    drag.rawDy = rawDy;
    if (activeMobileCardRef.current) {
      const rot = dx * 0.04;
      activeMobileCardRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`;
    }
  };

  const onMobileDeckPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasPinching = Boolean(mobilePinchStartRef.current);
    mobilePointersRef.current.delete(e.pointerId);

    // Stepping down from 2 fingers to 1 finger: stay zoomed and hand off smoothly to panning
    if (mobilePointersRef.current.size === 1 && wasPinching) {
      mobilePinchStartRef.current = null;
      const rem = (Array.from(mobilePointersRef.current.values()) as Array<{ x: number; y: number }>)[0];
      if (mobileZoomRef.current.scale > 1.04) {
        mobilePanStartRef.current = {
          x: rem.x,
          y: rem.y,
          tx: mobileZoomRef.current.tx,
          ty: mobileZoomRef.current.ty,
          moved: true,
        };
      } else {
        resetMobileZoom(true);
      }
      return;
    }

    if (wasPinching && mobilePointersRef.current.size === 0) {
      mobilePinchStartRef.current = null;
      mobilePanStartRef.current = null;
      setMobileSwipeState('idle');
      if (mobileZoomRef.current.scale < 1.08) {
        resetMobileZoom(true);
      } else {
        setMobileZoomScale(mobileZoomRef.current.scale);
      }
      return;
    }

    if (mobilePanStartRef.current && mobilePointersRef.current.size === 0) {
      const panMoved = mobilePanStartRef.current.moved;
      mobilePanStartRef.current = null;
      setMobileSwipeState('idle');
      setMobileZoomScale(mobileZoomRef.current.scale);
      if (!panMoved) {
        // Double-tap while zoomed -> smoothly reset to 1x
        const now = Date.now();
        const last = mobileLastTapRef.current;
        if (now - last.at < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 36) {
          mobileLastTapRef.current = { at: 0, x: 0, y: 0 };
          resetMobileZoom(true);
        } else {
          mobileLastTapRef.current = { at: now, x: e.clientX, y: e.clientY };
        }
      }
      return;
    }

    const drag = mobileDeckDragRef.current;
    if (!drag.active) return;
    const { moved, x: dx, rawDy } = drag;
    drag.active = false;
    drag.moved = false;
    if (!moved) {
      // Double-tap at 1x -> smoothly zoom in 2.2x centered on tap point (skip buttons/videos controls)
      const target = e.target as HTMLElement;
      if (!target.closest('button, a, [data-interactive-slide="true"]')) {
        const now = Date.now();
        const last = mobileLastTapRef.current;
        if (now - last.at < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 36) {
          mobileLastTapRef.current = { at: 0, x: 0, y: 0 };
          const rect = mobileDeckStageRef.current?.getBoundingClientRect();
          const targetScale = 2.2;
          let tx = 0;
          let ty = 0;
          if (rect) {
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            tx = -(e.clientX - cx) * (targetScale - 1);
            ty = -(e.clientY - cy) * (targetScale - 1);
          }
          const clamped = clampMobileZoom(targetScale, tx, ty);
          mobileZoomRef.current = clamped;
          setMobileZoomScale(clamped.scale);
          applyMobileZoomTransform(clamped.scale, clamped.tx, clamped.ty, true);
        } else {
          mobileLastTapRef.current = { at: now, x: e.clientX, y: e.clientY };
        }
      }
      return;
    }
    if (activeMobileCardRef.current) {
      activeMobileCardRef.current.style.transition = '';
    }
    if (Math.abs(dx) > 44 && Math.abs(dx) >= Math.abs(rawDy)) {
      swipeMobileCard(dx < 0 ? 1 : -1);
    } else if (Math.abs(rawDy) > 48 && Math.abs(rawDy) > Math.abs(dx)) {
      swipeMobileCard(rawDy < 0 ? 1 : -1);
    } else {
      if (activeMobileCardRef.current) {
        activeMobileCardRef.current.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
      }
      setMobileSwipeState('idle');
    }
  };

  // Render any of the 5 slide types cleanly (image, video, video-group, brochure, comparison)
  const renderSlideContent = (item: FlatSlide, isMobile: boolean) => {
    const { slide } = item;
    let body: React.ReactNode;

    if (slide.kind === 'brochure') {
      body = (
        <BrochureFlipSlide
          brandName={brand.name}
          title={slide.brochureTitle || slide.caption}
          pages={slide.brochurePages || []}
          layout={slide.brochureLayout || 'book'}
          kindLabel={slide.brochureKindLabel}
          aspect={slide.brochureAspect}
          compact={isMobile}
        />
      );
    } else if (slide.kind === 'comparison' && slide.comparison) {
      body = <ComparisonSlideView brandName={brand.name} data={slide.comparison} />;
    } else if (slide.kind === 'image-group' && slide.images && slide.images.length > 0) {
      body = <ImageGroupSlideView slide={slide} isMobile={isMobile} />;
    } else if (slide.kind === 'video-group' && slide.videos && slide.videos.length > 0) {
      body = (
        <VideoGroupSlideView
          brandName={brand.name}
          slide={slide}
          isActive={item.globalIndex === currentSlide && !expandedVideo}
          isMobile={isMobile}
          onExpandVideo={setExpandedVideo}
        />
      );
    } else if (slide.kind === 'video') {
      body = (
        <VideoSlideView
          brandName={brand.name}
          accentColor={brand.accentColor}
          slide={slide}
          isActive={item.globalIndex === currentSlide && !expandedVideo}
          onExpandVideo={setExpandedVideo}
        />
      );
    } else if (slide.kind === 'audio') {
      body = <AudioSlideView brandName={brand.name} slide={slide} />;
    } else if (slide.kind === 'document') {
      body = <DocumentSlideView brandName={brand.name} slide={slide} />;
    } else if (isMobile && Boolean(slide.src)) {
      body = (
        <MobilePanImageSlide
          brandName={brand.name}
          category={item.categoryLabel}
          slide={slide}
          index={item.globalIndex}
          swatches={brand.swatches}
          isActive={item.globalIndex === currentSlide && !expandedVideo}
          isZoomed={mobileZoomScale > 1.05}
        />
      );
    } else {
      body = (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-full h-full rounded-[16px] overflow-hidden border border-[#E5E3DD]/60">
            <SlideVisual
              brandName={brand.name}
              category={item.categoryLabel}
              slide={slide}
              index={item.globalIndex}
              fitMode={slide.fit ?? 'contain'}
              adaptBackground
              swatches={brand.swatches}
            />
          </div>
        </div>
      );
    }

    if (!editMode) return body;

    const isPlaceholder = slide.id.endsWith('-empty');
    return (
      <div className="relative w-full h-full">
        {body}

        {/* Floating Edit Controls (shown ONLY when 4-tap edit mode is unlocked) */}
        <div
          data-interactive-slide="true"
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 right-3 z-30 flex items-center gap-1.5"
        >
          <button
            type="button"
            data-no-hue-hover
            onClick={(e) => {
              e.stopPropagation();
              if (isPlaceholder) {
                setReplaceTarget({ type: 'add', projectId: item.projectId });
                setReplaceUrlInput('');
                setReplaceCaptionInput('');
                setReplaceMediaType('auto');
              } else {
                setReplaceTarget({
                  type: 'slide',
                  projectId: item.projectId,
                  slideId: slide.id,
                  caption: slide.caption,
                });
                const existingUrl = slide.videoSrc || slide.audioSrc || slide.src || slide.poster || '';
                setReplaceUrlInput(existingUrl.startsWith('blob:') ? '' : existingUrl);
                setReplaceCaptionInput(slide.caption || '');
                setReplaceMediaType(
                  slide.kind === 'video' || slide.kind === 'audio' || slide.kind === 'document'
                    ? slide.kind
                    : 'auto'
                );
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111111]/90 hover:bg-[#FFAE00] text-white hover:text-[#111111] text-[11px] font-semibold shadow-md backdrop-blur-xs border border-white/15 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{isPlaceholder ? 'Add Media' : 'Replace'}</span>
          </button>

          {!isPlaceholder && (
            <button
              type="button"
              data-no-hue-hover
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSlide(item.projectId, slide.id);
              }}
              aria-label={`Remove ${slide.caption}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-red-600/92 hover:bg-red-700 text-white text-[11px] font-semibold shadow-md backdrop-blur-xs border border-white/15 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Remove</span>
            </button>
          )}
        </div>

        {/* Editable Slide Caption Badge in Edit Mode */}
        {!isPlaceholder && (
          <div
            data-interactive-slide="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-3 left-3 z-30 max-w-[60%]"
          >
            <div className="px-2.5 py-1 rounded-full bg-[#111111]/88 text-white text-[11px] font-medium shadow-md backdrop-blur-xs border border-white/15">
              <CaseEditableText
                as="span"
                editMode={editMode}
                surface="dark"
                value={slide.caption}
                onChange={(next) => handleUpdateSlideCaption(item.projectId, slide.id, next)}
                placeholder="Slide caption..."
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  const designSystemCopy =
    activeProject?.designSystem ||
    `Set in Inter with disciplined hierarchy, pairing ${brand.name}'s signature palette with generous breathing room and 1px hairline structure.`;

  const showOverallBrief = activeProjectIndex === 0;
  const overallBriefCopy = brandProjects[0]?.brief || brand.summary;

  const renderAmberNarrative = () => (
    <div key={activeProject?.id || 'empty'} className="case-narrative-animate space-y-4">
      {editMode && activeProject && (
        <div className="space-y-1 pb-3 border-b border-white/45">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-white">
            Category Tab Name
          </h2>
          <CaseEditableText
            as="div"
            editMode={editMode}
            surface="amber"
            value={activeProject.tabLabel || activeProject.category}
            onChange={(next) =>
              onUpdateProjectText?.(activeProject.id, { tabLabel: next })
            }
            className="text-[13.5px] font-semibold text-[#111111]"
            placeholder="Category tab label..."
          />
        </div>
      )}

      {showOverallBrief && (
        <div className="space-y-1.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-white">
            Brief &amp; Challenge
          </h2>
          <CaseEditableText
            as="p"
            editMode={editMode}
            multiline
            surface="amber"
            value={overallBriefCopy}
            onChange={(next) => {
              const targetProj = brandProjects[0];
              if (targetProj) {
                onUpdateProjectText?.(targetProj.id, { brief: next });
              } else {
                onUpdateBrandText?.(brand.id, { summary: next });
              }
            }}
            className="text-[13.5px] text-[#111111] leading-relaxed"
            placeholder="Add brief & challenge..."
          />
        </div>
      )}

      <div className={`space-y-1.5 ${showOverallBrief ? 'pt-3.5 border-t border-white/45' : ''}`}>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-white">
          What I Did
        </h2>
        <CaseEditableText
          as="p"
          editMode={editMode}
          multiline
          surface="amber"
          value={activeProject?.whatWeDid || brand.summary}
          onChange={(next) => {
            if (activeProject) {
              onUpdateProjectText?.(activeProject.id, { whatWeDid: next });
            } else {
              onUpdateBrandText?.(brand.id, { summary: next });
            }
          }}
          className="text-[13.5px] text-[#111111] leading-relaxed"
          placeholder="Describe what was done..."
        />
      </div>

      <div className="space-y-2.5 pt-3.5 border-t border-white/45">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-white">
          Design System
        </h2>
        <CaseEditableText
          as="p"
          editMode={editMode}
          multiline
          surface="amber"
          value={designSystemCopy}
          onChange={(next) => {
            if (activeProject) {
              onUpdateProjectText?.(activeProject.id, { designSystem: next });
            }
          }}
          className="text-[13.5px] text-[#111111] leading-relaxed"
          placeholder="Describe the design system..."
        />
      </div>
    </div>
  );

  const caseIndexLabel = `Case Study / ${String(brandIndex + 1).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF9F6] text-[#111111] flex flex-col">
      {/* =====================================================================
          DESKTOP VIEWPORT (>= 900px):
          SINGLE-VIEWPORT ZERO-CONFUSION LAYOUT
          - Starts with full editorial header + work showcase preview
          - On scroll: heading tucks up cleanly, brand name settles smaller in top-left corner,
            and the full peaceful work showcase fills the screen.
          - Top-right: Iridescent HUE "Next Case Study" button with 4 floating HUE buttons on hover.
      ====================================================================== */}
      {isDesktopViewport && (
        <div
          ref={desktopContainerRef}
          className="flex flex-col flex-1 h-[100dvh] overflow-hidden"
        >
        {/* 1. Clean Top Bar (56px) */}
        <header className="relative h-[56px] shrink-0 bg-[#FAF9F6]/96 backdrop-blur-sm border-b border-[#E5E3DD] z-50 px-5 md:px-7 xl:px-10">
          <div className="h-full max-w-[1360px] mx-auto flex items-center justify-between gap-4">
            {/* Top-Left: All Work + Tucked Compact Brand Title */}
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                data-no-hue-hover
                onClick={onBackToWork}
                className="group inline-flex items-center gap-2 text-xs font-medium text-[#111111]/75 hover:text-[#111111] transition-colors cursor-pointer shrink-0"
              >
                <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
                <span>All Work</span>
              </button>

              {/* Compact Brand Name glides smoothly into top-left corner when heading tucks up */}
              <div
                className={`flex items-center gap-3 min-w-0 transition-all duration-[460ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  headerTucked
                    ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                    : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
                }`}
              >
                <span className="text-[#111111]/20">|</span>
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => setHeaderTucked(false)}
                  title="Show case study overview"
                  className="group inline-flex items-center gap-2 min-w-0 cursor-pointer py-1"
                >
                  <span className="text-[15px] font-bold tracking-[-0.03em] text-[#111111] truncate">
                    {brand.name}
                  </span>
                  <span className="text-[11px] font-medium text-[#5C5C58] truncate hidden lg:inline">
                    · {brand.industry}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5C5C58] group-hover:text-[#111111] transition-colors shrink-0" />
                </button>
              </div>
            </div>

            {/* Top-Right: Index and HUE "Previous One" + "Next One" Hover Cluster */}
            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className="font-medium text-[#5C5C58] tracking-tight tabular-nums">
                {caseIndexLabel}
              </span>

              {/* Outline "Previous One" Button + Floating Previous 4 Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setPrevMenuOpen(true);
                  setNextMenuOpen(false);
                }}
                onMouseLeave={() => setPrevMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setPrevMenuOpen(false);
                    onSelectBrand(prevBrand.id);
                  }}
                  className="btn-hue-outline relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-white text-[#111111] border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                >
                  <span aria-hidden="true">←</span>
                  <span>Previous One</span>
                </button>

                {/* Invisible hover bridge + 4 Floating Small Buttons */}
                <div
                  className={`absolute right-0 top-full pt-2.5 z-50 flex flex-col items-end gap-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    prevMenuOpen
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {prevFourBrands.map((entry, idx) => (
                    <button
                      key={entry.brand.id}
                      type="button"
                      onClick={() => {
                        setPrevMenuOpen(false);
                        onSelectBrand(entry.brand.id);
                      }}
                      style={{
                        transitionDelay: prevMenuOpen ? `${idx * 42}ms` : '0ms',
                        transform: prevMenuOpen
                          ? 'translate3d(0, 0, 0) scale(1)'
                          : 'translate3d(0, -8px, 0) scale(0.95)',
                      }}
                      className="btn-hue-outline inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] border-[#111111] text-[12px] font-semibold text-[#111111] shadow-[0_10px_24px_-8px_rgba(17,17,17,0.20)] whitespace-nowrap cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-x-0.5"
                    >
                      <span aria-hidden="true" className="text-[11px] opacity-60">
                        ←
                      </span>
                      <span>{entry.brand.name}</span>
                      <span className="text-[10.5px] font-semibold opacity-65 tabular-nums">
                        {String(entry.number).padStart(2, '0')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Solid Black "Next One" Button + Floating Next 4 Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setNextMenuOpen(true);
                  setPrevMenuOpen(false);
                }}
                onMouseLeave={() => setNextMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setNextMenuOpen(false);
                    onSelectBrand(nextBrand.id);
                  }}
                  className="btn-hue-dark relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                >
                  <span>Next One</span>
                  <span aria-hidden="true">→</span>
                </button>

                {/* Invisible hover bridge + 4 Floating Small Buttons */}
                <div
                  className={`absolute right-0 top-full pt-2.5 z-50 flex flex-col items-end gap-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    nextMenuOpen
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {nextFourBrands.map((entry, idx) => (
                    <button
                      key={entry.brand.id}
                      type="button"
                      onClick={() => {
                        setNextMenuOpen(false);
                        onSelectBrand(entry.brand.id);
                      }}
                      style={{
                        transitionDelay: nextMenuOpen ? `${idx * 42}ms` : '0ms',
                        transform: nextMenuOpen
                          ? 'translate3d(0, 0, 0) scale(1)'
                          : 'translate3d(0, -8px, 0) scale(0.95)',
                      }}
                      className="btn-hue-outline inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] border-[#111111] text-[12px] font-semibold text-[#111111] shadow-[0_10px_24px_-8px_rgba(17,17,17,0.20)] whitespace-nowrap cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-x-0.5"
                    >
                      <span className="text-[10.5px] font-semibold opacity-65 tabular-nums">
                        {String(entry.number).padStart(2, '0')}
                      </span>
                      <span>{entry.brand.name}</span>
                      <span aria-hidden="true" className="text-[11px] opacity-60">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Single-Viewport Responsive Container (Tablet / Laptop / Wide Desktop) */}
        <div className="flex flex-col flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-5 md:px-7 xl:px-10 pb-4">
          {/* 2A. Tuck-In Editorial Heading Section (Starts Open, Smoothly Folds Up on First Scroll) */}
          <div
            className={`shrink-0 grid transition-[grid-template-rows,opacity,transform] duration-[540ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              headerTucked
                ? 'grid-rows-[0fr] opacity-0 -translate-y-4 pointer-events-none'
                : 'grid-rows-[1fr] opacity-100 translate-y-0'
            }`}
          >
            <div className="overflow-hidden">
              <section className="py-4 lg:py-5 border-b border-[#E5E3DD] flex items-center justify-between gap-8 lg:gap-10">
                <div className="flex-1 min-w-0">
                  <div className="mb-1.5">
                    <CaseEditableText
                      as="p"
                      editMode={editMode}
                      surface="light"
                      value={brand.eyebrow || brand.industry}
                      onChange={(next) =>
                        onUpdateBrandText?.(brand.id, { eyebrow: next })
                      }
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5C58]"
                      placeholder="Eyebrow / Industry..."
                    />
                  </div>

                  <CaseEditableText
                    as="h1"
                    editMode={editMode}
                    surface="light"
                    value={brand.name}
                    onChange={(next) =>
                      onUpdateBrandText?.(brand.id, { name: next })
                    }
                    style={{
                      fontSize: 'clamp(2.1rem, 3vw, 2.85rem)',
                      lineHeight: 1.03,
                      letterSpacing: '-0.04em',
                    }}
                    className="font-bold text-[#111111]"
                    placeholder="Brand name..."
                  />

                  <CaseEditableText
                    as="p"
                    editMode={editMode}
                    multiline
                    surface="light"
                    value={brand.summary}
                    onChange={(next) =>
                      onUpdateBrandText?.(brand.id, { summary: next })
                    }
                    className="mt-2 text-[14.5px] text-[#5C5C58] font-normal leading-snug max-w-2xl"
                    placeholder="Brand summary..."
                  />

                  {/* Inline Metadata Row */}
                  <div className="mt-3.5 pt-2.5 border-t border-[#E5E3DD] flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-[#5C5C58]">Client</span>
                      <CaseEditableText
                        as="span"
                        editMode={editMode}
                        surface="light"
                        value={brand.name}
                        onChange={(next) =>
                          onUpdateBrandText?.(brand.id, { name: next })
                        }
                        className="font-medium text-[#111111]"
                      />
                    </div>
                    <span className="text-[#111111]/20">|</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#5C5C58]">Role</span>
                      <CaseEditableText
                        as="span"
                        editMode={editMode}
                        surface="light"
                        value={brand.role || 'Creative Director'}
                        onChange={(next) =>
                          onUpdateBrandText?.(brand.id, { role: next })
                        }
                        className="font-medium text-[#111111]"
                      />
                    </div>
                    <span className="text-[#111111]/20">|</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#5C5C58]">Deliverables</span>
                      <CaseEditableText
                        as="span"
                        editMode={editMode}
                        surface="light"
                        value={
                          brand.deliverables ||
                          brandProjects.map((p) => p.tabLabel || p.category).join(', ')
                        }
                        onChange={(next) =>
                          onUpdateBrandText?.(brand.id, { deliverables: next })
                        }
                        className="font-medium text-[#111111]"
                      />
                    </div>
                    {brand.liveUrl && (
                      <>
                        <span className="text-[#111111]/20">|</span>
                        {editMode ? (
                          <CaseEditableText
                            as="span"
                            editMode={editMode}
                            surface="light"
                            value={
                              brand.liveUrlLabel ||
                              brand.liveUrl.replace(/^https?:\/\//, '')
                            }
                            onChange={(next) =>
                              onUpdateBrandText?.(brand.id, { liveUrlLabel: next })
                            }
                            className="font-medium text-[#111111] underline decoration-[#FFAE00] decoration-2 underline-offset-4"
                          />
                        ) : (
                          <a
                            href={brand.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#111111] underline decoration-[#FFAE00] decoration-2 underline-offset-4 hover:text-[#4A0E78] transition-colors"
                          >
                            <span>
                              {brand.liveUrlLabel ||
                                brand.liveUrl.replace(/^https?:\/\//, '')}
                            </span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Right Column: Top Banner Image (4 rapid taps unlocks/locks page edit mode — no visible button!) */}
                <div
                  onClick={handleBannerTap}
                  className="group/banner relative shrink-0 w-[230px] lg:w-[270px] h-[135px] lg:h-[158px] rounded-[8px] overflow-hidden bg-white border border-[#E5E3DD]/75 select-none"
                >
                  <BrandHeaderMark brand={brand} />
                  {editMode && (
                    <button
                      type="button"
                      data-no-hue-hover
                      onClick={(e) => {
                        e.stopPropagation();
                        setReplaceTarget({ type: 'banner', brandId: brand.id });
                        const headerVal = brand.bannerImage || brand.headerImage || '';
                        setReplaceUrlInput(headerVal.startsWith('blob:') ? '' : headerVal);
                        setReplaceCaptionInput('');
                        setReplaceMediaType('auto');
                      }}
                      className="absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111111]/88 hover:bg-[#FFAE00] text-white hover:text-[#111111] text-[10.5px] font-semibold shadow-sm cursor-pointer transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Replace Banner</span>
                    </button>
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* 2B. Balanced Desktop Showcase (~870 x 680 px) & Responsive Tablet/Laptop Adjustment */}
          <div className="flex-1 min-h-0 flex flex-col justify-center pt-3.5 transition-all duration-[540ms] ease-[cubic-bezier(0.16,1,0.3,1)]">
            {editMode && (
              <div
                data-edit-toolbar="true"
                className="shrink-0 mb-2.5 px-3.5 py-1.5 rounded-[12px] bg-[#111111] text-white flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#FFAE00] shrink-0" />
                  <span className="font-semibold">Editing {brand.name}</span>
                  <span className="text-white/55 truncate hidden lg:inline">
                    {!authUser
                      ? 'Sign in to publish changes live'
                      : !isAdmin && !adminChecking
                      ? `Signed in as ${authUser.email}`
                      : 'Click any text to edit · Hit Save Live to publish'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {activeProject && (
                    <button
                      type="button"
                      data-no-hue-hover
                      onClick={() => {
                        setReplaceTarget({ type: 'add', projectId: activeProject.id });
                        setReplaceUrlInput('');
                        setReplaceCaptionInput('');
                        setReplaceMediaType('auto');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-white text-[11px] font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-3 h-3 text-[#FFAE00]" />
                      <span>Add Media</span>
                    </button>
                  )}

                  {!authUser ? (
                    <button
                      type="button"
                      data-no-hue-hover
                      onClick={() => onSignInGoogle?.().catch(() => showToast('Sign-in cancelled'))}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFAE00] text-[#111111] text-[11px] font-bold cursor-pointer"
                    >
                      <span>Sign in with Google</span>
                    </button>
                  ) : !adminChecking && !isAdmin ? (
                    <button
                      type="button"
                      data-no-hue-hover
                      onClick={() => onSignOutGoogle?.().catch(() => {})}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-white text-[11px] font-medium cursor-pointer"
                    >
                      <span>Switch account</span>
                    </button>
                  ) : !adminChecking ? (
                    <button
                      type="button"
                      data-no-hue-hover
                      disabled={savingLive}
                      onClick={handleSaveBrandLive}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFAE00] hover:bg-[#ffb924] disabled:opacity-50 text-[#111111] text-[11px] font-bold cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>{savingLive ? 'Saving…' : 'Save Live'}</span>
                    </button>
                  ) : null}

                  {!confirmResetBrand ? (
                    <button
                      type="button"
                      data-no-hue-hover
                      disabled={savingLive}
                      onClick={() => setConfirmResetBrand(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-white/85 text-[11px] font-medium cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={handleResetBrandLive}
                        className="px-2.5 py-1 rounded-full bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Confirm reset
                      </button>
                      <button
                        type="button"
                        data-no-hue-hover
                        onClick={() => setConfirmResetBrand(false)}
                        className="px-2 py-1 rounded-full bg-white/12 text-white/80 text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => {
                      setEditMode(false);
                      setConfirmResetBrand(false);
                      setReplaceTarget(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/16 hover:bg-white/26 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <span>Done</span>
                  </button>
                </div>
              </div>
            )}

            <main className="flex-1 min-h-0 w-full flex items-stretch gap-5 lg:gap-7 max-h-[680px]">
              {/* LEFT COLUMN: THE ONLY BOXED ELEMENT (#FFAE00, 16px radius, 100% matched height) */}
              <aside className="w-[285px] lg:w-[340px] xl:w-[380px] shrink-0 h-full bg-[#FFAE00] text-[#111111] rounded-[16px] p-5 lg:p-6 flex flex-col min-h-0 relative">
                {/* Draggable, Wheel-Scrollable Deliverable Pill Tabs (synced with right carousel) */}
                <div className="shrink-0 pb-3.5 border-b border-white/45">
                  <DeliverableTabStrip
                    projects={brandProjects}
                    activeProjectId={activeProject?.id || ''}
                    onSelectProject={selectDeliverableTab}
                  />
                </div>

                {/* Vertically Scrollable Narrative Pane */}
                <div className="relative flex-1 min-h-0 mt-4">
                  <div
                    ref={desktopAmberScrollRef}
                    onScroll={updateDesktopScrollCue}
                    className="h-full overflow-y-auto amber-scroll pr-2 pb-10 space-y-5"
                  >
                    {renderAmberNarrative()}
                  </div>

                  {/* Bottom Fade + Downward Chevron Cue when overflowing */}
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() =>
                      desktopAmberScrollRef.current?.scrollBy({ top: 150, behavior: 'smooth' })
                    }
                    aria-label="Scroll down for more"
                    className={`absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#FFAE00] via-[#FFAE00]/90 to-transparent flex items-end justify-center pb-0.5 transition-opacity duration-200 cursor-pointer ${
                      showScrollCue ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4 text-white animate-bounce" strokeWidth={2.2} />
                  </button>
                </div>
              </aside>

              {/* RIGHT COLUMN: DESKTOP WORK SHOWCASE BOX (flex-1, ~872 x 680 px on desktop) */}
              <section className="flex-1 min-w-0 h-full relative flex flex-col min-h-0 overflow-hidden">
                <div
                  ref={desktopViewportRef}
                  onPointerDown={onDesktopPointerDown}
                  onPointerMove={onDesktopPointerMove}
                  onPointerUp={onDesktopPointerUp}
                  onPointerCancel={onDesktopPointerUp}
                  className="relative flex-1 min-h-0 h-full overflow-hidden cursor-grab active:cursor-grabbing rounded-[16px] touch-none select-none"
                >
                  <div
                    ref={desktopTrackRef}
                    className={`flex h-full w-full will-change-transform ${
                      desktopDragging
                        ? ''
                        : 'transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                    }`}
                    style={{
                      transform: `translate3d(calc(-${currentSlide * 100}% + ${desktopDragPct}%), 0, 0)`,
                    }}
                  >
                    {flatSlides.map((item) => (
                      <div
                        key={item.slide.id}
                        className="w-full h-full shrink-0 flex items-center justify-center"
                      >
                        {renderSlideContent(item, false)}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </main>

            {/* Thin Line Carousel Seek Bar Indicator (Cleanly below the matched-height row) */}
            <div className="shrink-0 pt-3 flex items-center gap-5 lg:gap-7">
              <div className="w-[285px] lg:w-[340px] xl:w-[380px] shrink-0 flex items-center justify-between gap-3 min-w-0">
                {!headerTucked ? (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => setHeaderTucked(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C5C58] hover:text-[#111111] transition-colors cursor-pointer shrink-0"
                  >
                    <span>Scroll to focus showcase</span>
                    <ChevronDown className="w-3 h-3 text-[#FFAE00]" />
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-[#5C5C58] truncate">
                    {flatSlides[currentSlide]?.slide.caption}
                  </span>
                )}
                <span className="text-[11px] font-semibold text-[#111111]/65 tabular-nums shrink-0">
                  {String(currentSlide + 1).padStart(2, '0')} / {String(flatSlides.length).padStart(2, '0')}
                </span>
              </div>
              <div
                className="flex-1 min-w-0 flex items-center gap-1"
                role="tablist"
                aria-label="Carousel slide seek bar"
              >
                {flatSlides.map((item, idx) => {
                  const isActive = idx === currentSlide;
                  const isPassed = idx < currentSlide;
                  return (
                    <button
                      key={item.slide.id}
                      type="button"
                      data-no-hue-hover
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Slide ${idx + 1}: ${item.slide.caption}`}
                      onClick={() => goToSlide(idx, true)}
                      className="group flex-1 py-2 -my-1.5 flex items-center cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`block w-full h-[2px] rounded-full transition-all duration-300 ${
                          isActive
                            ? 'bg-[#111111] h-[2.5px]'
                            : isPassed
                            ? 'bg-[#FFAE00]/80 group-hover:bg-[#111111]/60'
                            : 'bg-[#111111]/14 group-hover:bg-[#111111]/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* =====================================================================
          MOBILE & PORTRAIT TABLET VIEWPORT (< 900px):
          - TOP PULL-DOWN CLIENT DRAWER (46px collapsed -> full client metadata)
          - CENTRAL FRAMELESS TINDER-STYLE SWIPEABLE VISUAL DECK
          - BOTTOM #FFAE00 PULL-UP SHEET (118px collapsed -> 76dvh expanded)
      ====================================================================== */}
      {!isDesktopViewport && (
        <div
          ref={mobileContainerRef}
          className="flex flex-col flex-1 h-[100dvh] min-h-0 relative overflow-hidden bg-[#FAF9F6]"
        >
        {/* 3A. TOP PULL-DOWN CLIENT DRAWER */}
        <div
          className="fixed top-0 left-0 right-0 z-30 bg-[#FAF9F6] border-b border-[#E5E3DD] rounded-b-[18px] flex flex-col transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: mobileTopExpanded ? 'translateY(0%)' : 'translateY(calc(-100% + 46px))',
          }}
        >
          {/* Expanded Client Details */}
          <div className="px-5 pt-4 pb-3 space-y-3">
            <div className="flex items-center justify-between text-[11px] text-[#5C5C58]">
              <button
                type="button"
                data-no-hue-hover
                onClick={onBackToWork}
                className="font-medium text-[#111111] cursor-pointer"
              >
                ← All Work
              </button>
              <span className="tabular-nums">{caseIndexLabel}</span>
            </div>

            <div className="flex items-start justify-between gap-3 pt-2 border-t border-[#E5E3DD]">
              <div className="min-w-0 flex-1">
                <CaseEditableText
                  as="p"
                  editMode={editMode}
                  surface="light"
                  value={brand.eyebrow || brand.industry}
                  onChange={(next) =>
                    onUpdateBrandText?.(brand.id, { eyebrow: next })
                  }
                  className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5C5C58]"
                />
                <CaseEditableText
                  as="p"
                  editMode={editMode}
                  multiline
                  surface="light"
                  value={brand.summary}
                  onChange={(next) =>
                    onUpdateBrandText?.(brand.id, { summary: next })
                  }
                  className="mt-1 text-xs text-[#111111]/85 leading-relaxed"
                />
              </div>
              <div
                onClick={handleBannerTap}
                className="relative w-20 h-12 rounded-[6px] overflow-hidden shrink-0 bg-white border border-[#E5E3DD]/75 select-none"
              >
                <BrandHeaderMark brand={brand} compact />
                {editMode && (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={(e) => {
                      e.stopPropagation();
                      setReplaceTarget({ type: 'banner', brandId: brand.id });
                      const headerVal = brand.bannerImage || brand.headerImage || '';
                      setReplaceUrlInput(headerVal.startsWith('blob:') ? '' : headerVal);
                      setReplaceCaptionInput('');
                      setReplaceMediaType('auto');
                    }}
                    aria-label="Replace top banner media"
                    className="absolute inset-0 bg-black/55 text-white flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2.5 border-t border-[#E5E3DD] text-[11px]">
              <div>
                <span className="text-[#5C5C58] block text-[10px]">Client</span>
                <CaseEditableText
                  as="span"
                  editMode={editMode}
                  surface="light"
                  value={brand.name}
                  onChange={(next) =>
                    onUpdateBrandText?.(brand.id, { name: next })
                  }
                  className="font-medium text-[#111111]"
                />
              </div>
              <div>
                <span className="text-[#5C5C58] block text-[10px]">Role</span>
                <CaseEditableText
                  as="span"
                  editMode={editMode}
                  surface="light"
                  value={brand.role || 'Creative Director'}
                  onChange={(next) =>
                    onUpdateBrandText?.(brand.id, { role: next })
                  }
                  className="font-medium text-[#111111]"
                />
              </div>
              <div className="col-span-2">
                <span className="text-[#5C5C58] block text-[10px]">Deliverables</span>
                <CaseEditableText
                  as="span"
                  editMode={editMode}
                  surface="light"
                  value={
                    brand.deliverables ||
                    brandProjects.map((p) => p.tabLabel || p.category).join(', ')
                  }
                  onChange={(next) =>
                    onUpdateBrandText?.(brand.id, { deliverables: next })
                  }
                  className="font-medium text-[#111111] block"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E3DD]">
              <button
                type="button"
                onClick={() => {
                  setMobileTopExpanded(false);
                  onSelectBrand(prevBrand.id);
                }}
                className="btn-hue-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white text-[#111111] border-[1.5px] border-[#111111] cursor-pointer"
              >
                <span aria-hidden="true">←</span>
                <span>Previous One</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileTopExpanded(false);
                  onSelectBrand(nextBrand.id);
                }}
                className="btn-hue-dark inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer"
              >
                <span>Next One</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Collapsed Visible Strip (46px): Quick Back + Project Name + Details + Home + Burger Menu */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Pull down for client details"
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('[data-back-btn="true"]')) return;
              mobileTopDragRef.current = { active: true, startY: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
              if (!mobileTopDragRef.current.active) return;
              if (Math.abs(e.clientY - mobileTopDragRef.current.startY) > 6) {
                mobileTopDragRef.current.moved = true;
              }
            }}
            onPointerUp={(e) => {
              if (!mobileTopDragRef.current.active) return;
              const dy = e.clientY - mobileTopDragRef.current.startY;
              const moved = mobileTopDragRef.current.moved;
              mobileTopDragRef.current.active = false;
              const nextState = !moved
                ? !mobileTopExpanded
                : mobileTopExpanded
                ? dy > -35
                : dy > 30;
              setMobileTopExpanded(nextState);
              if (nextState) {
                setMobileSheetExpanded(false);
                setMobileMenuOpen(false);
              }
            }}
            className="h-[46px] shrink-0 px-3 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing touch-none"
          >
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <button
                type="button"
                data-no-hue-hover
                data-back-btn="true"
                onClick={onBackToWork}
                aria-label="Back to All Work"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111]/80 active:bg-black/5 cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h1 className="text-[14px] font-bold tracking-tight text-[#111111] truncate">
                {brand.name}
              </h1>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <div className="flex items-center gap-0.5 text-[#5C5C58] pr-1">
                <span className="text-[10px] font-medium">Details</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    mobileTopExpanded ? 'rotate-180' : ''
                  }`}
                />
              </div>

              <button
                type="button"
                data-back-btn="true"
                onClick={() => {
                  setMobileMenuOpen(false);
                  (onGoHome || onBackToWork)();
                }}
                aria-label="Go to Home"
                className="btn-hue-dark w-8 h-8 rounded-full bg-[#111111] border-[1.5px] border-[#111111] flex items-center justify-center text-white cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-[#FFAE00]" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                data-back-btn="true"
                onClick={() => {
                  setMobileTopExpanded(false);
                  setMobileMenuOpen((prev) => !prev);
                }}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="btn-hue-outline w-8 h-8 rounded-full bg-white border-[1.5px] border-[#111111] flex items-center justify-center text-[#111111] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Phone Burger Dropdown Overlay inside Case Study */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed top-[52px] right-3 z-50 w-[212px] rounded-[18px] bg-white border border-[#E5E3DD] shadow-[0_20px_44px_-14px_rgba(17,17,17,0.24)] p-2 flex flex-col gap-1"
            >
              <button
                type="button"
                data-no-hue-hover
                onClick={() => {
                  setMobileMenuOpen(false);
                  (onGoHome || onBackToWork)();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[12px] text-[13.5px] font-semibold text-[#111111] active:bg-[#FAF9F6] text-left cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-[#FFAE00]" strokeWidth={2.2} />
                <span>Home</span>
              </button>
              <button
                type="button"
                data-no-hue-hover
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToWork();
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-[12px] text-[13.5px] font-semibold text-[#111111]/85 active:bg-[#FAF9F6] text-left cursor-pointer"
              >
                <span>All Work</span>
              </button>
              {onOpenAbout && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAbout();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-[12px] text-[13.5px] font-semibold text-[#111111]/85 active:bg-[#FAF9F6] text-left cursor-pointer"
                >
                  <span>HUE-man</span>
                </button>
              )}
              <div className="pt-1 mt-0.5 border-t border-[#E5E3DD] flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectBrand(prevBrand.id);
                    }}
                    className="btn-hue-outline flex-1 px-2.5 py-2 rounded-[10px] bg-white border-[1.5px] border-[#111111] text-[11.5px] font-semibold text-[#111111] text-center cursor-pointer"
                  >
                    ← Prev Brand
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectBrand(nextBrand.id);
                    }}
                    className="btn-hue-dark flex-1 px-2.5 py-2 rounded-[10px] bg-[#111111] border-[1.5px] border-[#111111] text-[11.5px] font-semibold text-white text-center cursor-pointer"
                  >
                    Next Brand →
                  </button>
                </div>
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenContact();
                    }}
                    className="btn-hue-dark w-full flex items-center justify-center px-3 py-2.5 rounded-[12px] text-[13.5px] font-semibold bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer mt-0.5"
                  >
                    Contact Us
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3B. CENTRAL FRAMELESS VISUAL SWIPE STAGE */}
        <div className="pt-[50px] pb-[122px] flex flex-col flex-1 min-h-0">
          {editMode && (
            <div
              data-edit-toolbar="true"
              className="shrink-0 mx-3 mt-1.5 px-3 py-1.5 rounded-[10px] bg-[#111111] text-white flex flex-wrap items-center justify-between gap-1.5 text-[11px]"
            >
              <span className="font-semibold truncate flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFAE00] shrink-0" />
                Editing
              </span>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {activeProject && (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => {
                      setReplaceTarget({ type: 'add', projectId: activeProject.id });
                      setReplaceUrlInput('');
                      setReplaceCaptionInput('');
                      setReplaceMediaType('auto');
                    }}
                    className="px-2 py-0.5 rounded-full bg-white/15 font-medium cursor-pointer"
                  >
                    + Media
                  </button>
                )}
                {!authUser ? (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => onSignInGoogle?.().catch(() => showToast('Sign-in cancelled'))}
                    className="px-2.5 py-0.5 rounded-full bg-[#FFAE00] text-[#111111] font-bold cursor-pointer"
                  >
                    Sign in
                  </button>
                ) : !adminChecking && !isAdmin ? (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => onSignOutGoogle?.().catch(() => {})}
                    className="px-2 py-0.5 rounded-full bg-white/12 text-white cursor-pointer"
                  >
                    Switch
                  </button>
                ) : !adminChecking ? (
                  <button
                    type="button"
                    data-no-hue-hover
                    disabled={savingLive}
                    onClick={handleSaveBrandLive}
                    className="px-2.5 py-0.5 rounded-full bg-[#FFAE00] disabled:opacity-50 text-[#111111] font-bold cursor-pointer"
                  >
                    {savingLive ? 'Saving…' : 'Save Live'}
                  </button>
                ) : null}
                {!confirmResetBrand ? (
                  <button
                    type="button"
                    data-no-hue-hover
                    disabled={savingLive}
                    onClick={() => setConfirmResetBrand(true)}
                    className="px-2 py-0.5 rounded-full bg-white/12 text-white/85 cursor-pointer"
                  >
                    Reset
                  </button>
                ) : (
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={handleResetBrandLive}
                    className="px-2 py-0.5 rounded-full bg-red-500 text-white font-bold cursor-pointer"
                  >
                    Confirm?
                  </button>
                )}
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => {
                    setEditMode(false);
                    setConfirmResetBrand(false);
                    setReplaceTarget(null);
                  }}
                  className="px-2 py-0.5 rounded-full bg-white/16 text-white font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Minimal Hairline Story Progress Ticks (Tap to jump) + Tiny 26x26px Arrows */}
          <div className="shrink-0 px-4 pt-2 flex items-center gap-3">
            <div className="flex-1 flex items-center gap-1.5" role="tablist" aria-label="Slide selector">
              {flatSlides.map((s, idx) => (
                <button
                  key={s.slide.id}
                  type="button"
                  data-no-hue-hover
                  role="tab"
                  aria-selected={idx === currentSlide}
                  aria-label={`Slide ${idx + 1}: ${s.slide.caption}`}
                  onClick={() => goToSlide(idx, true)}
                  className="flex-1 py-2 -my-1.5 flex items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`block w-full h-[2.5px] rounded-full transition-colors duration-200 ${
                      idx === currentSlide ? 'bg-[#111111]' : 'bg-[#111111]/18'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-no-hue-hover
                onClick={() => swipeMobileCard(-1)}
                aria-label="Previous visual"
                className="w-[26px] h-[26px] rounded-[6px] border border-[#E5E3DD] active:bg-[#111111] active:text-white flex items-center justify-center text-[#111111]/80 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                data-no-hue-hover
                onClick={() => swipeMobileCard(1)}
                aria-label="Next visual"
                className="w-[26px] h-[26px] rounded-[6px] border border-[#E5E3DD] active:bg-[#111111] active:text-white flex items-center justify-center text-[#111111]/80 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Windowed 3-Card Swipeable Deck (mounts max 3 slides on phone for snappy response; supports pinch-zoom & double-tap) */}
          <div className="relative flex-1 min-h-0 px-3 pt-2 pb-1 flex flex-col">
            <div
              ref={mobileDeckStageRef}
              onPointerDown={onMobileDeckPointerDown}
              onPointerMove={onMobileDeckPointerMove}
              onPointerUp={onMobileDeckPointerUp}
              onPointerCancel={onMobileDeckPointerUp}
              className="relative flex-1 w-full overflow-hidden touch-none"
            >
              {mobileZoomScale > 1.05 && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={(e) => {
                    e.stopPropagation();
                    resetMobileZoom(true);
                  }}
                  aria-label="Reset zoom"
                  className="absolute top-2.5 right-2.5 z-40 px-2.5 py-1 rounded-full bg-black/75 text-white text-[11px] font-semibold backdrop-blur-sm border border-white/15 shadow-sm cursor-pointer"
                >
                  {mobileZoomScale.toFixed(1)}× · Reset
                </button>
              )}
              {(() => {
                const total = flatSlides.length;
                if (total === 0) return null;
                const indicesToRender: number[] = [currentSlide];
                if (total > 1) indicesToRender.push((currentSlide + 1) % total);
                if (total > 2) indicesToRender.push((currentSlide - 1 + total) % total);

                return indicesToRender.map((idx) => {
                  const item = flatSlides[idx];
                  const isActive = idx === currentSlide;
                  const isNext = total > 1 && idx === (currentSlide + 1) % total;

                  let transform = 'translate3d(0, 12px, 0) scale(0.94)';
                  let opacity = 0;
                  let zIndex = 1;

                  if (isActive) {
                    zIndex = 20;
                    if (mobileThrowDir !== 0) {
                      const throwX = mobileThrowDir > 0 ? -120 : 120;
                      const tilt = mobileThrowDir > 0 ? -5 : 5;
                      transform = `translate3d(${throwX}%, 0, 0) rotate(${tilt}deg)`;
                      opacity = 0;
                    } else {
                      transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
                      opacity = 1;
                    }
                  } else if (isNext) {
                    zIndex = 10;
                    opacity = 0.42;
                    transform = 'translate3d(0, 8px, 0) scale(0.96)';
                  }

                  return (
                    <div
                      key={item.slide.id}
                      ref={isActive ? activeMobileCardRef : undefined}
                      style={{
                        transform,
                        opacity,
                        zIndex,
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                      className={`absolute inset-0 bg-[#FAF9F6] flex items-center justify-center p-1 select-none will-change-transform ${
                        isActive && mobileSwipeState === 'dragging'
                          ? ''
                          : 'transition-[transform,opacity] duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                      }`}
                    >
                      {renderSlideContent(item, true)}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>

        {/* 3C. BOTTOM #FFAE00 PULL-UP SHEET (118px collapsed -> 76dvh expanded) */}
        <div
          className="fixed left-0 right-0 bottom-0 z-30 h-[76dvh] rounded-t-[20px] bg-[#FFAE00] text-[#111111] flex flex-col transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform shadow-[0_-10px_30px_rgba(17,17,17,0.08)]"
          style={{
            transform: mobileSheetExpanded ? 'translateY(0%)' : 'translateY(calc(100% - 118px))',
          }}
        >
          {/* Drag Handle + Upward Chevron */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Pull up to read more"
            onPointerDown={(e) => {
              mobileSheetDragRef.current = { active: true, startY: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
              if (!mobileSheetDragRef.current.active) return;
              if (Math.abs(e.clientY - mobileSheetDragRef.current.startY) > 6) {
                mobileSheetDragRef.current.moved = true;
              }
            }}
            onPointerUp={(e) => {
              if (!mobileSheetDragRef.current.active) return;
              const dy = e.clientY - mobileSheetDragRef.current.startY;
              const moved = mobileSheetDragRef.current.moved;
              mobileSheetDragRef.current.active = false;
              const nextState = !moved
                ? !mobileSheetExpanded
                : mobileSheetExpanded
                ? dy < 55
                : dy < -35;
              setMobileSheetExpanded(nextState);
              if (nextState) setMobileTopExpanded(false);
            }}
            className="shrink-0 pt-2.5 pb-2 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none"
          >
            <ChevronUp
              className={`w-3.5 h-3.5 text-white mb-1 transition-transform duration-300 ${
                mobileSheetExpanded ? 'rotate-180' : ''
              }`}
              strokeWidth={2.3}
            />
            <span className="w-9 h-1 rounded-full bg-white/75" />
          </div>

          {/* Draggable & Controllable Deliverable Tabs */}
          <div className="shrink-0 px-4 pb-2">
            <DeliverableTabStrip
              projects={brandProjects}
              activeProjectId={activeProject?.id || ''}
              onSelectProject={selectDeliverableTab}
            />
          </div>

          {/* "Pull up to read more" Cue when collapsed */}
          {!mobileSheetExpanded && (
            <button
              type="button"
              data-no-hue-hover
              onClick={() => {
                setMobileSheetExpanded(true);
                setMobileTopExpanded(false);
              }}
              className="shrink-0 mx-4 py-1.5 border-t border-white/45 flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wide text-white cursor-pointer"
            >
              <span>Pull up to read more</span>
              <ChevronUp className="w-3 h-3" strokeWidth={2.2} />
            </button>
          )}

          {/* Scrollable Narrative Content */}
          <div
            ref={mobileAmberScrollRef}
            className={`flex-1 min-h-0 overflow-y-auto amber-scroll px-5 pt-3.5 pb-8 space-y-4 border-t border-white/45 transition-opacity duration-200 ${
              mobileSheetExpanded ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {renderAmberNarrative()}
          </div>
        </div>
        </div>
      )}

      {/* Fullscreen YouTube-style Popup Video Player */}
      <FullscreenVideoModal
        video={expandedVideo}
        onClose={() => setExpandedVideo(null)}
      />

      {/* Hidden File Input for Replacing / Adding Any Media Type while in 4-Tap Edit Mode */}
      <input
        ref={replaceFileInputRef}
        type="file"
        onChange={handleReplaceFileChange}
        className="hidden"
      />

      {/* Replace / Add Media Modal (ONLY opens from Edit Mode controls) */}
      {editMode && replaceTarget && (
        <div
          onClick={() => setReplaceTarget(null)}
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[16px] bg-white border border-[#E5E3DD] shadow-2xl p-5 space-y-4 text-[#111111]"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold tracking-tight">
                {replaceTarget.type === 'banner'
                  ? 'Replace Top Banner Media'
                  : replaceTarget.type === 'add'
                  ? 'Add New Media'
                  : 'Replace Media'}
              </h3>
              <button
                type="button"
                data-no-hue-hover
                onClick={() => setReplaceTarget(null)}
                aria-label="Close"
                className="w-7 h-7 rounded-full hover:bg-[#111111]/8 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {replaceTarget.type !== 'banner' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-[#5C5C58] block">
                  Caption (optional)
                </label>
                <input
                  type="text"
                  value={replaceCaptionInput}
                  onChange={(e) => setReplaceCaptionInput(e.target.value)}
                  placeholder="Enter slide title or caption..."
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E5E3DD] text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>
            )}

            <button
              type="button"
              disabled={replaceBusy}
              onClick={() => replaceFileInputRef.current?.click()}
              className="btn-hue-dark w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {replaceBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {replaceBusy
                  ? 'Saving media…'
                  : 'Upload Media from Device (Image, Video, Audio, PDF...)'}
              </span>
            </button>

            <div className="pt-2 border-t border-[#E5E3DD] space-y-2.5">
              <label className="text-[11px] font-medium text-[#5C5C58] flex items-center gap-1.5">
                <Link2 className="w-3 h-3" />
                <span>Or paste a media URL</span>
              </label>
              {replaceTarget.type !== 'banner' && (
                <div className="flex flex-wrap items-center gap-1">
                  {(['auto', 'image', 'video', 'audio', 'document'] as const).map((kindOpt) => (
                    <button
                      key={kindOpt}
                      type="button"
                      data-no-hue-hover
                      onClick={() => setReplaceMediaType(kindOpt)}
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold capitalize transition-colors cursor-pointer ${
                        replaceMediaType === kindOpt
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F2F0EB] text-[#5C5C58] hover:text-[#111111]'
                      }`}
                    >
                      {kindOpt === 'document' ? 'File/PDF' : kindOpt}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={replaceUrlInput}
                  onChange={(e) => setReplaceUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-[8px] border border-[#E5E3DD] text-xs focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  disabled={!replaceUrlInput.trim()}
                  onClick={() => applyReplacementSrc(replaceUrlInput)}
                  className="btn-hue-dark px-4 py-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      <div
        className={`fixed top-14 left-1/2 -translate-x-1/2 z-[80] pointer-events-none transition-all duration-200 bg-[#111111] text-white text-xs font-medium px-3.5 py-1.5 rounded-full ${
          toastMsg ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMsg || 'Copied'}
      </div>
    </div>
  );
};
