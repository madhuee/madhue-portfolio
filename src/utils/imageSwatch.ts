export interface SwatchResult {
  bg: string;
  isDark: boolean;
}

const swatchCache = new Map<string, SwatchResult>();

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Samples the outer perimeter pixels (top, bottom, left, right border strips)
 * of a loaded image so any letterbox/pillarbox showcase container smoothly adopts
 * the image's true edge background swatch color without cropping or stretching.
 */
export function extractImageEdgeSwatch(
  img: HTMLImageElement,
  cacheKey?: string
): SwatchResult | null {
  if (cacheKey && swatchCache.has(cacheKey)) {
    return swatchCache.get(cacheKey)!;
  }

  if (!img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return null;
  }

  try {
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    // Bucket perimeter colors into quantized bins so we pick the dominant edge background
    // instead of averaging contrasting corner badges or footers.
    const bins = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();
    const step = 10;

    const pushPixel = (x: number, y: number, weight = 1) => {
      const idx = (y * size + x) * 4;
      const a = data[idx + 3];
      if (a < 180) return;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const kr = Math.round(r / step) * step;
      const kg = Math.round(g / step) * step;
      const kb = Math.round(b / step) * step;
      const key = `${kr},${kg},${kb}`;
      const existing = bins.get(key);
      if (existing) {
        existing.count += weight;
        existing.rSum += r * weight;
        existing.gSum += g * weight;
        existing.bSum += b * weight;
      } else {
        bins.set(key, {
          count: weight,
          rSum: r * weight,
          gSum: g * weight,
          bSum: b * weight,
        });
      }
    };

    // Top & bottom 2px strips, left & right 3px strips (extra weight on side edges)
    for (let x = 0; x < size; x++) {
      pushPixel(x, 0, 1);
      pushPixel(x, 1, 1);
      pushPixel(x, size - 2, 1);
      pushPixel(x, size - 1, 1);
    }
    for (let y = 0; y < size; y++) {
      pushPixel(0, y, 2);
      pushPixel(1, y, 2);
      pushPixel(2, y, 1);
      pushPixel(size - 1, y, 2);
      pushPixel(size - 2, y, 2);
      pushPixel(size - 3, y, 1);
    }

    let best: { count: number; rSum: number; gSum: number; bSum: number } | null = null;
    for (const bucket of bins.values()) {
      if (!best || bucket.count > best.count) {
        best = bucket;
      }
    }

    if (!best || best.count <= 0) return null;

    const r = best.rSum / best.count;
    const g = best.gSum / best.count;
    const b = best.bSum / best.count;
    const result: SwatchResult = {
      bg: rgbToHex(r, g, b),
      isDark: relativeLuminance(r, g, b) < 0.36,
    };

    if (cacheKey) {
      swatchCache.set(cacheKey, result);
    }
    return result;
  } catch {
    return null;
  }
}
