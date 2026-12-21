import { useEffect, useState } from "react";

/**
 * Determines whether the current viewport should use the vertical (phone-style)
 * layout system instead of the horizontal desktop layout system.
 *
 * - Phones (< 768px wide) always use vertical layout.
 * - Short landscape phones (< 520px tall) keep vertical layout.
 * - Portrait tablets (width <= 1180px and height > width, e.g. 768×1024,
 *   820×1180, 834×1194, 1024×1366) use the vertical layout system.
 * - Landscape tablets (1024×768, 1180×820, 1194×834, 1366×1024) and desktop
 *   viewports use the desktop layout system.
 */
export function isVerticalLayoutViewport(
  width = typeof window !== "undefined" ? window.innerWidth : 1280,
  height = typeof window !== "undefined" ? window.innerHeight : 800
): boolean {
  if (width < 768) return true;
  if (height < 520) return true;
  if (width <= 1180 && height > width) return true;
  return false;
}

/**
 * True when rendering a portrait tablet on the vertical layout system
 * (i.e. vertical layout with tablet-sized width >= 640px and height >= 768px).
 */
export function isPortraitTabletViewport(
  width = typeof window !== "undefined" ? window.innerWidth : 1280,
  height = typeof window !== "undefined" ? window.innerHeight : 800
): boolean {
  return width >= 640 && height >= 768 && isVerticalLayoutViewport(width, height);
}

/**
 * Reactive hook returning whether the app should use the vertical (phone-style)
 * layout system. Subscribes to both resize and orientationchange events.
 */
export function useVerticalLayout(): boolean {
  const [vertical, setVertical] = useState<boolean>(() =>
    typeof window === "undefined"
      ? false
      : isVerticalLayoutViewport(window.innerWidth, window.innerHeight)
  );

  useEffect(() => {
    const sync = () => {
      const next = isVerticalLayoutViewport(window.innerWidth, window.innerHeight);
      setVertical((prev) => (prev === next ? prev : next));
    };

    sync();
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("orientationchange", sync, { passive: true });
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  return vertical;
}

/**
 * Reactive hook returning both vertical-layout and portrait-tablet flags so
 * components can scale spacing and typography cleanly for vertical tablets
 * without changing phones or desktops.
 */
export function useViewportLayout(): {
  isVertical: boolean;
  isPortraitTablet: boolean;
  width: number;
  height: number;
} {
  const read = () => {
    if (typeof window === "undefined") {
      return { isVertical: false, isPortraitTablet: false, width: 1280, height: 800 };
    }
    const width = window.innerWidth;
    const height = window.innerHeight;
    return {
      isVertical: isVerticalLayoutViewport(width, height),
      isPortraitTablet: isPortraitTabletViewport(width, height),
      width,
      height,
    };
  };

  const [state, setState] = useState(read);

  useEffect(() => {
    const sync = () => {
      const next = read();
      setState((prev) =>
        prev.isVertical === next.isVertical &&
        prev.isPortraitTablet === next.isPortraitTablet &&
        prev.width === next.width &&
        prev.height === next.height
          ? prev
          : next
      );
    };

    sync();
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("orientationchange", sync, { passive: true });
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  return state;
}
