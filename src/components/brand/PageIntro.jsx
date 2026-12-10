import React from 'react';
import SectionDivider from '@/components/SectionDivider';

/**
 * Inner pages open the way the home feed does: a quiet kicker, a display
 * headline, an optional note and the rainbow hairline underneath.
 */
export default function PageIntro({ kicker, title, note }) {
  return (
    <header className="mb-9 max-[767px]:mb-7">
      <div className="min-w-0">
        {kicker ? <p className="text-section-label">{kicker}</p> : null}
        <h1 className="mt-2.5 font-display text-[34px] leading-[1.06] tracking-[-0.024em] text-zinc-100 max-[767px]:text-[27px]">
          {title}
        </h1>
      </div>

      {note ? <p className="mt-3 text-caption-italic text-zinc-500">{note}</p> : null}

      <SectionDivider className="!mb-0 !mt-5" />
    </header>
  );
}