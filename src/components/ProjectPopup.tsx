import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink, ImagePlus, X } from 'lucide-react';
import { BRANDS } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';
import { SlideVisual } from './SlideVisual';

interface ProjectPopupProps {
  project: ProjectItem | null;
  fromMode: 'brand' | 'category';
  onClose: () => void;
  onJumpToBrand: (brandId: string) => void;
  onEditProjectMedia: (projectId: string) => void;
}

export const ProjectPopup: React.FC<ProjectPopupProps> = ({
  project,
  fromMode,
  onClose,
  onJumpToBrand,
  onEditProjectMedia,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartXRef = useRef<number | null>(null);

  const slides = project?.media.length
    ? project.media
    : project
    ? [{ id: `${project.id}-default`, caption: project.title }]
    : [];

  useEffect(() => {
    setSlideIdx(0);
    setDirection(1);
  }, [project?.id]);

  // Clamp if user deleted a slide while viewing
  useEffect(() => {
    if (slides.length > 0 && slideIdx >= slides.length) {
      setSlideIdx(slides.length - 1);
    }
  }, [slides.length, slideIdx]);

  const goSlide = (nextIdx: number) => {
    if (slides.length <= 1) return;
    setDirection(nextIdx > slideIdx ? 1 : -1);
    setSlideIdx((nextIdx + slides.length) % slides.length);
  };

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goSlide(slideIdx + 1);
      else if (e.key === 'ArrowLeft') goSlide(slideIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const brand = project ? BRANDS.find((b) => b.id === project.brandId) : null;
  const brandName = brand?.name ?? '';
  const currentSlide = slides[slideIdx];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="projTitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[120] bg-[#111111]/58 backdrop-blur-md flex items-start justify-center overflow-y-auto px-3 sm:px-4 py-[clamp(14px,3.5vh,48px)] cursor-pointer"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.985 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-[min(880px,100%)] my-auto bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-11 shadow-[0_32px_90px_rgba(0,0,0,0.28)] cursor-default relative"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap mb-3.5 sm:mb-4">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap min-w-0">
                <span className="text-[11.5px] sm:text-xs font-semibold text-[#4A0E78] truncate">
                  {brandName} · {project.category}
                </span>
                <span className="hidden sm:inline font-hand text-[20px] font-bold text-[#5f646d]">
                  case study ↓
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditProjectMedia(project.id)}
                  className="btn-hue-dark inline-flex items-center gap-1.5 border-[1.5px] border-[#111111] bg-[#111111] text-white text-[12px] sm:text-[12.5px] font-semibold px-3 sm:px-3.5 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>
                    <span className="hidden sm:inline">Add / Replace </span>Images
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project pop-up"
                  className="btn-hue-outline inline-flex items-center gap-1 border-[1.5px] border-[#111111] bg-white text-[#111111] text-[12px] sm:text-[13px] font-semibold px-3 sm:px-3.5 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Framed 16:9 Carousel with horizontal touch swipe support */}
            <div
              onTouchStart={(e) => {
                if (e.touches.length === 1) touchStartXRef.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null || e.changedTouches.length !== 1) return;
                const dx = touchStartXRef.current - e.changedTouches[0].clientX;
                touchStartXRef.current = null;
                if (Math.abs(dx) > 36) goSlide(slideIdx + (dx > 0 ? 1 : -1));
              }}
              className="relative w-full aspect-video max-h-[450px] rounded-xl sm:rounded-2xl bg-[#141418] overflow-hidden select-none shadow-[0_12px_32px_rgba(17,17,17,0.08)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {currentSlide && (
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, x: direction * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -direction * 24 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    {currentSlide.kind === 'video' && currentSlide.videoSrc ? (
                      <video
                        key={currentSlide.videoSrc}
                        src={currentSlide.videoSrc}
                        poster={currentSlide.poster || currentSlide.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-full object-contain bg-[#0E0E11]"
                      />
                    ) : currentSlide.kind === 'video-group' && currentSlide.videos?.length ? (
                      <video
                        key={currentSlide.videos[0].videoSrc}
                        src={currentSlide.videos[0].videoSrc}
                        poster={currentSlide.videos[0].poster}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-full object-contain bg-[#0E0E11]"
                      />
                    ) : (
                      <SlideVisual
                        brandName={brandName}
                        category={project.category}
                        slide={currentSlide}
                        index={slideIdx}
                        compact={false}
                        fitMode="contain"
                        adaptBackground
                        swatches={project.swatches || brand?.swatches}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => goSlide(slideIdx - 1)}
                    aria-label="Previous image"
                    className="absolute left-2 sm:left-3.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/92 text-[#111111] grid place-items-center shadow-md cursor-pointer hover:scale-105"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => goSlide(slideIdx + 1)}
                    aria-label="Next image"
                    className="absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/92 text-[#111111] grid place-items-center shadow-md cursor-pointer hover:scale-105"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </>
              )}

              {/* Carousel Scrim Footer */}
              <div className="absolute inset-x-0 bottom-0 z-10 px-3.5 sm:px-5 pt-6 sm:pt-7 pb-2.5 sm:pb-3.5 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-between gap-2.5 sm:gap-3 text-white">
                <span className="text-[12px] sm:text-[13px] font-medium truncate">
                  {currentSlide?.caption || project.title}
                </span>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="text-[11px] sm:text-xs font-semibold tabular-nums opacity-90">
                    {String(slideIdx + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                  {slides.length > 1 && (
                    <div className="hidden sm:flex gap-1.5">
                      {slides.map((s, i) => (
                        <button
                          key={s.id}
                          type="button"
                          data-no-hue-hover
                          onClick={() => goSlide(i)}
                          aria-label={`Go to slide ${i + 1}`}
                          className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                            i === slideIdx
                              ? 'w-5 bg-[#FACC15]'
                              : 'w-2 bg-white/45 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Editorial Body */}
            <div className="pt-5 sm:pt-7 px-0.5 sm:px-1 flex flex-col gap-5 sm:gap-6">
              <div className="flex flex-col gap-3 pb-5 sm:pb-6 border-b border-[#111111]/10">
                <div className="relative inline-block self-start">
                  <h2
                    id="projTitle"
                    className="text-[clamp(20px,2.6vw,32px)] font-bold tracking-tight leading-tight text-[#111111] mb-1"
                  >
                    {project.title}
                  </h2>
                  <svg
                    className="absolute -left-1 -bottom-2 w-[140px] h-[14px] pointer-events-none"
                    viewBox="0 0 140 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 8 C32 2, 68 13, 138 5"
                      stroke="#FACC15"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 mt-2">
                  {project.link ? (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-hue-dark inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] whitespace-nowrap"
                    >
                      <span>View Live Case Study</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-[#5f646d]">External case study link coming soon</span>
                  )}

                  {fromMode === 'category' && brand && (
                    <button
                      type="button"
                      onClick={() => onJumpToBrand(brand.id)}
                      className="btn-hue-outline inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-full bg-white text-[#111111] border-[1.5px] border-[#111111] cursor-pointer whitespace-nowrap"
                    >
                      All {brand.name} Work →
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 sm:gap-2 pb-5 sm:pb-6 border-b border-[#111111]/10">
                <div className="text-[11.5px] sm:text-[12px] font-bold tracking-wide text-[#4A0E78]">
                  What the brief was
                </div>
                <p className="text-[14px] sm:text-[15.5px] leading-[1.65] sm:leading-[1.7] text-[#111111] max-w-[68ch]">
                  {project.brief}
                </p>
              </div>

              <div className="flex flex-col gap-1.5 sm:gap-2 pb-5 sm:pb-6 border-b border-[#111111]/10">
                <div className="text-[11.5px] sm:text-[12px] font-bold tracking-wide text-[#4A0E78]">
                  What we did
                </div>
                <p className="text-[14px] sm:text-[15.5px] leading-[1.65] sm:leading-[1.7] text-[#111111] max-w-[68ch]">
                  {project.whatWeDid}
                </p>
              </div>

              <div className="flex flex-col gap-1.5 sm:gap-2 pb-5 sm:pb-6 border-b border-[#111111]/10">
                <div className="text-[11.5px] sm:text-[12px] font-bold tracking-wide text-[#4A0E78]">
                  Scope of work
                </div>
                <p className="text-[14px] sm:text-[15.5px] leading-[1.65] sm:leading-[1.7] text-[#111111] max-w-[68ch]">
                  {project.scope}
                </p>
              </div>

              <div className="flex flex-col gap-1.5 sm:gap-2">
                <div className="text-[11.5px] sm:text-[12px] font-bold tracking-wide text-[#4A0E78]">
                  Disciplines
                </div>
                <div className="text-[13px] sm:text-sm text-[#5f646d] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {project.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
