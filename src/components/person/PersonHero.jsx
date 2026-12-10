import React, { useState } from 'react';
import { Instagram, Twitter, Facebook, ExternalLink } from 'lucide-react';
import { profileUrl } from '@/lib/tmdb';

const SOCIALS = [
  ['instagram', Instagram, 'Instagram', 'instagram.com'],
  ['twitter', Twitter, 'X', 'x.com'],
  ['facebook', Facebook, 'Facebook', 'facebook.com'],
];

/**
 * The person's portrait and their own words: name, what they do, where they
 * come from, the biography — and the places they keep an account.
 */
export default function PersonHero({ person }) {
  const [open, setOpen] = useState(false);
  const bio = person.biography || '';
  const long = bio.length > 520;
  const meta = [
    person.department,
    person.place_of_birth,
    person.birthday ? `b. ${String(person.birthday).slice(0, 4)}` : null,
  ].filter(Boolean);

  return (
    <section className="mt-6 grid gap-x-12 gap-y-9 max-[899px]:justify-items-center max-[899px]:gap-y-7 max-[899px]:text-center min-[900px]:grid-cols-[280px_1fr]">
      <div className="on-media relative aspect-[2/3] w-full max-w-[280px] overflow-hidden bg-white/5 ring-1 ring-white/10 max-[899px]:max-w-[188px]">
        {person.profile ? (
          <img src={profileUrl(person.profile, 'h632')} alt={person.name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-[64px] text-zinc-700">
            {person.name.slice(0, 1)}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-section-label">{person.department || 'In the industry'}</p>

        <h1 className="mt-3 font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-zinc-100 max-[767px]:text-[30px]">
          {person.name}
        </h1>

        {meta.length ? <p className="mt-4 text-caption-label text-zinc-500">{meta.join('  ·  ')}</p> : null}

        {bio ? (
          <>
            <p className={`mt-6 max-w-[760px] text-[15px] leading-relaxed text-zinc-400 ${open ? '' : 'line-clamp-6'}`}>
              {bio}
            </p>
            {long ? (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="mt-3 text-caption-italic text-zinc-500 transition-colors hover:text-white"
              >
                {open ? 'Read less' : 'Read more'}
              </button>
            ) : null}
          </>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center gap-3 max-[899px]:mt-6 max-[899px]:justify-center">
          {SOCIALS.map(([key, Icon, label, host]) =>
            person.socials?.[key] ? (
              <a
                key={key}
                href={`https://www.${host}/${person.socials[key]}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-white hover:text-white"
              >
                <Icon size={15} />
              </a>
            ) : null,
          )}

          {person.socials?.imdb ? (
            <a
              href={`https://www.imdb.com/name/${person.socials.imdb}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
            >
              IMDb
              <ExternalLink size={13} />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}