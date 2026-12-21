import React, { useEffect, useState } from 'react';
import { Briefcase, Home, Menu, X } from 'lucide-react';
import { useViewportLayout } from '../utils/viewport';

export type ActivePageView = 'stage' | 'work' | 'case-study' | 'about' | 'contact';

interface TopRightNavProps {
  activeView: ActivePageView;
  activeStop: number;
  onGoHome: () => void;
  onOpenWork: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

/**
 * Top navigation bar:
 * - Landscape tablets & Desktop: clean 3-button corner nav (Work, HUE-man, Contact Us)
 * - Phones & Portrait tablets: crisp Work/Home pill + compact Burger Menu
 */
export const TopRightNav: React.FC<TopRightNavProps> = ({
  activeView,
  activeStop,
  onGoHome,
  onOpenWork,
  onOpenAbout,
  onOpenContact,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isVertical, isPortraitTablet } = useViewportLayout();

  const isHomeActive = activeView === 'stage' && activeStop === 0;
  const isWorkActive = activeView === 'work';
  const isAboutActive = activeView === 'about';
  const isContactActive = activeView === 'contact' || (activeView === 'stage' && activeStop === 3);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeView, activeStop, isVertical]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  if (!isVertical) {
    return (
      <nav
        aria-label="Primary navigation"
        className="fixed top-5 right-7 lg:top-6 lg:right-9 z-[60] flex items-center gap-2.5"
      >
        <button
          type="button"
          data-no-hue-hover
          onClick={onOpenWork}
          aria-current={isWorkActive ? 'page' : undefined}
          className={`px-3.5 py-2.5 rounded-full text-[13.5px] font-semibold tracking-[-0.015em] transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
            isWorkActive
              ? 'text-[#111111] underline underline-offset-4 decoration-2 decoration-[#FFAE00]'
              : 'text-[#111111]/75 hover:text-[#111111] bg-transparent'
          }`}
        >
          Work
        </button>

        <button
          type="button"
          data-no-hue-hover
          onClick={onOpenAbout}
          aria-current={isAboutActive ? 'page' : undefined}
          className={`px-3.5 py-2.5 rounded-full text-[13.5px] font-semibold tracking-[-0.015em] transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
            isAboutActive
              ? 'text-[#111111] underline underline-offset-4 decoration-2 decoration-[#FFAE00]'
              : 'text-[#111111]/75 hover:text-[#111111] bg-transparent'
          }`}
        >
          HUE-man
        </button>

        <button
          type="button"
          onClick={onOpenContact}
          aria-current={isContactActive ? 'page' : undefined}
          className="btn-hue-dark inline-flex items-center px-4.5 py-2.5 rounded-full text-[13.5px] font-semibold tracking-[-0.015em] bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap hover:-translate-y-0.5 touch-manipulation"
        >
          Contact Us
        </button>
      </nav>
    );
  }

  return (
    <>
      {/* Phones & Portrait Tablets: Direct Work Pill on Homepage / Home Pill on Inside Pages + Clean Burger Menu Trigger */}
      <nav
        aria-label="Mobile navigation"
        className={`fixed z-[60] flex items-center ${
          isPortraitTablet ? 'top-5 right-6 gap-2.5' : 'top-3 right-3.5 gap-1.5'
        }`}
      >
        {activeView === 'stage' ? (
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenWork();
            }}
            aria-label="Go to Work"
            className={`btn-hue-dark inline-flex items-center gap-1.5 rounded-full bg-[#111111] border-[1.5px] border-[#111111] font-semibold text-white shadow-[0_6px_18px_-8px_rgba(17,17,17,0.24)] cursor-pointer touch-manipulation ${
              isPortraitTablet ? 'px-4 py-2 text-[13.5px]' : 'px-3 py-1.5 text-[12px]'
            }`}
          >
            <Briefcase
              className={`${isPortraitTablet ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-[#FFAE00]`}
              strokeWidth={2.2}
            />
            <span>Work</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onGoHome();
            }}
            aria-label="Go to Home"
            className={`btn-hue-dark inline-flex items-center gap-1.5 rounded-full bg-[#111111] border-[1.5px] border-[#111111] font-semibold text-white shadow-[0_6px_18px_-8px_rgba(17,17,17,0.24)] cursor-pointer touch-manipulation ${
              isPortraitTablet ? 'px-4 py-2 text-[13.5px]' : 'px-3 py-1.5 text-[12px]'
            }`}
          >
            <Home
              className={`${isPortraitTablet ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-[#FFAE00]`}
              strokeWidth={2.2}
            />
            <span>Home</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`btn-hue-outline inline-flex items-center gap-1.5 rounded-full bg-white border-[1.5px] border-[#111111] font-semibold text-[#111111] shadow-[0_6px_18px_-8px_rgba(17,17,17,0.16)] cursor-pointer touch-manipulation ${
            isPortraitTablet ? 'px-4 py-2 text-[13.5px]' : 'px-3 py-1.5 text-[12px]'
          }`}
        >
          {menuOpen ? (
            <X className={isPortraitTablet ? 'w-4.5 h-4.5' : 'w-4 h-4'} />
          ) : (
            <Menu className={isPortraitTablet ? 'w-4.5 h-4.5' : 'w-4 h-4'} />
          )}
          <span>Menu</span>
        </button>
      </nav>

      {/* Dropdown Overlay & Menu Panel */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[58]"
          onClick={() => setMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`fixed z-[62] rounded-[18px] bg-white border border-[#E5E3DD] shadow-[0_20px_44px_-14px_rgba(17,17,17,0.24)] p-2 flex flex-col gap-1 ${
              isPortraitTablet ? 'top-[68px] right-6 w-[228px]' : 'top-[54px] right-3.5 w-[196px]'
            }`}
          >
            <button
              type="button"
              data-no-hue-hover
              onClick={() => {
                setMenuOpen(false);
                onGoHome();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[12px] font-semibold text-left transition-colors cursor-pointer touch-manipulation ${
                isPortraitTablet ? 'text-[14.5px] py-3' : 'text-[13.5px]'
              } ${
                isHomeActive
                  ? 'bg-[#FAF9F6] text-[#111111]'
                  : 'text-[#111111]/85 active:bg-[#FAF9F6]'
              }`}
            >
              <span>Home</span>
              {isHomeActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FFAE00]" />}
            </button>

            <button
              type="button"
              data-no-hue-hover
              onClick={() => {
                setMenuOpen(false);
                onOpenWork();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[12px] font-semibold text-left transition-colors cursor-pointer touch-manipulation ${
                isPortraitTablet ? 'text-[14.5px] py-3' : 'text-[13.5px]'
              } ${
                isWorkActive
                  ? 'bg-[#FAF9F6] text-[#111111]'
                  : 'text-[#111111]/85 active:bg-[#FAF9F6]'
              }`}
            >
              <span>Work</span>
              {isWorkActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FFAE00]" />}
            </button>

            <button
              type="button"
              data-no-hue-hover
              onClick={() => {
                setMenuOpen(false);
                onOpenAbout();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[12px] font-semibold text-left transition-colors cursor-pointer touch-manipulation ${
                isPortraitTablet ? 'text-[14.5px] py-3' : 'text-[13.5px]'
              } ${
                isAboutActive
                  ? 'bg-[#FAF9F6] text-[#111111]'
                  : 'text-[#111111]/85 active:bg-[#FAF9F6]'
              }`}
            >
              <span>HUE-man</span>
              {isAboutActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FFAE00]" />}
            </button>

            <div className="pt-1 mt-0.5 border-t border-[#E5E3DD]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenContact();
                }}
                className={`btn-hue-dark w-full flex items-center justify-center px-3.5 rounded-[12px] font-semibold bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer touch-manipulation ${
                  isPortraitTablet ? 'text-[14.5px] py-3' : 'text-[13.5px] py-2.5'
                }`}
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

