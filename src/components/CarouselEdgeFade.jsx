import React from 'react';

/**
 * Light edge treatment on both sides of the barrel carousel: a soft blur that
 * fades out toward the centre, so the outer cards stay visible but slightly
 * out of focus. Purely decorative.
 */
// Many closely-spaced stops on a gentle ease-out curve: the blur thins out
// gradually instead of ending on a visible line.
const STOPS = [
  [0, 1], [12, 0.94], [24, 0.85], [36, 0.72], [48, 0.57],
  [60, 0.42], [70, 0.29], [80, 0.18], [88, 0.1], [94, 0.04], [100, 0],
];
const ramp = (dir) =>
  `linear-gradient(to ${dir}, ${STOPS.map(([p, a]) => `rgba(0,0,0,${a}) ${p}%`).join(', ')})`;
const MASK_RIGHT = ramp('right');
const MASK_LEFT = ramp('left');

// Narrow outermost band: a much heavier blur over the last ~20px, faded out
// over its own width so it melts into the wide soft band behind it.
const EDGE = 'linear-gradient(to DIR, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 40%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0) 100%)';

export default function CarouselEdgeFade() {
  return (
    <>
      {/* Solid ink wash over the very edge: the last pixels dissolve into the
          page background so no card boundary is left visible. */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[20px]"
        style={{ background: 'linear-gradient(to right, rgba(var(--fade-ink),0.9) 0%, rgba(var(--fade-ink),0.7) 30%, rgba(var(--fade-ink),0.4) 60%, rgba(var(--fade-ink),0.15) 82%, rgba(var(--fade-ink),0) 100%)' }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[20px]"
        style={{ background: 'linear-gradient(to left, rgba(var(--fade-ink),0.9) 0%, rgba(var(--fade-ink),0.7) 30%, rgba(var(--fade-ink),0.4) 60%, rgba(var(--fade-ink),0.15) 82%, rgba(var(--fade-ink),0) 100%)' }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[22px] backdrop-blur-[18px]"
        style={{ maskImage: EDGE.replace('DIR', 'right'), WebkitMaskImage: EDGE.replace('DIR', 'right') }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[22px] backdrop-blur-[18px]"
        style={{ maskImage: EDGE.replace('DIR', 'left'), WebkitMaskImage: EDGE.replace('DIR', 'left') }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[12%] backdrop-blur-[6px]"
        style={{ maskImage: MASK_RIGHT, WebkitMaskImage: MASK_RIGHT }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[12%] backdrop-blur-[6px]"
        style={{ maskImage: MASK_LEFT, WebkitMaskImage: MASK_LEFT }}
      />
    </>
  );
}