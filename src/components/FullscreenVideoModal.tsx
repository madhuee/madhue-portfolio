import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Film, Loader2, Maximize, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

export interface ExpandedVideoData {
  videoSrc: string;
  poster?: string;
  caption: string;
  brandName?: string;
  initialTime?: number;
}

interface FullscreenVideoModalProps {
  video: ExpandedVideoData | null;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * YouTube-style fullscreen popup video player:
 * - Zero backdrop-blur for 60fps phone GPU decoding
 * - Autoplays cleanly with sound toggle, interactive seek bar, and exit button
 */
export const FullscreenVideoModal: React.FC<FullscreenVideoModalProps> = ({ video, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const appliedInitialTimeRef = useRef(false);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  useEffect(() => {
    appliedInitialTimeRef.current = false;
    setPlaying(true);
    setMuted(false);
    setBuffering(true);
    setLoadError(false);
    setCurrentTime(video?.initialTime || 0);
    setDuration(0);
  }, [video?.videoSrc]);

  const startPlayback = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (!appliedInitialTimeRef.current && video?.initialTime && video.initialTime > 0) {
      try {
        v.currentTime = video.initialTime;
        appliedInitialTimeRef.current = true;
      } catch {
        // Ignore if metadata isn't ready yet; onLoadedMetadata handles it
      }
    }
    const p = v.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setPlaying(true);
        setBuffering(false);
        setLoadError(false);
      }).catch(() => {
        // Fallback to muted autoplay if browser policy requires mute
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
  }, [video?.initialTime]);

  useEffect(() => {
    if (!video) return;
    startPlayback();
  }, [video, startPlayback]);

  useEffect(() => {
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        const v = videoRef.current;
        if (v) {
          if (v.paused) {
            v.play().then(() => setPlaying(true)).catch(() => {});
          } else {
            v.pause();
            setPlaying(false);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [video, onClose]);

  if (!video) return null;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => {
          setPlaying(true);
          setBuffering(false);
        })
        .catch(() => startPlayback());
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    const nextMuted = !muted;
    if (v) v.muted = nextMuted;
    setMuted(nextMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    const nextTime = Number(e.target.value);
    if (v && Number.isFinite(nextTime)) {
      v.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const toggleNativeFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const handleClosePopup = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen video player: ${video.caption}`}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[100] bg-[#08080A] text-white flex flex-col select-none touch-none"
    >
      {/* Top YouTube-style Title & Close Bar */}
      <div className="shrink-0 h-[54px] px-3.5 sm:px-6 flex items-center justify-between gap-3 border-b border-white/10 bg-[#0D0D10]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-full bg-white/10 text-[#FFAE00] flex items-center justify-center shrink-0">
            <Film className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            {video.brandName && (
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55 truncate">
                {video.brandName}
              </span>
            )}
            <p className="text-[12.5px] sm:text-[14px] font-semibold text-white truncate">
              {video.caption}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClosePopup}
          aria-label="Close fullscreen video player"
          className="btn-hue-outline-dark inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-[12px] font-semibold border-[1.5px] border-white/55 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
          <span>Close</span>
        </button>
      </div>

      {/* Main Centered Full-Stage Video Canvas */}
      <div
        onClick={togglePlay}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center bg-[#08080A] p-1 sm:p-5 cursor-pointer"
      >
        <video
          ref={videoRef}
          src={video.videoSrc}
          poster={video.poster}
          autoPlay
          playsInline
          loop
          muted={muted}
          preload="auto"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
            if (!appliedInitialTimeRef.current && video.initialTime && video.initialTime > 0) {
              e.currentTarget.currentTime = video.initialTime;
              appliedInitialTimeRef.current = true;
            }
          }}
          onLoadedData={() => {
            setBuffering(false);
            if (videoRef.current?.paused) startPlayback();
          }}
          onCanPlay={() => {
            setBuffering(false);
            if (videoRef.current?.paused) startPlayback();
          }}
          onWaiting={() => setBuffering(true)}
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
          className="w-full h-full object-contain"
        />

        {/* Center Play indicator when paused */}
        {!playing && !buffering && !loadError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-black/75 border border-white/25 flex items-center justify-center text-white">
              <Play className="w-7 h-7 ml-1" />
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {buffering && !loadError && (
          <div className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/80 border border-white/15 text-[11px] font-medium text-white">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFAE00]" />
            <span>Loading video…</span>
          </div>
        )}

        {/* Error recovery */}
        {loadError && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center gap-3 p-6 text-center"
          >
            <p className="text-xs font-medium text-white/85 max-w-xs">
              Playback was interrupted. Tap below to retry.
            </p>
            <button
              type="button"
              onClick={() => {
                setLoadError(false);
                setBuffering(true);
                videoRef.current?.load();
                startPlayback();
              }}
              className="btn-hue-dark inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] border-[1.5px] border-white/60 text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Playback</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom YouTube-Style Timeline & Controls */}
      <div className="shrink-0 bg-[#0D0D10] border-t border-white/10 px-4 sm:px-6 pt-3 pb-4 sm:pb-5 flex flex-col gap-2.5">
        <div className="relative flex items-center gap-3 group/fsseek">
          <div className="relative flex-1 h-5 flex items-center">
            <div className="w-full h-[4px] group-hover/fsseek:h-[6px] transition-all rounded-full bg-white/25 overflow-hidden">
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
              aria-label="Fullscreen video timeline"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <span className="text-[11px] font-medium text-white/85 tabular-nums shrink-0">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause fullscreen video' : 'Play fullscreen video'}
              className="btn-hue-outline-dark w-9 h-9 rounded-full text-white flex items-center justify-center border-[1.5px] border-white/55 cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute fullscreen video' : 'Mute fullscreen video'}
              className="btn-hue-outline-dark w-9 h-9 rounded-full text-white flex items-center justify-center border-[1.5px] border-white/55 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <button
                type="button"
                onClick={toggleNativeFullscreen}
                aria-label={isNativeFullscreen ? 'Exit system fullscreen' : 'Enter system fullscreen'}
                className="btn-hue-outline-dark hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-[11.5px] font-semibold border-[1.5px] border-white/55 cursor-pointer"
              >
                <Maximize className="w-3.5 h-3.5" />
                <span>{isNativeFullscreen ? 'Window' : 'System Fullscreen'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClosePopup}
              aria-label="Minimize video player"
              className="btn-hue-dark inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] border-[1.5px] border-white/60 text-white text-[11.5px] font-semibold cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Minimize</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
