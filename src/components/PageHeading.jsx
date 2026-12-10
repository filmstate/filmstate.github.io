import React from 'react';

/**
 * Dominant page anchor: one quiet poetic kicker above a large display H1.
 */
export default function PageHeading({ kicker, title }) {
  return (
    <header className="flex flex-col gap-1">
      {kicker && <p className="text-caption-italic text-zinc-500">{kicker}</p>}
      <h1 className="font-display text-[40px] sm:text-[49px] font-thin leading-[1.05] tracking-[-0.0176em] text-zinc-200">
        {title}
      </h1>
    </header>
  );
}