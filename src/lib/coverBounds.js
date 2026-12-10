// Generated book covers often ship with a pale margin baked into the artwork.
// We measure where the real content starts by trimming fully-light edge rows
// and columns, so each cover is cropped to its own artwork instead of a fixed
// bleed. Results are cached per image URL — the scan runs once per cover.

const cache = new Map();
const SAMPLE = 96;
// A pixel counts as border only when every channel is all but white
const LIGHT = 246;
// A row/column counts as border only when practically all of it is light
const ROW_RATIO = 0.995;
// Never eat into the artwork: only a thin rim of each side may be trimmed
const MAX_TRIM = 0.12;

const FULL = { x: 0, y: 0, w: 1, h: 1 };

/** Content bounding box of an image, in 0..1 fractions measured from top-left. */
export function coverBounds(img) {
  const key = img.currentSrc || img.src;
  if (cache.has(key)) return cache.get(key);

  let box = FULL;
  try {
    const c = document.createElement('canvas');
    c.width = SAMPLE;
    c.height = SAMPLE;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE);
    const d = ctx.getImageData(0, 0, SAMPLE, SAMPLE).data;

    const light = (i) => d[i] > LIGHT && d[i + 1] > LIGHT && d[i + 2] > LIGHT;
    const rowLight = (y) => {
      let n = 0;
      for (let x = 0; x < SAMPLE; x++) if (light((y * SAMPLE + x) * 4)) n++;
      return n >= SAMPLE * ROW_RATIO;
    };
    const colLight = (x) => {
      let n = 0;
      for (let y = 0; y < SAMPLE; y++) if (light((y * SAMPLE + x) * 4)) n++;
      return n >= SAMPLE * ROW_RATIO;
    };

    const cap = Math.floor(SAMPLE * MAX_TRIM);
    let top = 0;
    while (top < cap && rowLight(top)) top++;
    let bottom = 0;
    while (bottom < cap && rowLight(SAMPLE - 1 - bottom)) bottom++;
    let left = 0;
    while (left < cap && colLight(left)) left++;
    let right = 0;
    while (right < cap && colLight(SAMPLE - 1 - right)) right++;

    box = {
      x: left / SAMPLE,
      y: top / SAMPLE,
      w: (SAMPLE - left - right) / SAMPLE,
      h: (SAMPLE - top - bottom) / SAMPLE,
    };
  } catch (err) {
    // Cross-origin image we cannot read: keep the whole frame
    box = FULL;
  }

  cache.set(key, box);
  return box;
}

/**
 * Absolute-position style that makes the measured content box cover a card of
 * the given aspect (width / height), expressed purely in percentages.
 */
export function coverFitStyle(box, imageAspect, cardAspect) {
  const sx = Math.max(1 / box.w, imageAspect / (cardAspect * box.h));
  const sy = (sx * cardAspect) / imageAspect;
  return {
    position: 'absolute',
    width: `${sx * 100}%`,
    height: `${sy * 100}%`,
    left: `${50 - (box.x + box.w / 2) * sx * 100}%`,
    top: `${50 - (box.y + box.h / 2) * sy * 100}%`,
    maxWidth: 'none',
  };
}

/** Numeric ratio from an "a / b" aspect string. */
export function parseAspect(aspect) {
  const [a, b] = String(aspect).split('/').map((n) => parseFloat(n));
  return b ? a / b : a || 1;
}