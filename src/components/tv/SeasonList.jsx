import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { backdropUrl, fetchTmdb } from '@/lib/tmdb';

const pad = (n) => String(n).padStart(2, '0');

const shortDate = (iso) => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * The show's run, season by season. One season opens at a time and its episodes
 * are fetched only when asked for, so a twenty-season series costs one call.
 */
export default function SeasonList({ showId, seasons = [] }) {
  const [open, setOpen] = useState(seasons[0]?.number ?? null);
  const [episodes, setEpisodes] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || episodes[open]) return undefined;
    let alive = true;
    setLoading(true);
    fetchTmdb({ action: 'season', id: showId, season: open })
      .then((res) => {
        if (alive) setEpisodes((prev) => ({ ...prev, [open]: res.episodes || [] }));
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [open, showId, episodes]);

  if (!seasons.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-section-label">Seasons</h2>
        <p className="text-caption-italic text-zinc-600">{seasons.length} to open</p>
      </div>

      <div className="mt-6 border-t border-white/10">
        {seasons.map((season) => {
          const isOpen = open === season.number;
          const list = episodes[season.number];
          return (
            <div key={season.number} className="border-b border-white/10">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : season.number)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
              >
                <span className="w-8 shrink-0 font-display text-[15px] text-zinc-600">{pad(season.number)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-title-notch text-zinc-200">{season.name}</span>
                  <span className="mt-1 block text-caption-italic text-zinc-500">
                    {[
                      season.episodes ? `${season.episodes} episodes` : null,
                      season.air_date ? String(season.air_date).slice(0, 4) : null,
                    ]
                      .filter(Boolean)
                      .join('  ·  ')}
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isOpen ? (
                <div className="pb-6 pl-0 min-[768px]:pl-12">
                  {loading && !list ? (
                    <div className="flex items-center justify-center py-10">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-800 border-t-white" />
                    </div>
                  ) : null}

                  {list?.length ? (
                    list.map((ep) => (
                      <article key={ep.number} className="flex gap-4 border-t border-white/5 py-4 max-[767px]:gap-3">
                        <div className="w-[132px] shrink-0 max-[767px]:w-[92px]">
                          <div className="aspect-video overflow-hidden rounded-[6px] bg-white/5 ring-1 ring-white/10">
                            {ep.still ? (
                              <img
                                src={backdropUrl(ep.still, 'w300')}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-caption-label text-zinc-500">
                              S{pad(season.number)} · E{pad(ep.number)}
                            </p>
                            <p className="shrink-0 text-caption-italic text-zinc-600">{shortDate(ep.air_date)}</p>
                          </div>
                          <h3 className="mt-1.5 text-title-notch text-zinc-200">{ep.name}</h3>
                          {ep.overview ? (
                            <p className="mt-1.5 line-clamp-2 text-caption-italic text-zinc-500">{ep.overview}</p>
                          ) : null}
                        </div>
                      </article>
                    ))
                  ) : null}

                  {list && !list.length ? (
                    <p className="py-6 text-caption-italic text-zinc-500">No episodes listed for this season yet.</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}