import React from 'react';

/**
 * Clip path shaped like a projection screen in a theatre: the top edge dips
 * gently inward from the corners with a lighter matching dip along the bottom,
 * so both edges read as one balanced concave screen.
 */
export default function CinemaScreenClip() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <clipPath id="cinemaScreen" clipPathUnits="objectBoundingBox">
          <path d="M0,0 Q0.5,0.025 1,0 L1,1 Q0.5,0.98 0,1 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}