import React from 'react';
import { Link } from 'react-router-dom';
import { moviePath } from '@/lib/movieLinks';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One arrival: its poster, the day it lands, and nothing else in the way. */
export default function ReleaseCard({ item }) {
  const date = item?.release ? new Date(`${item.release}T00:00:00`) : null;
  const valid = date && !Number.isNaN(date.getTime());

  return (
    <Link to={moviePath(item)} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden bg-white/5 ring-1 ring-white/10 transition-colors duration-300 group-hover:ring-white/35">
        {item.poster_url ? (
          <img
            src={item.poster_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-[600ms] ease-out group-hover:scale-[1.04]"
          />
        ) : null}

        {valid ? (
          <span className="on-media absolute left-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            {date.getDate()} {MONTHS[date.getMonth()]}
          </span>
        ) : null}
      </div>

      <h3 className="mt-2.5 text-title-notch text-zinc-200 transition-colors group-hover:text-white">
        {item.title}
      </h3>
      <p className="mt-1 text-caption-italic text-zinc-500">
        {valid ? `${MONTHS[date.getMonth()]} ${date.getFullYear()}` : item.year || 'Dated soon'}
      </p>
    </Link>
  );
}