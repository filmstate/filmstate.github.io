import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import { usePageMeta } from '@/lib/pageMeta';
import ThemeGrid from '@/components/ThemeGrid';
import HeaderSearch from '@/components/HeaderSearch';
import PersonRow from '@/components/search/PersonRow';
import ChipRow from '@/components/discover/ChipRow';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';

/**
 * One field for the whole house: films, shows and the people in them, with a
 * tab to take one room at a time.
 */
export default function Search() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [room, setRoom] = useState('all');

  usePageMeta({
    title: query ? `${query} — Movies, TV Shows & Cast | FilmState` : 'Search Movies, TV Shows & Actors | FilmState',
    description: query
      ? `Everything matching “${query}”: films, TV shows and the people behind them, with ratings and where to watch.`
      : 'Search thousands of movies, TV shows and actors in one field — then find out where to watch what you pick.',
    path: '/search',
  });

  useEffect(() => { setPage(1); }, [query]);

  useEffect(() => {
    if (!query.trim()) { setItems([]); setTotalPages(1); setSearched(false); return undefined; }
    let alive = true;
    setLoading(true);
    fetchTmdb({ action: 'searchAll', query, page })
      .then((res) => {
        if (!alive) return;
        setItems((prev) => (page === 1 ? res.items || [] : [...prev, ...(res.items || [])]));
        setTotalPages(res.total_pages || 1);
        setSearched(true);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [query, page]);

  const people = useMemo(() => items.filter((i) => i.media_type === 'person'), [items]);
  const titles = useMemo(
    () => items.filter((i) => i.media_type !== 'person').map((i) => toMovieItem(i)),
    [items],
  );

  const films = titles.filter((i) => i.media_type !== 'tv');
  const shows = titles.filter((i) => i.media_type === 'tv');

  const counts = { all: titles.length + people.length, movie: films.length, tv: shows.length, person: people.length };
  const rooms = [
    { value: 'all', label: `Everything ${counts.all}` },
    { value: 'movie', label: `Films ${counts.movie}` },
    { value: 'tv', label: `Shows ${counts.tv}` },
    { value: 'person', label: `People ${counts.person}` },
  ];

  const showPeople = room === 'person' || (room === 'all' && people.length > 0);
  const showTitles = room !== 'person';

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="Search"
        title={query ? `Results for “${query}”` : 'Find anything'}
        note="Films, shows and the people in them — the room answers to all of them"
      />

      <div className="mb-9 max-w-[520px]">
        <HeaderSearch />
      </div>

      {query.trim() && searched ? (
        <div className="mb-10 max-[767px]:mb-8">
          <ChipRow options={rooms} value={room} onChange={setRoom} label="Narrow the results" />
        </div>
      ) : null}

      {loading && items.length === 0 ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
        </div>
      ) : !query.trim() ? (
        <p className="text-caption-italic text-zinc-500">Type a title, a show, a director or a mood and the room will find it.</p>
      ) : searched && items.length === 0 && !loading ? (
        <p className="text-caption-italic text-zinc-500">Nothing in the catalogue answers to that name.</p>
      ) : (
        <div className="space-y-16 max-[767px]:space-y-12">
          {showPeople && people.length ? (
            <section>
              <p className="mb-6 text-section-label">People</p>
              <PersonRow people={people} />
            </section>
          ) : null}

          {showTitles && titles.length ? (
            <section>
              {showPeople ? <p className="mb-6 text-section-label">Films &amp; shows</p> : null}
              <ThemeGrid items={room === 'movie' ? films : room === 'tv' ? shows : titles} />
            </section>
          ) : null}

          {room !== 'all' && counts[room] === 0 ? (
            <p className="text-caption-italic text-zinc-500">Nothing in this room for that name.</p>
          ) : null}
        </div>
      )}

      {page < totalPages && (
        <div className="mt-16 flex justify-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={loading}
            className="rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white disabled:opacity-40"
          >
            {loading ? 'Loading…' : 'More results'}
          </button>
        </div>
      )}

      {items.length > 0 ? <PageClose text="That’s everything the room could find for that name." /> : null}
    </div>
  );
}