import React from 'react';
import { Bookmark, BookmarkCheck, Play, Star } from 'lucide-react';
import { backdropUrl, posterUrl } from '@/lib/tmdb';

const compactNumber = (value) =>
  value ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value) : null;

const seasonWord = (count) => (count === 1 ? '1 season' : `${count} seasons`);

/**
 * A show opens the way a film does: one wide still, the name set in the
 * display face, and the two doors — play the trailer, keep it for later.
 */
export default function TvHero({ show, onPlay, onSave, saved }) {
  if (!show) return null;

  const still = backdropUrl(show.backdrop, 'w1280') || posterUrl(show.poster, 'w780');
  const meta = [
    show.year,
    show.seasons_count ? seasonWord(show.seasons_count) : null,
    show.status,
    (show.genres || [])[0],
  ].filter(Boolean);

  return (
    <>
      <div className="on-media relative mt-6 aspect-[2.35/1] overflow-hidden bg-zinc-900 max-[767px]:-mx-6 max-[767px]:mt-4 max-[767px]:aspect-[16/10]">
        {still ? <img src={still} alt="" className="h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/20" />

        {onPlay ? (
          <button
            type="button"
            onClick={onPlay}
            aria-label="Play trailer"
            className="group absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-white/50 bg-black/30 text-white/90 backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-white group-hover:bg-black/50">
              <Play size={22} className="translate-x-[2px]" fill="currentColor" />
            </span>
          </button>
        ) : null}

        {show.rating ? (
          <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] leading-none text-white backdrop-blur-sm">
            <Star size={11} className="fill-amber-300 text-amber-300" />
            {show.rating.toFixed(1)}
            {show.votes ? <span className="text-white/60">· {compactNumber(show.votes)}</span> : null}
          </span>
        ) : null}
      </div>

      <div
        className="h-px w-full"
        style={{
          background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)',
          animation: 'dividerHue 3s linear infinite',
          transform: 'scaleY(0.5)',
        }}
      />

      <div className="px-1 pt-8 max-[767px]:px-0 max-[767px]:pt-6">
        <h1 className="font-display text-[38px] leading-[1.08] tracking-[-0.02em] text-zinc-100 max-[767px]:text-[28px]">
          {show.title}
        </h1>

        {meta.length ? <p className="mt-4 text-caption-label text-zinc-500">{meta.join('  ·  ')}</p> : null}

        {show.tagline ? (
          <p className="mt-5 max-w-[720px] text-[17px] italic leading-snug text-zinc-300">“{show.tagline}”</p>
        ) : null}

        {show.overview ? (
          <p className="mt-5 max-w-[760px] text-[15px] leading-relaxed text-zinc-400">{show.overview}</p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {onPlay ? (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2 text-caption-plain text-zinc-100 transition-colors hover:border-white hover:text-white"
            >
              <Play size={13} fill="currentColor" />
              Play trailer
            </button>
          ) : null}

          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-5 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
          >
            {saved ? <BookmarkCheck size={15} className="text-green-400" /> : <Bookmark size={15} />}
            {saved ? 'In my watchlist' : 'Save to watchlist'}
          </button>
        </div>
      </div>
    </>
  );
}