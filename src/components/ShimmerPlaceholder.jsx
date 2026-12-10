import React from 'react';

// Quicker, near-continuous sweep: the light re-enters almost as it leaves
const SWEEP = '4.5s';

/**
 * Resting search placeholder: a soft light band travels across the words at the
 * same pace the carousel turns.
 */
export default function ShimmerPlaceholder({ text }) {
  return (
    <span
      className="pointer-events-none absolute left-[34px] top-1/2 -translate-y-1/2 select-none text-caption-italic"
      style={{
        backgroundImage:
          'linear-gradient(100deg, #8a8a92 0%, #8a8a92 38%, #f4f4f5 50%, #8a8a92 62%, #8a8a92 100%)',
        backgroundSize: '190% 100%',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        paddingRight: '6px',
        animation: `shimmerSweep ${SWEEP} linear infinite`,
        animationDelay: '-1.4s',
      }}
    >
      {text}
    </span>
  );
}