/**
 * Geometry shared by the curved movie copy band. The card frame bows its bottom
 * edge upward with a control point at 2% of the frame height; the band reuses
 * that exact depth so every text line and the progress arc share one curve.
 */
export const FRAME_ASPECT = 2.35;
export const CURVE_RATIO = 0.02;

export const curveDepth = (width) => (width / FRAME_ASPECT) * CURVE_RATIO;

/** Concave arc through (0,y) and (width,y), bowing up by `depth` at its control point */
export const arcPath = (width, y, depth) => `M0,${y} Q${width / 2},${y - depth} ${width},${y}`;

/** Pixel width of `text` in the given canvas font and letter spacing */
export function measureText(text, font, letterSpacing = '0px') {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = font;
  ctx.letterSpacing = letterSpacing;
  return ctx.measureText(text).width;
}

/** Word-wrap `text` into at most `maxLines` lines using a canvas measurement, ellipsis on the last */
export function wrapText(text, font, maxWidth, maxLines) {
  if (!text) return [];
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = font;
  const fits = (s) => ctx.measureText(s).width <= maxWidth;

  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (fits(next)) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);

  if (lines.length > maxLines || (lines.length === maxLines && lines.join(' ') !== text)) {
    let last = lines[maxLines - 1];
    while (last.length && !fits(`${last}…`)) last = last.slice(0, -1).trimEnd();
    lines[maxLines - 1] = `${last}…`;
  }
  return lines.slice(0, maxLines);
}