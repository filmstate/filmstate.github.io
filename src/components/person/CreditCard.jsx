import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { posterUrl } from '@/lib/tmdb';
import { moviePath } from '@/lib/movieLinks';

/** One film in someone's record: the poster, then what they did in it. */
export default function CreditCard({ film }) {
  const subtitle = [film.year, film.character || film.job].filter(Boolean).join(' · ');

  return (
    <Link to={moviePath(film)} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden bg-white/5 ring-1 ring-white/10 transition-colors duration-300 group-hover:ring-white/35">
        {film.poster ? (
          <img
            src={posterUrl(film.poster, 'w342')}
            alt={film.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-[600ms] ease-out group-hover:scale-[1.05]"
          />
        ) : null}

        {film.rating ? (
          <span className="on-media absolute left-2 top-2 flex items-center gap-1 bg-black/60 px-1.5 py-[3px] text-[11px] leading-none text-white/90 backdrop-blur-sm">
            <Star className="h-[10px] w-[10px] fill-amber-300 text-amber-300" />
            {film.rating.toFixed(1)}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 truncate text-title-notch text-zinc-200 transition-colors group-hover:text-white">{film.title}</h3>
      {subtitle ? <p className="truncate text-caption-italic text-zinc-500">{subtitle}</p> : null}
    </Link>
  );
}