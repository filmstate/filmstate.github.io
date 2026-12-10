import React from 'react';
import { Play, Star } from 'lucide-react';
import SaveBookmarkIcon from '@/components/SaveBookmarkIcon';
import SectionHead from '@/components/home/SectionHead';
import { RAINBOW } from '@/components/SectionDivider';

/**
 * The frame of the day: the film's own poster stands on the still, lit from
 * behind, with the whole pitch beside it. The pick rotates through the home
 * feeds, so this corner is never the same film for long.
 */
export default function Spotlight({ item, source, href, mark = {}, onOpen, onAct }) {
  if (!item) return null;

  const meta = [item.year, item.genre, item.rating ? `${item.rating.toFixed(1)} / 10` : null].filter(Boolean);

  return (
    <section className="mt-24 max-[767px]:mt-14">
      <SectionHead kicker="Spotlight" title="The pick of the reel" note={source ? `From ${source}` : null} href={href} />

      <div
        onClick={() => onOpen?.(item)}
        className="on-media group relative mt-5 cursor-pointer overflow-hidden bg-white/5 ring-1 ring-white/10"
      >
        <div className="absolute inset-0">
          <img
            src={item.backdrop_url || item.cover_art_url}
            alt=""
            loading="lazy"
            decoding="async"
            className="spotlight-drift h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/25 to-transparent" />
        </div>

        <div className="relative flex items-end gap-7 p-7 pt-[150px] max-[767px]:min-h-[340px] max-[767px]:gap-4 max-[767px]:p-4 max-[767px]:pt-24">
          <img
            src={item.poster_url}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="aspect-[2/3] w-[190px] shrink-0 object-cover shadow-[0_30px_60px_-18px_rgba(0,0,0,0.95)] ring-1 ring-white/20 transition-transform duration-500 ease-out group-hover:-translate-y-1 max-[767px]:w-[104px]"
          />

          <div className="min-w-0 flex-1 pb-1">
            <h2 className="font-display text-[40px] font-normal leading-[1.02] tracking-[-0.028em] text-white max-[767px]:line-clamp-2 max-[767px]:text-[23px]">
              {item.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-italic text-zinc-300">
              {item.rating ? (
                <span className="flex items-center gap-1 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" />
                  {item.rating.toFixed(1)}
                </span>
              ) : null}
              {meta.map((part, i) => (
                <span key={i} className="flex items-center gap-3">
                  {i > 0 || item.rating ? <span className="text-zinc-600">&middot;</span> : null}
                  {part}
                </span>
              ))}
            </div>

            {item.overview ? (
              <p className="mt-3 max-w-xl text-caption-italic text-zinc-400 line-clamp-3 max-[767px]:line-clamp-2">
                {item.overview}
              </p>
            ) : null}

            <div
              className="mt-5 flex flex-wrap items-center gap-2 max-[767px]:grid max-[767px]:grid-cols-2 min-[768px]:gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onOpen?.(item)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-[9px] text-caption-label text-black transition-colors hover:bg-zinc-200 min-[768px]:px-6"
              >
                <Play className="h-3 w-3 fill-black" />
                View film
              </button>
              <button
                type="button"
                onClick={() => onAct?.(item, 'save')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-4 py-[9px] text-caption-label text-white transition-colors hover:border-white min-[768px]:px-5"
              >
                <SaveBookmarkIcon size={13} filled={!!mark.saved} className={mark.saved ? 'text-green-400' : 'text-white'} />
                {mark.saved ? 'In watchlist' : 'Watchlist'}
              </button>
            </div>
          </div>
        </div>

        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
          style={{ background: RAINBOW }}
        />
      </div>
    </section>
  );
}