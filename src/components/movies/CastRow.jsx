import React from 'react';
import { Link } from 'react-router-dom';
import { profileUrl } from '@/lib/tmdb';
import { personPath } from '@/lib/personLinks';

export default function CastRow({ cast = [] }) {
  if (!cast.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <h2 className="mb-8 text-section-label max-[767px]:mb-6">In front of the camera</h2>
      <div className="no-scrollbar flex gap-7 overflow-x-auto pb-2 max-[767px]:-mx-6 max-[767px]:gap-5 max-[767px]:px-6">
        {cast.map((person) => (
          <Link key={person.id} to={personPath(person)} className="group w-[104px] shrink-0">
            <div className="h-[132px] w-[104px] overflow-hidden bg-white/5 ring-1 ring-white/10 transition-colors duration-300 group-hover:ring-white/35">
              {person.profile ? (
                <img
                  src={profileUrl(person.profile)}
                  alt={person.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-[600ms] ease-out group-hover:scale-[1.05]"
                />
              ) : null}
            </div>
            <p className="mt-3 text-title-notch text-zinc-200 transition-colors group-hover:text-white">{person.name}</p>
            <p className="mt-1 line-clamp-2 text-caption-italic text-zinc-500">{person.character}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}