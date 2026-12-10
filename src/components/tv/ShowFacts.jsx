import React from 'react';
import { providerLogoUrl } from '@/lib/tmdb';

const longDate = (iso) => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * The show's record: who made it, how much of it there is, and the services
 * carrying it — the same grid the films use.
 */
export default function ShowFacts({ show, providers = [] }) {
  if (!show) return null;

  const facts = [
    ['Created by', (show.created_by || []).join(', ')],
    ['Networks', (show.networks || []).map((n) => n.name).join(', ')],
    ['Seasons', show.seasons_count ? String(show.seasons_count) : null],
    ['Episodes', show.episodes_count ? String(show.episodes_count) : null],
    ['First aired', longDate(show.first_air)],
    ['Last aired', show.in_production ? 'Still running' : longDate(show.last_air)],
    ['Language', show.language ? show.language.toUpperCase() : null],
    ['Country', show.countries],
    ['Type', show.type],
    ['Status', show.status],
    ['Certificate', show.certification],
  ].filter(([, value]) => value);

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      {facts.length ? (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 min-[768px]:gap-x-10 min-[768px]:gap-y-6 min-[1024px]:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-caption-label text-zinc-600">{label}</dt>
              <dd className="mt-2 text-caption-plain text-zinc-200">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {providers.length ? (
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="text-caption-label text-zinc-600">Streaming on</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {providers.map((p) => (
              <span
                key={p.name}
                className="flex items-center gap-2 rounded-[9px] border border-white/10 bg-white/5 px-2.5 py-2"
              >
                {p.logo ? (
                  <img src={providerLogoUrl(p.logo)} alt="" loading="lazy" className="h-6 w-6 rounded-[5px] object-cover" />
                ) : null}
                <span className="text-caption-plain text-zinc-300">{p.name}</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}