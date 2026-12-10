import React, { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import ActionButtons from '@/components/ActionButtons';
import { cardSubtitle } from '@/lib/cardSubtitle';

const formatDay = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

/**
 * A 2:3 poster built on the same card language as the mosaic: the artwork
 * blooms and lifts over its neighbours on hover, the save control rises out of
 * a bottom scrim, and the caption reads in the theme's title / italic pair.
 *
 * The still fades up from the card's own surface once it has decoded, so a slow
 * poster arrives instead of popping in.
 */
export default function PosterCard({ item, rank = null, mark = {}, onOpen, onAct }) {
  const src = item.poster_url || item.backdrop_url || item.cover_art_url;
  const upcoming = item.release && new Date(`${item.release}T00:00:00`) > new Date();
  const caption = upcoming ? `In cinemas ${formatDay(item.release)}` : cardSubtitle(item);

  // A still already in the cache fires no load event: ask it once on mount
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <div className="group poster-card relative w-[150px] shrink-0 min-[768px]:hover:z-30 min-[768px]:hover:scale-[1.12] sm:w-[164px] lg:w-[178px]">
      {rank ? (
        <span
          aria-hidden="true"
          className="rank-mark pointer-events-none absolute bottom-[44px] left-1 z-20 select-none font-display text-[52px] leading-none tracking-[-0.05em] min-[768px]:bottom-[46px] min-[768px]:text-[68px]"
        >
          {rank}
        </span>
      ) : null}

      <div
        role="button"
        tabIndex={0}
        aria-label={item.title}
        onClick={() => onOpen?.(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen?.(item);
          }
        }}
        className="relative z-10 block w-full cursor-pointer overflow-hidden bg-white/5 ring-1 ring-white/10 outline-none transition-colors duration-300 hover:ring-white/35 focus-visible:ring-white"
      >
        <div className="aspect-[2/3] w-full overflow-hidden">
          <img
            ref={imgRef}
            src={src}
            alt={item.title}
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition duration-[600ms] ease-out group-hover:scale-[1.06] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        <div className="on-media pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {item.rating ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 bg-black/60 px-1.5 py-[3px] text-[11px] leading-none text-white/90 backdrop-blur-sm">
            <Star className="h-[10px] w-[10px] fill-amber-300 text-amber-300" />
            {item.rating.toFixed(1)}
          </span>
        ) : null}

        <div
          className={`on-media absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2 transition-opacity duration-200 ${
            mark.saved ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <ActionButtons mark={mark} onAct={(t) => onAct?.(item, t)} compact saveOnly />
        </div>
      </div>

      <div className="relative z-10 mt-2">
        <h3 className="truncate text-title-notch text-zinc-200 transition-colors group-hover:text-white">{item.title}</h3>
        <p className="truncate text-caption-italic text-zinc-500">{caption}</p>
      </div>
    </div>
  );
}