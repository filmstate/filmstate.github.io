import React from 'react';

/** Light 3D hint for a flat cover: a thin darkened spine stripe along the left edge. */
export default function BookSpineHint() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-[7%]"
      style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.45), rgba(0,0,0,0.12) 55%, rgba(0,0,0,0))' }}
    />
  );
}