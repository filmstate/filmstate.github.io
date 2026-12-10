import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchTmdb, useTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import { usePageMeta } from '@/lib/pageMeta';
import { DECADES } from '@/lib/discoverOptions';
import ThemeGrid from '@/components/ThemeGrid';
import FilterPanel from '@/components/discover/FilterPanel';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';

const FIELDS = ['media', 'genre', 'yearFrom', 'yearTo', 'minRating', 'runtimeMax', 'language', 'country', 'provider', 'sort', 'keyword'];

const DEFAULTS = {
  media: 'movie',
  genre: '',
  yearFrom: '',
  yearTo: '',
  minRating: '',
  runtimeMax: '',
  language: '',
  country: '',
  provider: '',
  sort: 'popularity.desc',
  keyword: '',
};

/**
 * The whole catalogue behind one shelf of controls: films or shows, a genre,
 * a span of years, a score, a length, a language, a country, a service — and
 * the order they come in. Every choice lives in the address, so a shelf can be
 * shared as it stands.
 */
export default function Discover() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filters = useMemo(() => {
    const next = { ...DEFAULTS };
    FIELDS.forEach((key) => {
      const value = params.get(key);
      if (value) next[key] = value;
    });
    next.media = params.get('media') === 'tv' ? 'tv' : 'movie';
    return next;
  }, [params]);

  const query = params.toString();

  const { data: genreData } = useTmdb({ action: 'genres' });
  const { data: providerData } = useTmdb({ action: 'providers' });

  const genreList = filters.media === 'tv' ? genreData?.tv_genres || [] : genreData?.genres || [];
  const genreNames = useMemo(() => genreList.map((g) => g.name), [genreList]);
  const genreId = genreList.find((g) => g.name === filters.genre)?.id;

  usePageMeta({
    title: 'Discover Movies & TV — Filter the Whole Catalogue | FilmState',
    description:
      'Filter the whole catalogue: genre, decade, rating, runtime, language, country and the streaming service carrying it — movies and TV shows in one shelf.',
    path: '/discover',
  });

  useEffect(() => {
    // A genre link can arrive before the genre ids do: wait for them rather
    // than fetch the whole catalogue by mistake
    if (filters.genre && !genreData) return undefined;
    let alive = true;
    setLoading(true);
    setError(null);
    fetchTmdb({
      action: 'discover',
      page,
      media: filters.media,
      genre: genreId || 0,
      yearFrom: filters.yearFrom,
      yearTo: filters.yearTo,
      minRating: filters.minRating,
      runtimeMax: filters.media === 'movie' ? filters.runtimeMax : '',
      language: filters.language,
      country: filters.country,
      provider: filters.provider,
      region: providerData?.region,
      sort: filters.sort,
      keyword: filters.keyword,
    })
      .then((res) => {
        if (!alive) return;
        if (res?.error) throw new Error(res.error);
        const list = (res.items || []).map((m) => toMovieItem(m));
        setItems((prev) => (page === 1 ? list : [...prev, ...list]));
        setTotalPages(res.total_pages || 1);
      })
      .catch((err) => { if (alive) setError(err); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [query, page, genreData, genreId, providerData?.region]);

  const apply = (patch) => {
    const next = { ...filters, ...patch };
    const search = new URLSearchParams();
    FIELDS.forEach((key) => {
      const value = next[key];
      if (!value) return;
      if (key === 'media' && value === 'movie') return;
      if (key === 'sort' && value === DEFAULTS.sort) return;
      search.set(key, value);
    });
    setPage(1);
    setParams(search, { replace: true });
  };

  const reset = () => {
    setPage(1);
    setParams(new URLSearchParams(), { replace: true });
  };

  const dirty = FIELDS.some((key) => filters[key] && filters[key] !== DEFAULTS[key]);
  const decadeOf = Number(filters.yearFrom) || 0;

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="The whole catalogue"
        title="Advanced discover"
        note="Films and shows, narrowed by year, score, length, language and the service carrying them"
      />

      <FilterPanel
        filters={filters}
        genres={genreNames}
        providers={providerData?.items || []}
        providerRegion={providerData?.region}
        onChange={apply}
        onReset={reset}
        dirty={dirty}
      />

      <div className="mb-10 flex flex-wrap items-center gap-x-2 gap-y-2 max-[767px]:mb-8">
        <span className="mr-1 text-caption-label text-zinc-600">Decades</span>
        {DECADES.map((decade) => {
          const active = decadeOf === decade;
          return (
            <button
              key={decade}
              type="button"
              onClick={() => apply({ yearFrom: String(decade), yearTo: String(decade + 9) })}
              className={`rounded-full border px-3 py-1.5 text-caption-italic transition-colors duration-200 ${
                active
                  ? 'border-current text-white'
                  : 'border-zinc-700 text-zinc-500 hover:border-zinc-400 hover:text-zinc-300'
              }`}
            >
              {decade}s
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="py-24 text-center">
          <p className="text-caption-italic text-zinc-500">The shelf did not answer. Try a wider filter.</p>
        </div>
      ) : items.length === 0 && loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="py-16">
          <p className="text-caption-italic text-zinc-500">Nothing in the catalogue sits inside that frame yet.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
          >
            Start again
          </button>
        </div>
      ) : (
        <ThemeGrid items={items} />
      )}

      {page < totalPages && items.length > 0 && (
        <div className="mt-16 flex justify-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={loading}
            className="rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white disabled:opacity-40"
          >
            {loading ? 'Loading…' : 'More titles'}
          </button>
        </div>
      )}

      <PageClose text="You’ve reached the end of this shelf. Widen a filter and the room keeps going." />
    </div>
  );
}