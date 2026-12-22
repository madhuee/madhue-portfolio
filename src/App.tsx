import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  BRANDS,
  DEFAULT_ORBIT_FRAMES,
  PORTFOLIO_PROJECTS,
} from './data/portfolioData';
import { MediaSlide } from './types/portfolio';
import { OrbitStage } from './components/OrbitStage';
import { WorkExplorer } from './components/WorkExplorer';
import { CaseStudyPage } from './components/CaseStudyPage';
import { AboutHueManPage } from './components/AboutHueManPage';
import { ContactUsPage } from './components/ContactUsPage';
import { AmbientHoneybee } from './components/AmbientHoneybee';
import { ActivePageView, TopRightNav } from './components/TopRightNav';
import { ScrollReminderPopup } from './components/ScrollReminderPopup';
import { ErrorBoundary } from './components/ErrorBoundary';
import { createDiscreteWheelController, normalizeWheelDelta } from './utils/discreteWheel';
import {
  checkIsHomepageAdmin,
  fetchHomepageContent,
  HomepageContent,
  loadCachedHomepageContent,
  resetHomepageContentInFirestore,
  saveHomepageContent,
} from './utils/homepageContent';
import {
  applyEditsToBrands,
  applyEditsToProjects,
  BrandTextEdits,
  fetchAllPortfolioEditsFromFirestore,
  hydrateSavedMediaBlobs,
  loadPortfolioEdits,
  mergePortfolioEdits,
  PortfolioMediaEdits,
  ProjectTextEdits,
  resetBrandEditsInFirestore,
  saveBrandEditsToFirestore,
  savePortfolioEdits,
} from './utils/portfolioEdits';

interface NavHistoryState {
  hueNav: true;
  depth: number;
  view: ActivePageView;
  brandId: string | null;
  frameIndex: number;
}

const VALID_BRAND_IDS = new Set(BRANDS.map((b) => b.id));

function buildNavHash(view: ActivePageView, brandId: string | null): string {
  if (view === 'work') return '#work';
  if (view === 'about') return '#about';
  if (view === 'contact') return '#contact';
  if (view === 'case-study' && brandId) return `#case-study/${encodeURIComponent(brandId)}`;
  return '#home';
}

function parseNavHash(hash: string): { view: ActivePageView; brandId: string | null } {
  const clean = hash.replace(/^#/, '').trim();
  if (clean === 'work') return { view: 'work', brandId: null };
  if (clean === 'about') return { view: 'about', brandId: null };
  if (clean === 'contact') return { view: 'contact', brandId: null };
  if (clean.startsWith('case-study/')) {
    const rawId = clean.slice('case-study/'.length);
    let decodedId = rawId;
    try {
      decodedId = decodeURIComponent(rawId);
    } catch {
      decodedId = rawId;
    }
    if (decodedId && VALID_BRAND_IDS.has(decodedId)) {
      return { view: 'case-study', brandId: decodedId };
    }
  }
  return { view: 'stage', brandId: null };
}

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  return Boolean(el.closest('[contenteditable="true"], [role="textbox"]'));
}

export default function App() {
  // frameIndex steps in 45° increments across all 8 separate portrait images
  // Scroll stops live at even frame indices: 0 (Intro), 2 (Work), 4 (Brief), 6 (Contact)
  const [frameIndex, setFrameIndex] = useState(0);
  const [activeView, setActiveView] = useState<ActivePageView>('stage');
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [hasScrolledShowcase, setHasScrolledShowcase] = useState(false);

  const [edits, setEdits] = useState<PortfolioMediaEdits>(() => loadPortfolioEdits());
  const editsRef = useRef<PortfolioMediaEdits>(edits);
  useEffect(() => {
    editsRef.current = edits;
  }, [edits]);
  const [blobTick, setBlobTick] = useState(0);

  // Firebase-backed permanent homepage copy & verified owner auth state
  const [homepageContent, setHomepageContent] = useState<HomepageContent>(() =>
    loadCachedHomepageContent()
  );
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isHomepageAdmin, setIsHomepageAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [homepageEditMode, setHomepageEditMode] = useState(false);

  useEffect(() => {
    let active = true;
    hydrateSavedMediaBlobs().then(() => {
      if (active) setBlobTick((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchHomepageContent()
      .then((content) => {
        if (active) setHomepageContent(content);
      })
      .catch((err) => {
        console.error('Failed to fetch homepage content:', err);
      });
    fetchAllPortfolioEditsFromFirestore()
      .then((remote) => {
        if (!active) return;
        setEdits((prev) => {
          const merged = mergePortfolioEdits(prev, remote);
          savePortfolioEdits(merged);
          return merged;
        });
      })
      .catch((err) => {
        console.error('Failed to fetch case study edits:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setAuthUser(nextUser);
      if (!nextUser) {
        setIsHomepageAdmin(false);
        setAdminChecking(false);
        return;
      }
      setAdminChecking(true);
      const allowed = await checkIsHomepageAdmin(nextUser);
      if (!active) return;
      setIsHomepageAdmin(allowed);
      setAdminChecking(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleSaveHomepageContent = useCallback(
    async (next: HomepageContent) => {
      if (!authUser) throw new Error('Please sign in first.');
      const saved = await saveHomepageContent(next, authUser.uid);
      setHomepageContent(saved);
    },
    [authUser]
  );

  const handleResetHomepageContent = useCallback(async () => {
    const reset = await resetHomepageContentInFirestore();
    setHomepageContent(reset);
  }, []);

  const handleSignInGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const handleSignOutGoogle = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Ensure touching, pressing, or clicking any button visibly triggers the multipolar gradient
  useEffect(() => {
    const timers = new WeakMap<HTMLElement, number>();
    const pulseHue = (el: HTMLElement | null) => {
      if (!el || el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return;
      el.setAttribute('data-hue-active', 'true');
      const prev = timers.get(el);
      if (prev) window.clearTimeout(prev);
      const tid = window.setTimeout(() => {
        el.removeAttribute('data-hue-active');
        timers.delete(el);
      }, 560);
      timers.set(el, tid);
    };

    const selector = 'button:not([data-no-hue-hover]), a.btn-hue-dark, a.btn-hue-outline, a.btn-hue-soft';
    const onPointerDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(selector) as HTMLElement | null;
      pulseHue(target);
    };
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(selector) as HTMLElement | null;
      pulseHue(target);
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    document.addEventListener('click', onClick, { passive: true, capture: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);

  const scrollLockedRef = useRef(false);
  const orbitWheelCtrlRef = useRef(
    createDiscreteWheelController({ threshold: 22, cooldownMs: 420, streamPauseMs: 145 })
  );
  const touchStartRef = useRef({ x: 0, y: 0 });

  const activeFrame = ((frameIndex % 8) + 8) % 8;
  const activeStop = activeFrame % 2 === 0 ? activeFrame / 2 : -1;
  const anyOverlayOpen = activeView !== 'stage';

  // Mirror current view/history state in refs so popstate and Backspace stay rock-solid
  const activeViewRef = useRef<ActivePageView>(activeView);
  const selectedBrandIdRef = useRef<string | null>(selectedBrandId);
  const frameIndexRef = useRef<number>(frameIndex);
  const activeStopRef = useRef<number>(activeStop);
  const historyDepthRef = useRef<number>(0);
  const navStackRef = useRef<NavHistoryState[]>([
    { hueNav: true, depth: 0, view: 'stage', brandId: null, frameIndex: 0 },
  ]);

  useEffect(() => {
    activeViewRef.current = activeView;
    selectedBrandIdRef.current = selectedBrandId;
    frameIndexRef.current = frameIndex;
    activeStopRef.current = activeStop;
  }, [activeView, selectedBrandId, frameIndex, activeStop]);

  const applyNavSnapshot = useCallback((snapshot: NavHistoryState) => {
    activeViewRef.current = snapshot.view;
    selectedBrandIdRef.current = snapshot.brandId;
    setActiveView(snapshot.view);
    setSelectedBrandId(snapshot.brandId);
    if (snapshot.view === 'stage') {
      frameIndexRef.current = snapshot.frameIndex;
      setFrameIndex(snapshot.frameIndex);
    }
    historyDepthRef.current = snapshot.depth;
  }, []);

  const pushNavState = useCallback((view: ActivePageView, brandId: string | null, nextFrameIndex?: number) => {
    const resolvedFrame = view === 'stage' ? (nextFrameIndex ?? 0) : frameIndexRef.current;
    const curView = activeViewRef.current;
    const curBrand = selectedBrandIdRef.current;
    if (curView === view && curBrand === brandId && (view !== 'stage' || frameIndexRef.current === resolvedFrame)) {
      return;
    }

    const nextDepth = historyDepthRef.current + 1;
    const snapshot: NavHistoryState = {
      hueNav: true,
      depth: nextDepth,
      view,
      brandId,
      frameIndex: resolvedFrame,
    };

    try {
      window.history.pushState(snapshot, '', buildNavHash(view, brandId));
    } catch {
      // Fallback safely if history.pushState is restricted
    }
    navStackRef.current = [...navStackRef.current.slice(0, historyDepthRef.current + 1), snapshot];
    applyNavSnapshot(snapshot);
  }, [applyNavSnapshot]);

  // Seed initial hash history entry & listen to browser / phone Back & Forward
  useEffect(() => {
    const parsed = parseNavHash(window.location.hash);
    if (parsed.view === 'stage') {
      const root: NavHistoryState = {
        hueNav: true,
        depth: 0,
        view: 'stage',
        brandId: null,
        frameIndex: 0,
      };
      try {
        window.history.replaceState(root, '', '#home');
      } catch {
        // Ignore restricted history API
      }
      navStackRef.current = [root];
      historyDepthRef.current = 0;
    } else {
      // Deep link opened directly: seed #home underneath so phone Back returns inside the site
      const root: NavHistoryState = {
        hueNav: true,
        depth: 0,
        view: 'stage',
        brandId: null,
        frameIndex: 0,
      };
      const stack: NavHistoryState[] = [root];
      try {
        window.history.replaceState(root, '', '#home');
      } catch {
        // Ignore restricted history API
      }
      if (parsed.view === 'case-study') {
        const workEntry: NavHistoryState = {
          hueNav: true,
          depth: 1,
          view: 'work',
          brandId: null,
          frameIndex: 0,
        };
        try {
          window.history.pushState(workEntry, '', '#work');
        } catch {
          // Ignore
        }
        stack.push(workEntry);
      }
      const deepEntry: NavHistoryState = {
        hueNav: true,
        depth: stack.length,
        view: parsed.view,
        brandId: parsed.brandId,
        frameIndex: 0,
      };
      try {
        window.history.pushState(deepEntry, '', buildNavHash(parsed.view, parsed.brandId));
      } catch {
        // Ignore
      }
      stack.push(deepEntry);
      navStackRef.current = stack;
      applyNavSnapshot(deepEntry);
    }

    const onPopState = (e: PopStateEvent) => {
      const state = e.state as NavHistoryState | null;
      if (state && state.hueNav) {
        if (state.depth < navStackRef.current.length) {
          navStackRef.current[state.depth] = state;
        }
        applyNavSnapshot(state);
        return;
      }
      const fromHash = parseNavHash(window.location.hash);
      const fallbackDepth = Math.max(0, historyDepthRef.current - 1);
      const snapshot: NavHistoryState = {
        hueNav: true,
        depth: fallbackDepth,
        view: fromHash.view,
        brandId: fromHash.brandId,
        frameIndex: fromHash.view === 'stage' ? 0 : frameIndexRef.current,
      };
      applyNavSnapshot(snapshot);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyNavSnapshot]);

  useEffect(() => {
    setHasScrolledShowcase(false);
    orbitWheelCtrlRef.current.reset();
  }, [activeView, selectedBrandId]);

  const projects = useMemo(
    () => applyEditsToProjects(PORTFOLIO_PROJECTS, edits),
    [edits, blobTick]
  );
  const brands = useMemo(
    () => applyEditsToBrands(BRANDS, edits),
    [edits, blobTick]
  );
  const orbitFrames = useMemo(() => DEFAULT_ORBIT_FRAMES, []);

  const updateProjectMedia = useCallback((projectId: string, nextMedia: MediaSlide[]) => {
    setEdits((prev) => {
      const next: PortfolioMediaEdits = {
        ...prev,
        projectMedia: {
          ...prev.projectMedia,
          [projectId]: nextMedia,
        },
      };
      savePortfolioEdits(next);
      return next;
    });
  }, []);

  const updateBrandHeader = useCallback((brandId: string, headerImage: string) => {
    setEdits((prev) => {
      const next: PortfolioMediaEdits = {
        ...prev,
        brandHeaders: {
          ...prev.brandHeaders,
          [brandId]: headerImage,
        },
      };
      savePortfolioEdits(next);
      return next;
    });
  }, []);

  const updateBrandText = useCallback((brandId: string, patch: Partial<BrandTextEdits>) => {
    setEdits((prev) => {
      const next: PortfolioMediaEdits = {
        ...prev,
        brandTexts: {
          ...prev.brandTexts,
          [brandId]: {
            ...(prev.brandTexts?.[brandId] || {}),
            ...patch,
          },
        },
      };
      savePortfolioEdits(next);
      return next;
    });
  }, []);

  const updateProjectText = useCallback((projectId: string, patch: Partial<ProjectTextEdits>) => {
    setEdits((prev) => {
      const next: PortfolioMediaEdits = {
        ...prev,
        projectTexts: {
          ...prev.projectTexts,
          [projectId]: {
            ...(prev.projectTexts?.[projectId] || {}),
            ...patch,
          },
        },
      };
      savePortfolioEdits(next);
      return next;
    });
  }, []);

  const handleSaveBrandEditsLive = useCallback(
    async (brandId: string, projectIds: string[]) => {
      if (!authUser) throw new Error('Please sign in first.');
      return saveBrandEditsToFirestore(brandId, projectIds, editsRef.current, authUser.uid);
    },
    [authUser]
  );

  const resetBrandEdits = useCallback(
    async (brandId: string) => {
      if (authUser && isHomepageAdmin) {
        await resetBrandEditsInFirestore(brandId);
      }
      setEdits((prev) => {
        const nextProjectMedia = { ...prev.projectMedia };
        const nextProjectTexts = { ...(prev.projectTexts || {}) };
        PORTFOLIO_PROJECTS.forEach((p) => {
          if (p.brandId === brandId) {
            delete nextProjectMedia[p.id];
            delete nextProjectTexts[p.id];
          }
        });
        const nextHeaders = { ...prev.brandHeaders };
        delete nextHeaders[brandId];
        const nextBrandTexts = { ...(prev.brandTexts || {}) };
        delete nextBrandTexts[brandId];
        const next: PortfolioMediaEdits = {
          projectMedia: nextProjectMedia,
          brandHeaders: nextHeaders,
          brandTexts: nextBrandTexts,
          projectTexts: nextProjectTexts,
        };
        savePortfolioEdits(next);
        return next;
      });
    },
    [authUser, isHomepageAdmin]
  );

  // Step by 1 separate portrait image (45°)
  const stepToImage = useCallback(
    (dir: number) => {
      if (anyOverlayOpen) return;
      setFrameIndex((prev) => prev + dir);
    },
    [anyOverlayOpen]
  );

  // Step to next/previous scroll section (90° editorial stops: 0, 2, 4, 6)
  const triggerScrollStep = useCallback(
    (dir: number) => {
      if (scrollLockedRef.current || anyOverlayOpen) return;
      scrollLockedRef.current = true;
      setFrameIndex((prev) => {
        const isEven = Math.abs(prev % 2) === 0;
        if (dir > 0) return isEven ? prev + 2 : prev + 1;
        return isEven ? prev - 2 : prev - 1;
      });
      window.setTimeout(() => {
        scrollLockedRef.current = false;
      }, 440);
    },
    [anyOverlayOpen]
  );

  const jumpToStop = useCallback((stopIdx: number) => {
    const targetMod = stopIdx * 2;
    setFrameIndex((prev) => {
      const currentMod = ((prev % 8) + 8) % 8;
      let diff = targetMod - currentMod;
      if (currentMod === 6 && targetMod === 0) diff = 2;
      else if (diff > 4) diff -= 8;
      else if (diff < -4) diff += 8;
      return prev + diff;
    });
  }, []);

  // Wheel, keyboard, and touch swipe controls for the 3D orbit stage
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (anyOverlayOpen) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-edit-toolbar="true"]')) return;
      e.preventDefault();

      const delta = normalizeWheelDelta(e);
      const step = orbitWheelCtrlRef.current.consume(delta);
      if (step !== 0 && !scrollLockedRef.current) {
        triggerScrollStep(step);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (anyOverlayOpen) return;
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
        stepToImage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepToImage(-1);
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        triggerScrollStep(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        triggerScrollStep(-1);
      }
    };

    let singleTouchActive = false;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        singleTouchActive = false;
        return;
      }
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-edit-toolbar="true"]')) {
        singleTouchActive = false;
        return;
      }
      singleTouchActive = true;
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!singleTouchActive || anyOverlayOpen || e.changedTouches.length !== 1) {
        singleTouchActive = false;
        return;
      }
      singleTouchActive = false;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-edit-toolbar="true"]') || homepageEditMode) return;
      const dy = touchStartRef.current.y - e.changedTouches[0].clientY;
      const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
      if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx)) {
        triggerScrollStep(dy > 0 ? 1 : -1);
      } else if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        triggerScrollStep(dx > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [anyOverlayOpen, homepageEditMode, stepToImage, triggerScrollStep]);

  const goBackInApp = useCallback(() => {
    if (activeViewRef.current !== 'stage') {
      if (historyDepthRef.current > 0) {
        window.history.back();
        return;
      }
      // Fallback if history depth is 0 on a sub-page
      if (activeViewRef.current === 'case-study') {
        pushNavState('work', null);
      } else {
        pushNavState('stage', null, 0);
      }
      return;
    }
    if (activeStopRef.current > 0) {
      triggerScrollStep(-1);
    }
  }, [pushNavState, triggerScrollStep]);

  // Global Backspace navigation across all views & devices (skipped while typing in editable fields)
  useEffect(() => {
    const onGlobalBackspace = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace' || e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const targetEl = e.target as HTMLElement | null;
      if (isEditableElement(targetEl)) return;

      // Prevent browser from leaving the site on Backspace
      e.preventDefault();

      // Let open modals/menus/sheets consume Backspace first
      const beforeBackEvent = new CustomEvent('hue:before-back', { cancelable: true });
      const notCancelled = window.dispatchEvent(beforeBackEvent);
      if (!notCancelled) return;

      goBackInApp();
    };
    window.addEventListener('keydown', onGlobalBackspace);
    return () => window.removeEventListener('keydown', onGlobalBackspace);
  }, [goBackInApp]);

  const goHome = useCallback(() => {
    if (activeViewRef.current === 'stage') {
      setFrameIndex(0);
      return;
    }
    const prev = navStackRef.current[historyDepthRef.current - 1];
    if (prev && prev.view === 'stage' && prev.frameIndex === 0 && historyDepthRef.current > 0) {
      window.history.back();
      return;
    }
    pushNavState('stage', null, 0);
  }, [pushNavState]);

  const openAllWork = useCallback(() => {
    pushNavState('work', null);
  }, [pushNavState]);

  const openCaseStudy = useCallback(
    (brandId: string) => {
      pushNavState('case-study', brandId);
    },
    [pushNavState]
  );

  const backToWork = useCallback(() => {
    const prev = navStackRef.current[historyDepthRef.current - 1];
    if (prev && prev.view === 'work' && historyDepthRef.current > 0) {
      window.history.back();
      return;
    }
    pushNavState('work', null);
  }, [pushNavState]);

  const openAboutPage = useCallback(() => {
    pushNavState('about', null);
  }, [pushNavState]);

  const openContactPage = useCallback(() => {
    pushNavState('contact', null);
  }, [pushNavState]);

  return (
    <ErrorBoundary>
    <div className="relative w-full h-full bg-white text-[#111111]">
      {/* Fixed Top-Right 3-Button Navigation Bar (Work, HUE-man, Contact Us) */}
      {activeView !== 'case-study' && (
        <TopRightNav
          activeView={activeView}
          activeStop={activeStop}
          onGoHome={goHome}
          onOpenWork={openAllWork}
          onOpenAbout={openAboutPage}
          onOpenContact={openContactPage}
        />
      )}

      {/* 3D Interactive Orbit Portfolio Stage */}
      <OrbitStage
        activeStop={activeStop}
        activeFrame={activeFrame}
        frameIndex={frameIndex}
        orbitFrames={orbitFrames}
        projects={projects}
        isModalOpen={anyOverlayOpen}
        homepageContent={homepageContent}
        authUser={authUser}
        isHomepageAdmin={isHomepageAdmin}
        adminChecking={adminChecking}
        onSaveHomepageContent={handleSaveHomepageContent}
        onResetHomepageContent={handleResetHomepageContent}
        onSignInGoogle={handleSignInGoogle}
        onSignOutGoogle={handleSignOutGoogle}
        onEditModeChange={setHomepageEditMode}
        onJumpToStop={jumpToStop}
        onStepToImage={stepToImage}
        onStepStop={triggerScrollStep}
        onOpenAllWork={openAllWork}
        onOpenCaseStudy={openCaseStudy}
        onOpenAbout={openAboutPage}
        onOpenContact={openContactPage}
      />

      {/* Interactive Parallax Case Studies Tile Index (No Work Categories) */}
      <WorkExplorer
        open={activeView === 'work'}
        brands={brands}
        projects={projects}
        avatarSrc={orbitFrames[0]}
        onOpenCaseStudy={openCaseStudy}
        onShowcaseScrolled={() => setHasScrolledShowcase(true)}
        onClose={goHome}
      />

      {/* Responsive Client Case Study Template Page */}
      {activeView === 'case-study' && selectedBrandId && (
        <CaseStudyPage
          brandId={selectedBrandId}
          brands={brands}
          projects={projects}
          rawProjectMedia={edits.projectMedia}
          onBackToWork={backToWork}
          onGoHome={goHome}
          onOpenAbout={openAboutPage}
          onOpenContact={openContactPage}
          onSelectBrand={openCaseStudy}
          onShowcaseScrolled={() => setHasScrolledShowcase(true)}
          onUpdateProjectMedia={updateProjectMedia}
          onUpdateBrandHeader={updateBrandHeader}
          onUpdateBrandText={updateBrandText}
          onUpdateProjectText={updateProjectText}
          onResetBrandEdits={resetBrandEdits}
          onSaveBrandEditsLive={handleSaveBrandEditsLive}
          authUser={authUser}
          isAdmin={isHomepageAdmin}
          adminChecking={adminChecking}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
        />
      )}

      {/* HUE-man (About Me) Page */}
      {activeView === 'about' && (
        <AboutHueManPage
          onBackHome={goHome}
          onOpenWork={openAllWork}
          authUser={authUser}
          isAdmin={isHomepageAdmin}
          adminChecking={adminChecking}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
        />
      )}

      {/* Interactive Contact Us Page */}
      {activeView === 'contact' && (
        <ContactUsPage onBackHome={goHome} />
      )}

      {/* Subtle slow-flying ambient honeybee across every view */}
      <AmbientHoneybee />

      {/* Friendly Dismissible Idle Scroll Reminder (only when showcase hasn't been scrolled to yet) */}
      {!homepageEditMode && (
        <ScrollReminderPopup
          activeView={activeView}
          hasScrolledShowcase={hasScrolledShowcase}
          onTriggerScroll={() => {
            if (activeView === 'stage') {
              triggerScrollStep(1);
            } else {
              window.dispatchEvent(new CustomEvent('hue:nudge-scroll'));
            }
          }}
        />
      )}
    </div>
    </ErrorBoundary>
  );
}
