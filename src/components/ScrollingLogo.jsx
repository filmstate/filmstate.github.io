import React from 'react';
import WordmarkLink from '@/components/WordmarkLink';

/**
 * The small brand mark lives in the sticky bar on every route and links home.
 * The big ASCII animation now signs off the page from the footer instead.
 */
export default function ScrollingLogo() {
  return (
    <div className="fixed left-6 top-0 flex h-[56px] translate-y-[3px] items-center z-[70]">
      <WordmarkLink />
    </div>
  );
}