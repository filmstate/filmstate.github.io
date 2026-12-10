import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTmdb, fetchTmdb } from '@/lib/tmdb';
import ThemeGrid from '@/components/ThemeGrid';
import FilterBar from '@/components/FilterBar';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';
import { toMovieItem, genresById, genreIdByName } from '@/lib/movieItems';
import { usePageMeta } from '@/lib/pageMeta';

const SORTS = [
  { value: 'popularity.desc', label: 'Most popular' },
  { value: 'vote_average.desc', label: 'Highest rated' },
  { value: 'primary_release_date.desc', label: 'Newest' },
  { value: 'revenue.desc', label: 'Biggest' },
];

// Every "see all" on the home page lands on one of these feeds
const LISTS = {
  trending: {
    title: 'Trending this week',
    note: 'What the room is watching right now',
    seo: 'Trending Movies This Week — What Everyone Is Watching',
    seoNote: 'The movies trending this week, refreshed daily: what everyone is watching and what is climbing fastest.',
  },
  popular: {
    title: 'Popular right now',
    note: 'The films everybody has on',
    seo: 'Most Popular Movies Right Now — What to Watch Tonight',
    seoNote: 'The most popular movies right now — what people are actually putting on tonight, refreshed daily.',
  },
  most_viewed: {
    title: 'Most watched',
    note: 'The biggest draws of all time',
    seo: 'Most Watched Movies of All Time',
    seoNote: 'The biggest draws of all time: the most watched movies ever, ranked by box office and audience.',
  },
  upcoming: {
    title: 'Hyped',
    note: 'The ones arriving next',
    seo: 'Upcoming Movies Coming Soon to Cinemas',
    seoNote: 'Upcoming movies and their release dates: everything announced for the months ahead, newest first.',
  },
  now_playing: {
    title: 'In cinemas',
    note: 'On the big screen this week',
    seo: 'New Movies in Cinemas This Week',
    seoNote: 'New movies in cinemas this week — what just opened, what is still playing and what is rated highest.',
  },
  top_rated: {
    title: 'The canon',
    note: 'The highest rated of all time',
    seo: 'Top Rated Movies of All Time — The Canon',
    seoNote: 'The highest rated movies of all time, ranked by audience score — the films worth your evening.',
  },
};

export default function Browse() {
  const { data: genreData } = useTmdb({ action: 'genres' });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const genreParam = searchParams.get('genre');
  const listParam = searchParams.get('list') || '';
  const activeList = LISTS[listParam] ? listParam : '';
  const genre = genreParam || 'All';

  const [sort, setSort] = useState(SORTS[0].value);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const names = useMemo(() => genresById(genreData?.genres), [genreData]);
  const idsByName = useMemo(() => genreIdByName(genreData?.genres), [genreData]);
  const tags = useMemo(() => ['All', ...(genreData?.genres || []).map((g) => g.name)], [genreData]);

  useEffect(() => {
    let alive = true;
    // A genre link can arrive before the genre ids do: wait rather than fetch the wrong feed
    if (!activeList && genre !== 'All' && !genreData) return undefined;
    setLoading(true);
    const request = activeList
      ? fetchTmdb({ action: 'list', list: activeList, page })
      : fetchTmdb({ action: 'discover', genre: genre === 'All' ? 0 : idsByName[genre], sort, page });

    request
      .then((res) => {
        if (!alive) return;
        const list = (res.items || []).map((m) => toMovieItem(m, names));
        setItems((prev) => (page === 1 ? list : [...prev, ...list]));
        setTotalPages(res.total_pages || 1);
      })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, [activeList, genre, genreData, sort, page]);

  const chooseGenre = (tag) => {
    setPage(1);
    navigate(tag === 'All' ? '/browse' : `/browse?genre=${encodeURIComponent(tag)}`);
  };

  const chooseSort = (value) => { setSort(value); setPage(1); };

  const feed = activeList ? LISTS[activeList] : null;

  // Each feed is its own landing page for a search intent: "new movies in
  // cinemas this week", "top rated movies of all time", "best horror movies"
  const seoPath = activeList
    ? `/browse?list=${activeList}`
    : genre !== 'All'
      ? `/browse?genre=${encodeURIComponent(genre)}`
      : '/browse';
  usePageMeta({
    title: feed
      ? `${feed.seo} | FilmState`
      : genre !== 'All'
        ? `Best ${genre} Movies to Watch — New & Top Rated | FilmState`
        : 'Browse All Movies — New, Popular & Top Rated | FilmState',
    description: feed
      ? feed.seoNote
      : genre !== 'All'
        ? `Every ${genre.toLowerCase()} movie in the catalogue: the highest rated, the newest and the most popular, filtered by decade, rating and streaming service.`
        : 'The whole catalogue in one shelf: new releases, the most popular movies and the highest rated of all time, filtered by genre, year and streaming service.',
    path: seoPath,
  });

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker={feed ? 'From the home feed' : 'The catalogue'}
        title={feed ? feed.title : 'Browse every frame'}
        note={feed ? feed.note : 'Filter by genre, sort by mood, keep what you like'}
      />

      <div className="mb-10 flex flex-wrap gap-x-7 gap-y-3 max-[767px]:mb-8">
        <Link to="/discover" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Advanced discover &rarr;
        </Link>
        <Link to="/calendar" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Release calendar &rarr;
        </Link>
        <Link to="/trending" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Trending now &rarr;
        </Link>
        <Link to="/tv" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Television &rarr;
        </Link>
      </div>

      {feed ? (
        <div className="mb-12 max-[767px]:mb-8">
          <Link
            to="/browse"
            onClick={() => setPage(1)}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-caption-italic text-zinc-400 transition-colors hover:border-white hover:text-white"
          >
            &larr; Full catalogue
          </Link>
        </div>
      ) : (
        <div className="mb-12 flex flex-wrap items-center gap-x-8 gap-y-4 max-[767px]:mb-8 max-[767px]:gap-y-3">
          <FilterBar active={genre} onChange={chooseGenre} category="Movies" tags={tags} />
          <select
            value={sort}
            onChange={(e) => chooseSort(e.target.value)}
            aria-label="Sort films"
            className="ml-auto h-[30px] cursor-pointer rounded-full border border-zinc-600 bg-black px-3 text-caption-italic text-zinc-400 outline-none transition-colors hover:border-zinc-400 hover:text-zinc-200"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      )}

      {items.length === 0 && loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
        </div>
      ) : (
        <ThemeGrid items={items} />
      )}

      {page < totalPages && (
        <div className="mt-16 flex justify-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={loading}
            className="rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white disabled:opacity-40"
          >
            {loading ? 'Loading…' : 'More films'}
          </button>
        </div>
      )}

      <PageClose text="You’ve reached the end of this shelf. Pick a mood and the room will keep going." />
    </div>
  );
}