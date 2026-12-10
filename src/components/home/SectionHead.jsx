import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Every home section opens the same way: a quiet kicker, a display headline and
 * an optional note or link pushed to the right edge.
 */
export default function SectionHead({ kicker, title, note, href, linkLabel = 'See all' }) {
  return (
    <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        {kicker ? <p className="text-section-label">{kicker}</p> : null}
        <h2 className="mt-2 font-display text-[24px] font-normal leading-[1.12] tracking-[-0.022em] text-zinc-100 max-[767px]:text-[20px]">
          {title}
        </h2>
      </div>
      <div className="flex items-center gap-6">
        {note ? <p className="text-caption-italic text-zinc-500">{note}</p> : null}
        {href ? (
          <Link
            to={href}
            className="group relative z-10 -my-2 inline-flex items-center gap-2 py-2 text-caption-italic text-zinc-400 transition-colors hover:text-white"
          >
            {linkLabel}
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}