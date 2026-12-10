import React from 'react';

// The heading occupies the same left column the brand wordmark sits in
const HEADING_WIDTH = 128;

/**
 * Static "More For You" heading + tag row.
 */
export default function StickyFilterRow({ children, spacious = false }) {
  const headingWidth = HEADING_WIDTH;

  return (
    <div className={`mt-[70px] max-[767px]:mt-[40px] ${spacious ? 'mb-[100px]' : 'mb-[60px]'} flex flex-wrap items-center justify-start gap-y-3`}>
      <h2 className="text-section-label whitespace-nowrap min-[768px]:max-[1024px]:!w-full" style={{ width: headingWidth, minWidth: 'max-content' }}>
        More For You
      </h2>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-[767px]:w-full max-[767px]:flex-nowrap">{children}</div>
    </div>
  );
}