import React from 'react';
import { RATINGS, RUNTIMES, LANGUAGES, COUNTRIES, SORTS, YEARS } from '@/lib/discoverOptions';

const SELECT =
  'filter-select h-[38px] w-full cursor-pointer rounded-full border border-zinc-600 bg-black px-3 pr-9 text-caption-italic text-zinc-400 outline-none transition-colors hover:border-zinc-400 hover:text-zinc-200 focus:border-zinc-300 max-[767px]:h-[44px]';
const LABEL = 'mb-2 block text-caption-label text-zinc-600';

const ROOMS = [
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Shows' },
];

/**
 * The advanced shelf: one line of controls for the whole catalogue — room,
 * genre, years, score, length, language, country, service and order.
 */
export default function FilterPanel({ filters, genres = [], providers = [], providerRegion, onChange, onReset, dirty }) {
  const set = (key) => (event) => onChange({ [key]: event.target.value });

  return (
    <section className="mb-12 border-y border-white/10 py-6 max-[767px]:mb-8" aria-label="Filters">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-section-label">Narrow the room</p>
        {dirty ? (
          <button
            type="button"
            onClick={onReset}
            className="text-caption-italic text-zinc-500 transition-colors hover:text-white"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 min-[768px]:grid-cols-3 min-[1100px]:grid-cols-5">
        <div className="col-span-2 min-[768px]:col-span-1">
          <span className={LABEL}>Room</span>
          <div className="flex gap-1.5">
            {ROOMS.map((room) => {
              const active = filters.media === room.value;
              return (
                <button
                  key={room.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ media: room.value })}
                  className={`h-[38px] flex-1 rounded-full border text-caption-italic transition-colors duration-200 max-[767px]:h-[44px] ${
                    active
                      ? 'border-current text-white'
                      : 'border-zinc-700 text-zinc-500 hover:border-zinc-400 hover:text-zinc-300'
                  }`}
                >
                  {room.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={LABEL} htmlFor="d-genre">Genre</label>
          <select id="d-genre" value={filters.genre} onChange={set('genre')} className={SELECT}>
            <option value="">Any genre</option>
            {genres.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL} htmlFor="d-from">From year</label>
          <select id="d-from" value={filters.yearFrom} onChange={set('yearFrom')} className={SELECT}>
            <option value="">Any year</option>
            {YEARS.map((year) => (
              <option key={year} value={String(year)}>{year}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL} htmlFor="d-to">To year</label>
          <select id="d-to" value={filters.yearTo} onChange={set('yearTo')} className={SELECT}>
            <option value="">Any year</option>
            {YEARS.map((year) => (
              <option key={year} value={String(year)}>{year}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL} htmlFor="d-rating">Score</label>
          <select id="d-rating" value={filters.minRating} onChange={set('minRating')} className={SELECT}>
            {RATINGS.map((option) => (
              <option key={option.value || 'any'} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {filters.media === 'movie' ? (
          <div>
            <label className={LABEL} htmlFor="d-runtime">Length</label>
            <select id="d-runtime" value={filters.runtimeMax} onChange={set('runtimeMax')} className={SELECT}>
              {RUNTIMES.map((option) => (
                <option key={option.value || 'any'} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label className={LABEL} htmlFor="d-language">Language</label>
          <select id="d-language" value={filters.language} onChange={set('language')} className={SELECT}>
            {LANGUAGES.map((option) => (
              <option key={option.value || 'any'} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL} htmlFor="d-country">Country</label>
          <select id="d-country" value={filters.country} onChange={set('country')} className={SELECT}>
            {COUNTRIES.map((option) => (
              <option key={option.value || 'any'} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {providers.length ? (
          <div>
            <label className={LABEL} htmlFor="d-provider">
              {providerRegion && providerRegion !== 'BD' ? `Streaming on (${providerRegion})` : 'Streaming on'}
            </label>
            <select id="d-provider" value={filters.provider} onChange={set('provider')} className={SELECT}>
              <option value="">Any service</option>
              {providers.map((provider) => (
                <option key={provider.id} value={String(provider.id)}>{provider.name}</option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label className={LABEL} htmlFor="d-sort">Order by</label>
          <select id="d-sort" value={filters.sort} onChange={set('sort')} className={SELECT}>
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}