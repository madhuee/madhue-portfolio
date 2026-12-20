import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ActivePageView } from './TopRightNav';

interface ScrollReminderPopupProps {
  activeView: ActivePageView;
  hasScrolledShowcase?: boolean;
  disabled?: boolean;
  onTriggerScroll: () => void;
}

const IDLE_TIMEOUT_MS = 10000;

// Precompute a crisp 16-point starburst polygon (wide cozy inner core, playful spiked rim)
const STARBURST_POINTS = Array.from({ length: 32 }, (_, i) => {
  const angle = (i * Math.PI) / 16 - Math.PI / 2;
  const r = i % 2 === 0 ? 96 : 76;
  const x = (100 + Math.cos(angle) * r).toFixed(2);
  const y = (100 + Math.sin(angle) * r).toFixed(2);
  return `${x},${y}`;
}).join(' ');

/**
 * Small, playful multi-pointed yellow star sticky-note that pops up after 10 seconds
 * without scrolling—strictly on the Work Listing and Case Study pages.
 */
export const ScrollReminderPopup: React.FC<ScrollReminderPopupProps> = ({
  activeView,
  hasScrolledShowcase = false,
  disabled = false,
  onTriggerScroll,
}) => {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const isEligibleView =
    !disabled && !hasScrolledShowcase && (activeView === 'work' || activeView === 'case-study');

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleIdleTimer = useCallback(() => {
    clearTimer();
    if (!isEligibleView || dismissed) return;
    timerRef.current = window.setTimeout(() => {
      setVisible(true);
    }, IDLE_TIMEOUT_MS);
  }, [clearTimer, dismissed, isEligibleView]);

  useEffect(() => {
    if (!isEligibleView || dismissed) {
      setVisible(false);
      clearTimer();
      return;
    }

    const handleScrollActivity = () => {
      setVisible(false);
      scheduleIdleTimer();
    };

    scheduleIdleTimer();

    window.addEventListener('wheel', handleScrollActivity, { passive: true });
    window.addEventListener('touchmove', handleScrollActivity, { passive: true });
    window.addEventListener('scroll', handleScrollActivity, { passive: true, capture: true });
    window.addEventListener('hue:activity', handleScrollActivity);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' '
      ) {
        handleScrollActivity();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimer();
      window.removeEventListener('wheel', handleScrollActivity);
      window.removeEventListener('touchmove', handleScrollActivity);
      window.removeEventListener('scroll', handleScrollActivity, { capture: true });
      window.removeEventListener('hue:activity', handleScrollActivity);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeView, clearTimer, dismissed, isEligibleView, scheduleIdleTimer]);

  if (!visible || dismissed || !isEligibleView) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[75] flex items-center justify-center px-5"
    >
      <div className="idle-nudge-pop pointer-events-auto relative">
        {/* Small Top-Right Close Button (×) */}
        <button
          type="button"
          data-no-hue-hover
          onClick={(e) => {
            e.stopPropagation();
            setVisible(false);
            setDismissed(true);
          }}
          aria-label="Close scroll reminder"
          title="Dismiss"
          className="absolute top-1 right-1 z-20 w-6 h-6 rounded-full bg-[#111111] text-white hover:bg-[#333333] border-[1.5px] border-white shadow-md flex items-center justify-center transition-transform duration-150 hover:scale-110 cursor-pointer"
        >
          <X className="w-3 h-3" strokeWidth={2.5} />
        </button>

        {/* Compact Multi-Pointed Rotating Yellow Starburst with Handwritten Reminder Inside */}
        <button
          type="button"
          data-no-hue-hover
          onClick={() => {
            setVisible(false);
            onTriggerScroll();
            scheduleIdleTimer();
          }}
          className="group relative w-[148px] h-[148px] sm:w-[164px] sm:h-[164px] flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-[1.05] focus:outline-none drop-shadow-[0_14px_28px_rgba(17,17,17,0.20)]"
        >
          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="star-spin-slow absolute inset-0 w-full h-full"
          >
            <polygon
              points={STARBURST_POINTS}
              fill="#FFD400"
              stroke="#111111"
              strokeOpacity="0.16"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative z-10 -rotate-[4deg] px-4 flex flex-col items-center text-center select-none pointer-events-none">
            <span className="font-hand text-[18px] sm:text-[20px] font-bold text-[#111111] leading-[0.95]">
              hey, did you
              <br />
              forget to scroll?
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="animate-nudge-bob mt-1 text-[#111111]"
            >
              <path
                d="M12 4 C11 10, 13 14, 12 20 M7 15 L12 21 L17 15"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
};
