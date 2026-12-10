import { useEffect } from 'react';

// Share of the loop spent fading in at the start and out at the end
const FADE = 0.04;
// The r → last a stretch runs this much slower than the rest
const SLOW = 1.8;
// How far ahead / behind a hop between letters the spark starts to fade
const LEAD = 10;

// Rasterises the word once and records, for every pixel column, the first and
// last inked row, plus each letter's ink span.
function measureEdges(textEl, word) {
  const cs = window.getComputedStyle(textEl);
  const fontSize = parseFloat(cs.fontSize);
  const w = Math.ceil(textEl.offsetWidth);
  const h = Math.ceil(textEl.offsetHeight);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
  ctx.letterSpacing = cs.letterSpacing;
  const m = ctx.measureText(word);
  const asc = m.fontBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent;
  ctx.fillText(word, 0, (h - (asc + desc)) / 2 + asc);
  const data = ctx.getImageData(0, 0, w, h).data;
  const top = new Array(w).fill(-1);
  const bottom = new Array(w).fill(-1);
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < h; y += 1) {
      if (data[(y * w + x) * 4 + 3] > 128) {
        if (top[x] < 0) top[x] = y;
        bottom[x] = y;
      }
    }
  }
  const letters = [...word].map((_, i) => {
    let a = Math.floor(i ? ctx.measureText(word.slice(0, i)).width : 0);
    let b = Math.ceil(ctx.measureText(word.slice(0, i + 1)).width);
    while (a < b && top[a] < 0) a += 1;
    while (b > a && top[b - 1] < 0) b -= 1;
    return [a, b - 1];
  });
  return { top, bottom, letters };
}

// One continuous route: over the first a from its top-left bend, down its
// right side, under the u, up its right side, over the r and the last a, then
// down to the last a's bottom-right corner. Each point: [x, y, flip, weight].
function buildPath({ top, bottom, letters }) {
  const pts = [];
  const [[a0, b0], [a1, b1], [a2, b2], [a3, b3]] = letters;
  // Start where the top curve begins, skipping the bowl's lower left side
  const bendStart = (a, b) => {
    const ink = bottom[a] - Math.min(...top.slice(a, b + 1).filter((v) => v >= 0));
    const minTop = Math.min(...top.slice(a, b + 1).filter((v) => v >= 0));
    let x = a;
    while (x < b && (top[x] < 0 || top[x] > minTop + ink * 0.25)) x += 1;
    return x;
  };
  const over = (from, to, w) => { for (let x = from; x <= to; x += 1) if (top[x] >= 0) pts.push([x, top[x], 1, w]); };
  const under = (from, to) => { for (let x = from; x <= to; x += 1) if (bottom[x] >= 0) pts.push([x, bottom[x] + 1, -1, 1]); };
  const side = (x, y0, y1, flip, w) => {
    if (!Number.isFinite(y0) || !Number.isFinite(y1) || y0 < 0 || y1 < 0) return;
    const step = y1 > y0 ? 1 : -1;
    for (let k = 0; k <= Math.abs(y1 - y0); k += 1) pts.push([x + 1, y0 + k * step, flip, w]);
  };
  over(bendStart(a0, b0), b0, 1);
  side(b0, top[b0], bottom[b0], 1, 1);
  // Each hop to a new letter marks the point it lands on
  const hops = [];
  hops.push(pts.length);
  under(a1, b1);
  side(b1, bottom[b1], top[b1], -1, 1);
  hops.push(pts.length);
  over(a2, b2, SLOW);
  hops.push(pts.length);
  over(bendStart(a3, b3), b3, SLOW);
  side(b3, top[b3], bottom[b3] + 1, 1, SLOW);
  hops.forEach((i) => { if (pts[i]) pts[i][4] = true; });
  // Cumulative travel time along the route, slower stretches weigh more
  const cost = [0];
  for (let k = 1; k < pts.length; k += 1) {
    cost.push(cost[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) * pts[k][3]);
  }
  return { pts, cost, total: cost[cost.length - 1] };
}

const pointAt = ({ pts, cost }, c) => {
  let lo = 0;
  let hi = cost.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cost[mid] <= c) lo = mid; else hi = mid;
  }
  const f = cost[hi] > cost[lo] ? (c - cost[lo]) / (cost[hi] - cost[lo]) : 0;
  return [0, 1].map((k) => pts[lo][k] + (pts[hi][k] - pts[lo][k]) * f).concat(pts[f < 0.5 ? lo : hi][2], !!pts[hi][4]);
};

export default function useRainbowSweep(ref, textRef, word, fontSize, seconds = 42) {
  useEffect(() => {
    const el = ref.current;
    const textEl = textRef.current;
    if (!el || !textEl) return undefined;
    let raf;
    let path = null;
    let pos = null;
    let prevTarget = null;
    let lastT = 0;
    let lastMeasure = 0;
    let vis = 0;
    const measure = () => {
      const p = buildPath(measureEdges(textEl, word));
      path = p.pts.length > 1 && Number.isFinite(p.total) && p.total > 0 ? p : null;
    };
    document.fonts.ready.then(measure);
    const tick = (ts) => {
      // Retry sparingly until the word is laid out
      if (!path && document.fonts.status === 'loaded' && ts - lastMeasure > 1000) {
        lastMeasure = ts;
        measure();
      }
      if (path) {
        const t = ((ts * 0.001) / seconds) % 1;
        // New lap: jump back to the start instead of gliding across the word
        if (t < lastT) pos = null;
        lastT = t;
        // Eased over the whole lap, so it sets off and arrives gently
        const e = t * t * (3 - 2 * t);
        const c = e * path.total;
        const [x, y, flip, jumping] = pointAt(path, c);
        const [ax, ay] = pointAt(path, Math.max(0, c - 6));
        const [bx, by] = pointAt(path, Math.min(path.total, c + 6));
        const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
        // Hidden while hopping to the next letter, fading just before and after
        const hop = jumping || pointAt(path, Math.min(path.total, c + LEAD))[3] || pointAt(path, Math.max(0, c - LEAD))[3];
        const target = [x, y, angle, flip];
        // Across a gap between letters it jumps instead of gliding, unseen
        const gap = jumping || (hop && prevTarget && Math.hypot(target[0] - prevTarget[0], target[1] - prevTarget[1]) > 3);
        prevTarget = target;
        pos = pos && !gap ? pos.map((v, k) => v + (target[k] - v) * 0.04) : target;
        vis = pos === target ? 0 : vis + ((hop ? 0 : 1) - vis) * (hop ? 0.35 : 0.08);
        el.style.setProperty('--gx', `${pos[0]}px`);
        el.style.setProperty('--gy', `${pos[1]}px`);
        el.style.setProperty('--ga', `${pos[2]}deg`);
        el.style.setProperty('--gs', `${pos[3]}`);
        el.style.setProperty('--go', `${Math.min(1, t / FADE, (1 - t) / FADE) * vis}`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ref, textRef, word, fontSize, seconds]);
}