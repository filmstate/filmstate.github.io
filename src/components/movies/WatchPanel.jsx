import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { providerLogoUrl } from '@/lib/tmdb';
import { movieStatePage } from '@/lib/movieLinks';

/**
 * The film's watch card: one focused recommendation — MovieState, where the
 * film's own page lives — and below it the legal services streaming the film,
 * each in its brand mark.
 */
export default function WatchPanel({ movie, providers = [], upcoming = null }) {
  const watchPage = movie?.id ? `https://www.themoviedb.org/movie/${movie.id}/watch` : null;
  const tileClass =
    'group flex min-w-0 items-center gap-2 rounded-[9px] border border-white/10 bg-white/5 px-2.5 py-2 transition-colors hover:border-white/30';

  return (
    <aside className="relative h-fit overflow-hidden rounded-[14px] border border-white/15 bg-white/5 p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.22) 0%, rgba(34,211,238,0.10) 45%, transparent 72%)' }}
      />

      <div className="relative">
        {upcoming ? (
          <>
            <p className="text-caption-label text-zinc-500">Not yet released</p>
            <p className="mt-4 font-display text-[20px] leading-tight text-zinc-100">In cinemas {upcoming}</p>
            <p className="mt-3 text-caption-italic text-zinc-500">
              Streaming doors open once the film is out. Save it to your watchlist and the date stays with you.
            </p>
          </>
        ) : (
          <>
            <p className="text-caption-label text-zinc-500">Recommended watch</p>

            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[7px] border border-white/15 bg-white/10 font-display text-[17px] leading-none text-zinc-100">
                M
              </span>
              <div>
                <p className="text-title-notch text-zinc-100">MovieState</p>
                <p className="text-caption-italic text-zinc-500">Full film · multi-server player</p>
              </div>
            </div>

            <a
              href={movieStatePage(movie)}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 flex items-center justify-between gap-2 rounded-full bg-white px-5 py-3 text-caption-label text-black ring-1 ring-white/20 transition-transform duration-300 hover:scale-[1.02]"
            >
              <span>Watch on MovieState</span>
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-[2px] group-hover:translate-x-[2px]" />
            </a>

            <p className="mt-3 text-center text-caption-italic text-zinc-600">Opens the film's own page on MovieState</p>
          </>
        )}

        {!upcoming && providers.length ? (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-caption-label text-zinc-600">Legal streaming</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {providers.map((provider) => {
                const content = (
                  <>
                    {provider.logo ? (
                      <img
                        src={providerLogoUrl(provider.logo)}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-[6px] object-cover ring-1 ring-white/15"
                      />
                    ) : null}
                    <span className="truncate text-caption-italic text-zinc-400 transition-colors group-hover:text-white">
                      {provider.name}
                    </span>
                  </>
                );

                return watchPage ? (
                  <a
                    key={provider.name}
                    href={watchPage}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Where to watch ${movie?.title || 'this film'}`}
                    className={tileClass}
                  >
                    {content}
                  </a>
                ) : (
                  <span key={provider.name} className={tileClass}>
                    {content}
                  </span>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}