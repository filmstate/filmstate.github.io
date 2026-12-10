import React from 'react';

/** Full synopsis block, every line at full strength. */
export default function BookSynopsis({ text }) {
  const copy = text || 'Loading details…';

  return <p className="text-caption-italic normal-case leading-[1.6] text-zinc-300 line-clamp-4">{copy}</p>;
}