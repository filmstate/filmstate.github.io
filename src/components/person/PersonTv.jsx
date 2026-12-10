import React from 'react';

/** The series they appeared in, as a quiet record line by line. */
export default function PersonTv({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 max-[767px]:mb-6">
        <h2 className="text-section-label">On television</h2>
        <p className="text-caption-italic text-zinc-500">{items.length} series, newest first</p>
      </div>

      <ul className="border-t border-white/10">
        {items.map((show) => (
          <li key={show.id} className="flex items-baseline justify-between gap-6 border-b border-white/10 py-3.5">
            <span className="min-w-0 truncate">
              <span className="text-caption-plain text-zinc-200">{show.title}</span>
              {show.character ? (
                <span className="ml-3 text-caption-italic text-zinc-500">{show.character}</span>
              ) : null}
            </span>
            <span className="shrink-0 text-caption-label text-zinc-600">{show.year}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}