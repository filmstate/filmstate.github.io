import React, { useEffect, useRef, useState } from 'react';

const RAIL = 150;
const DOT = 6;
const HIT = 8;
const STOPS = ['#9A9BD8', '#65C5E0', '#F5D38A', '#F080A5'];
const GRADIENT = `linear-gradient(to bottom, ${STOPS[0]} 0%, ${STOPS[1]} 33%, ${STOPS[2]} 66%, ${STOPS[3]} 100%)`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Colour of the rail's gradient at a given progress (0..1)
const colorAt = (p) => {
  const seg = Math.min(Math.floor(p * 3), 2);
  const t = p * 3 - seg;
  const a = hex(STOPS[seg]);
  const b = hex(STOPS[seg + 1]);
  const mix = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${mix.join(', ')})`;
};

/**
 * Sticky vertical gradient rail whose dot tracks scroll progress through the
 * given section. Travel speed adapts to the section's measured height, so any
 * number of grid rows maps onto the same 150px rail.
 */
export default function ScrollProgressRail({ target }) {
  const [progress, setProgress] = useState(0);
  const [centerY, setCenterY] = useState(null);
  const frame = useRef(0);

  useEffect(() => {
    if (!target) return;

    const measure = () => {
      const rect = target.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const p = (window.scrollY - top) / scrollable;
      setProgress(Math.min(Math.max(p, 0), 1));

      // Ride the first mosaic row upward, then lock at the viewport centre
      const row = target.querySelector('[data-elastic-row]');
      const viewportCenter = window.innerHeight / 2;
      if (!row) {
        setCenterY(viewportCenter);
        return;
      }
      // Rail's top edge starts level with the first row's top edge (the row
      // carries 24px of vertical padding for the elastic-scroll overflow)
      const r = row.getBoundingClientRect();
      setCenterY(Math.max(r.top + 24 + RAIL / 2, viewportCenter));
    };

    const onScroll = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [target]);

  const dotColor = colorAt(progress);

  return (
    <div
      aria-hidden="true"
      className="fixed right-5 -translate-y-1/2 z-20 pointer-events-none transition-[top] duration-200 ease-out"
      style={{ height: RAIL, width: HIT, top: centerY == null ? '50%' : centerY }}
    >
      <div
        className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 opacity-70"
        style={{ width: 3, background: GRADIENT }}
      />
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{
          width: DOT,
          height: DOT,
          transition: 'transform 80ms ease-out, background 200ms linear, box-shadow 200ms linear',
          background: dotColor,
          boxShadow: `0 0 6px 1px ${dotColor}`,
          transform: `translate(-50%, ${progress * (RAIL - DOT)}px)`,
        }}
      />
    </div>
  );
}