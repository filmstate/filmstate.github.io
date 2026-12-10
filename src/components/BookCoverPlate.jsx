import React from 'react';
import { bookGridAspect } from '@/lib/bookGrid';

// The tallest the plate may stand: a narrow 2:3 paperback at full width
const MAX_RATIO = 3 / 2;
const COVER_FRAC = 0.82;

/**
 * Hero cover for the book panel: a flat plate centred in its half. The plate
 * takes the cover's own proportions, shrinking to fit so nothing is cropped.
 */
export default function BookCoverPlate({ item, width, height }) {
  const maxW = width * COVER_FRAC;
  // Keep at least 24px clear above and below the cover
  const maxH = Math.min(maxW * MAX_RATIO, height - 48);
  const ratio = bookGridAspect(item);
  const coverW = Math.min(maxW, maxH * ratio);

  return (
    <div className="shrink-0 flex items-center justify-center" style={{ width, height }}>
      <div
        className="relative"
        style={{
          width: coverW,
          height: coverW / ratio,
          boxShadow: '0 30px 60px -20px rgba(0,0,0,0.9)',
        }}
      >
        <img src={item.cover_art_url} alt="" className="w-full h-full object-contain" />
      </div>
    </div>
  );
}