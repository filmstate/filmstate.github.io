import React from 'react';
import { Link } from 'react-router-dom';
import { profileUrl } from '@/lib/tmdb';
import { personPath } from '@/lib/personLinks';

/** People in the results: a face, a name, and what they do. */
export default function PersonRow({ people = [] }) {
  if (!people.length) return null;

  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-6 min-[768px]:grid-cols-5 min-[768px]:gap-x-5 min-[1100px]:grid-cols-6">
      {people.map((person) => (
        <Link key={person.id} to={personPath(person)} className="group block">
          <div className="aspect-[2/3] overflow-hidden bg-white/5 ring-1 ring-white/10 transition-colors duration-300 group-hover:ring-white/35">
            {person.profile ? (
              <img
                src={profileUrl(person.profile)}
                alt={person.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-[600ms] ease-out group-hover:scale-[1.04]"
              />
            ) : null}
          </div>
          <h3 className="mt-2.5 text-title-notch text-zinc-200 transition-colors group-hover:text-white">
            {person.title}
          </h3>
          <p className="mt-1 truncate text-caption-italic text-zinc-500">
            {(person.known_for || []).length ? person.known_for.join(' · ') : person.department || 'Cast & crew'}
          </p>
        </Link>
      ))}
    </div>
  );
}