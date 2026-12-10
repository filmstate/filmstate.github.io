import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SectionHead from '@/components/home/SectionHead';
import { RAINBOW } from '@/components/SectionDivider';

/**
 * Genre doors: each tile is a plain typographic slab that lights its bottom
 * hairline in the theme's rainbow when hovered, and opens the catalogue
 * pre-filtered to that genre.
 */
export default function GenreTiles({ genres = [] }) {
  const tiles = genres.slice(0, 16);
  if (!tiles.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <SectionHead kicker="The catalogue" title="Browse by genre" note="Sixteen doors into the archive" href="/browse" linkLabel="All films" />

      <div className="mt-6 grid grid-cols-2 gap-3 min-[768px]:grid-cols-3 min-[1200px]:grid-cols-4">
        {tiles.map((genre, i) => (
          <Link
            key={genre.id}
            to={`/browse?genre=${encodeURIComponent(genre.name)}`}
            className="genre-tile group relative flex h-[92px] items-center justify-between overflow-hidden border px-4 transition-colors"
          >
            <span className="genre-tile-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="genre-index pointer-events-none absolute right-3 top-2 font-display text-[11px] leading-none tracking-[0.1em] transition-colors duration-300 group-hover:text-zinc-400">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="relative text-title-notch text-zinc-300 transition-colors group-hover:text-white">{genre.name}</span>
            <ArrowUpRight className="h-4 w-4 text-zinc-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: RAINBOW }}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}