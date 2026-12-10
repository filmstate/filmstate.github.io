import React from 'react';

// Bookmark drawn as a bare geometric outline: straight segments, mitred
// corners, no radii and no antialiasing softness — matches the play triangle
// and heart glyphs used elsewhere in the player.
export default function SaveBookmarkIcon({ size = 16, filled = false, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        d="M4 2 H12 V14 L8 10 L4 14 Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeMiterlimit="10"
      />
    </svg>
  );
}