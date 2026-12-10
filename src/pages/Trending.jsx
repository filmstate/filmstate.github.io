import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import { usePageMeta } from '@/lib/pageMeta';
import ThemeGrid from '@/components/ThemeGrid';
import ChipRow from '@/components/discover/ChipRow';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';

const MEDIA = [
  { value: 'all', label: 'Everything' },
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Shows' },
];

const WINDOWS = [
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
];

/**
 * Trending, read two ways: what the room watched today, and what it has been
 * watching all week — films, shows, or both in one wall.
 */
export default function Trending() {
  const [params, setParams] = useSearchParams();
  const media = params.get('media') || 'all';
  const window = params.get('window') || 'week';

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Trending Movies & TV Shows Right Now | FilmState',
    description:
      'What everyone is watching right now: the trending movies today, the TV shows holding the room all week, and the titles climbing fastest.',
    path: '/trending',
  });

  useEffect(() => { setPage(1); }, [media, window]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchTmdb({ action: 'trending', media, window, page })
      .then((res) => {
        if (!alive) return;
        const list = (res.items || []).map((m) => toMovieItem(m));
        setItems((prev) => (page === 1 ? list : [...prev, ...list]));
        setTotalPages(res.total_pages || 1);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [media, window, page]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="The pulse"
        title="Trending"
        note="What the room has on right now, read by the day and by the week"
      />

      <div className="mb-12 flex flex-wrap items-center gap-x-8 gap-y-4 max-[767px]:mb-8 max-[767px]:gap-y-3">
        <ChipRow options={MEDIA} value={media} onChange={(value) => setParam('media', value)} label="Room" />
        <div className="ml-auto">
          <ChipRow options={WINDOWS} value={window} onChange={(value) => setParam('window', value)} label="Window" />
        </div>
      </div>

      {items.length === 0 && loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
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

      <PageClose text="The pulse moves on. Come back tomorrow and the wall will have turned." />
    </div>
  );
}