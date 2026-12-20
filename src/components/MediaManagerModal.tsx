import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BRANDS,
  CATEGORIES,
  DEFAULT_CATEGORY_VISUALS,
  DEFAULT_ORBIT_FRAMES,
  ORBIT_DEGREES,
  PORTFOLIO_PROJECTS,
} from '../data/portfolioData';
import { fileToDataUrl } from '../lib/mediaStore';
import { CategoryKey, MediaSlide, ProjectItem } from '../types/portfolio';
import { SlideVisual } from './SlideVisual';

interface MediaManagerModalProps {
  open: boolean;
  initialProjectId?: string;
  projects: ProjectItem[];
  orbitFrames: Record<number, string>;
  categoryVisuals: Partial<Record<CategoryKey, string>>;
  onUpdateProjectMedia: (projectId: string, slides: MediaSlide[]) => void;
  onResetProjectMedia: (projectId: string) => void;
  onUpdateOrbitFrame: (deg: number, src: string) => void;
  onResetOrbitFrame: (deg: number) => void;
  onUpdateCategoryVisual: (cat: CategoryKey, src: string) => void;
  onResetCategoryVisual: (cat: CategoryKey) => void;
  onClose: () => void;
}

type ManagerTab = 'projects' | 'orbit' | 'categories';

export const MediaManagerModal: React.FC<MediaManagerModalProps> = ({
  open,
  initialProjectId,
  projects,
  orbitFrames,
  categoryVisuals,
  onUpdateProjectMedia,
  onResetProjectMedia,
  onUpdateOrbitFrame,
  onResetOrbitFrame,
  onUpdateCategoryVisual,
  onResetCategoryVisual,
  onClose,
}) => {
  const [tab, setTab] = useState<ManagerTab>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || PORTFOLIO_PROJECTS[0].id
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [draggingOver, setDraggingOver] = useState(false);

  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceSlideInputRef = useRef<HTMLInputElement>(null);
  const replaceSlideIdxRef = useRef<number>(-1);
  const orbitInputRef = useRef<HTMLInputElement>(null);
  const orbitDegRef = useRef<number>(0);
  const catInputRef = useRef<HTMLInputElement>(null);
  const catKeyRef = useRef<CategoryKey>('Brand Identity');

  useEffect(() => {
    if (open && initialProjectId) {
      setSelectedProjectId(initialProjectId);
      setTab('projects');
    }
  }, [open, initialProjectId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 2600);
  };

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0];
  const activeBrand = BRANDS.find((b) => b.id === activeProject.brandId);

  const handleAddFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const added: MediaSlide[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await fileToDataUrl(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      added.push({
        id: `${activeProject.id}-custom-${Date.now()}-${i}`,
        src: dataUrl,
        caption: cleanName || `Slide ${activeProject.media.length + added.length + 1}`,
      });
    }
    if (added.length > 0) {
      onUpdateProjectMedia(activeProject.id, [...activeProject.media, ...added]);
      flashStatus(`Added ${added.length} ${added.length === 1 ? 'image' : 'images'} to ${activeProject.title}`);
    }
  };

  const handleReplaceSlideFile = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const idx = replaceSlideIdxRef.current;
    if (idx < 0 || idx >= activeProject.media.length) return;
    const dataUrl = await fileToDataUrl(files[0]);
    const next = activeProject.media.map((s, i) =>
      i === idx ? { ...s, src: dataUrl } : s
    );
    onUpdateProjectMedia(activeProject.id, next);
    flashStatus(`Replaced slide ${idx + 1} image`);
  };

  const handleCaptionChange = (idx: number, caption: string) => {
    const next = activeProject.media.map((s, i) =>
      i === idx ? { ...s, caption } : s
    );
    onUpdateProjectMedia(activeProject.id, next);
  };

  const handleMoveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeProject.media.length) return;
    const next = [...activeProject.media];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onUpdateProjectMedia(activeProject.id, next);
  };

  const handleDeleteSlide = (idx: number) => {
    const next = activeProject.media.filter((_, i) => i !== idx);
    onUpdateProjectMedia(activeProject.id, next);
    flashStatus('Removed slide');
  };

  const handleOrbitFile = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const dataUrl = await fileToDataUrl(files[0]);
    onUpdateOrbitFrame(orbitDegRef.current, dataUrl);
    flashStatus(`Updated ${orbitDegRef.current}° portrait frame`);
  };

  const handleCategoryFile = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const dataUrl = await fileToDataUrl(files[0]);
    onUpdateCategoryVisual(catKeyRef.current, dataUrl);
    flashStatus(`Updated ${catKeyRef.current} visual`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Studio Media Manager"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[140] bg-[#111111]/60 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 cursor-pointer"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-[min(980px,100%)] max-h-[92dvh] sm:max-h-[88vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden cursor-default"
          >
            {/* Hidden file inputs */}
            <input
              ref={addInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleAddFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={replaceSlideInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleReplaceSlideFile(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={orbitInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleOrbitFile(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={catInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleCategoryFile(e.target.files);
                e.target.value = '';
              }}
            />

            {/* Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#111111]/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#111111] truncate">
                  Studio Media Manager
                </h2>
                <p className="hidden sm:block text-xs text-[#5f646d]">
                  Add, replace, reorder, or customize images &amp; GIFs across your portfolio. Saved locally in your browser.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="btn-hue-dark shrink-0 inline-flex items-center gap-1.5 bg-[#111111] border-[1.5px] border-[#111111] px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Done</span>
              </button>
            </div>

            {/* Tabs */}
            <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-[#111111]/10 flex items-center justify-between gap-3 flex-wrap bg-[#fafafa]">
              <div className="flex items-center gap-1 bg-black/[0.05] p-1 rounded-lg overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'projects', label: 'Project Slides' },
                    { id: 'orbit', label: '360° Orbit Portraits' },
                    { id: 'categories', label: 'Category GIFs' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      tab === item.id
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#5f646d] hover:text-[#111111]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {statusMessage && (
                <span className="text-xs font-medium text-[#4A0E78]">{statusMessage}</span>
              )}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {tab === 'projects' && (
                <div className="flex flex-col gap-5 sm:gap-6">
                  {/* Project Selector */}
                  <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
                    <div className="flex-1 min-w-0 sm:min-w-[260px] w-full sm:w-auto">
                      <label
                        htmlFor="projectSelect"
                        className="block text-xs font-semibold text-[#5f646d] mb-1.5"
                      >
                        Select Project to Edit
                      </label>
                      <select
                        id="projectSelect"
                        value={activeProject.id}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-medium rounded-xl border border-[#111111]/15 bg-white text-[#111111] focus:outline-none focus:border-[#4A0E78]"
                      >
                        {BRANDS.map((brand) => {
                          const bProjects = projects.filter((p) => p.brandId === brand.id);
                          return (
                            <optgroup key={brand.id} label={brand.name}>
                              {bProjects.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.title} ({p.media.length} slides)
                                </option>
                              ))}
                            </optgroup>
                          );
                        })}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addInputRef.current?.click()}
                        className="btn-hue-dark inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#111111] border-[1.5px] border-[#111111] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Add Images</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResetProjectMedia(activeProject.id);
                          flashStatus('Restored default project slides');
                        }}
                        className="btn-hue-outline inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white border-[1.5px] border-[#111111] text-xs font-semibold text-[#111111] cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Drag & Drop Upload Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingOver(true);
                    }}
                    onDragLeave={() => setDraggingOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDraggingOver(false);
                      handleAddFiles(e.dataTransfer.files);
                    }}
                    onClick={() => addInputRef.current?.click()}
                    className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                      draggingOver
                        ? 'border-[#4A0E78] bg-[#4A0E78]/[0.04]'
                        : 'border-[#111111]/15 hover:border-[#111111]/35 bg-[#fafafa]'
                    }`}
                  >
                    <Upload className="w-5 h-5 mx-auto mb-2 text-[#4A0E78]" />
                    <div className="text-sm font-semibold text-[#111111]">
                      Drop images or GIFs here, or click to browse
                    </div>
                    <div className="text-xs text-[#5f646d] mt-1">
                      Supports PNG, JPG, WebP, and animated GIFs
                    </div>
                  </div>

                  {/* Slides List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeProject.media.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="border border-[#111111]/10 rounded-2xl p-3.5 flex flex-col gap-3 bg-white"
                      >
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#f5f5f7]">
                          <SlideVisual
                            brandName={activeBrand?.name || ''}
                            category={activeProject.category}
                            slide={slide}
                            index={idx}
                            compact
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#4A0E78] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={slide.caption}
                            onChange={(e) => handleCaptionChange(idx, e.target.value)}
                            placeholder="Slide caption"
                            className="flex-1 min-w-0 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-[#111111]/12 focus:outline-none focus:border-[#4A0E78]"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              replaceSlideIdxRef.current = idx;
                              replaceSlideInputRef.current?.click();
                            }}
                            className="btn-hue-dark inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#111111] border-[1.5px] border-[#111111] text-white cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>{slide.src ? 'Replace Image' : 'Upload Image'}</span>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveSlide(idx, -1)}
                              aria-label="Move slide earlier"
                              className="p-1.5 rounded-lg border border-[#111111]/10 hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === activeProject.media.length - 1}
                              onClick={() => handleMoveSlide(idx, 1)}
                              aria-label="Move slide later"
                              className="p-1.5 rounded-lg border border-[#111111]/10 hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSlide(idx)}
                              aria-label="Remove slide"
                              className="p-1.5 rounded-lg border border-[#111111]/10 hover:bg-red-50 hover:text-red-600 hover:border-red-200 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'orbit' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {ORBIT_DEGREES.map((deg) => {
                    const isCustom = orbitFrames[deg] !== DEFAULT_ORBIT_FRAMES[deg];
                    return (
                      <div
                        key={deg}
                        className="border border-[#111111]/10 rounded-2xl p-3 flex flex-col gap-2.5 bg-[#fafafa]"
                      >
                        <div className="aspect-[3/4] rounded-xl bg-white border border-[#111111]/5 overflow-hidden flex items-center justify-center">
                          <img
                            src={orbitFrames[deg]}
                            alt={`Orbit angle ${deg}°`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold tabular-nums text-[#111111]">
                            {deg}° Angle
                          </span>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => {
                                onResetOrbitFrame(deg);
                                flashStatus(`Reset ${deg}° angle to original`);
                              }}
                              className="text-[11px] text-[#5f646d] hover:text-[#111111] underline cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            orbitDegRef.current = deg;
                            orbitInputRef.current?.click();
                          }}
                          className="btn-hue-dark w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Replace PNG</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'categories' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {CATEGORIES.map((cat) => {
                    const currentSrc = categoryVisuals[cat];
                    const defaultSrc = DEFAULT_CATEGORY_VISUALS[cat];
                    const isCustom = currentSrc !== defaultSrc;
                    return (
                      <div
                        key={cat}
                        className="border border-[#111111]/10 rounded-2xl p-4 flex flex-col gap-3 bg-[#fafafa]"
                      >
                        <div className="h-28 rounded-xl bg-white border border-[#111111]/5 flex items-center justify-center p-2 overflow-hidden">
                          {currentSrc ? (
                            <img
                              src={currentSrc}
                              alt={cat}
                              referrerPolicy="no-referrer"
                              className="max-h-full max-w-full object-contain mix-blend-multiply"
                            />
                          ) : (
                            <span className="text-xs text-[#5f646d]">Sketch placeholder</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#111111] truncate">{cat}</span>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => {
                                onResetCategoryVisual(cat);
                                flashStatus(`Reset ${cat} visual`);
                              }}
                              className="text-[11px] text-[#5f646d] hover:text-[#111111] underline cursor-pointer shrink-0"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            catKeyRef.current = cat;
                            catInputRef.current?.click();
                          }}
                          className="btn-hue-dark w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{currentSrc ? 'Replace GIF / Image' : 'Upload GIF / Image'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
