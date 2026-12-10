import React from 'react';
import { Link } from 'react-router-dom';
import { moviePath } from '@/lib/movieLinks';

/** The films they made rather than appeared in, as a quiet record line by line. */
export default function PersonCrew({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <h2 className="mb-8 text-section-label max-[767px]:mb-6">Behind the camera</h2>
      <ul className="border-t border-white/10">
        {items.map((film) => (
          <li key={film.id} className="border-b border-white/10">
            <Link to={moviePath(film)} className="group flex items-baseline justify-between gap-6 py-3.5">
              <span className="min-w-0 truncate">
                <span className="text-caption-plain text-zinc-200 transition-colors group-hover:text-white">{film.title}</span>
                <span className="ml-3 text-caption-italic text-zinc-500">{film.job}</span>
              </span>
              <span className="shrink-0 text-caption-label text-zinc-600">{film.year}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}