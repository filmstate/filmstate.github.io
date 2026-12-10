import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import { usePageMeta } from '@/lib/pageMeta';
import ThemeGrid from '@/components/ThemeGrid';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';
import Breadcrumbs from '@/components/brand/Breadcrumbs';

/**
 * A mood as a shelf: every film TMDB files under one keyword, addressed by the
 * keyword's own name.
 */
export default function Keyword() {
  const { slug } = useParams();
  const [keyword, setKeyword] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: `${keyword || 'Keyword'} Movies — Best Films to Watch | FilmState`,
    description: `The best ${(keyword || 'this').toLowerCase()} movies to watch, ranked by popularity and rating, with where to stream each one.`,
    path: `/keyword/${slug}`,
  });

  useEffect(() => { setPage(1); }, [slug]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchTmdb({ action: 'keyword', slug, page })
      .then((res) => {
        if (!alive) return;
        setKeyword(res.keyword || '');
        const list = (res.items || []).map((m) => toMovieItem(m));
        setItems((prev) => (page === 1 ? list : [...prev, ...list]));
        setTotalPages(res.total_pages || 1);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug, page]);

  return (
    <div className="max-[767px]:pt-4">
      <Breadcrumbs
        className="mb-5"
        items={[{ label: 'Discover', to: '/discover' }, { label: keyword ? `“${keyword}”` : 'Keyword' }]}
      />

      <PageIntro
        kicker="Filed under one word"
        title={keyword ? `“${keyword}”` : 'Keyword'}
        note="Every film the catalogue keeps under this name"
      />

      {items.length === 0 && loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="py-16">
          <p className="text-caption-italic text-zinc-500">Nothing is filed under that word yet.</p>
          <Link
            to="/discover"
            className="mt-8 inline-block rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
          >
            Try the advanced shelf
          </Link>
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

      <PageClose text="You’ve reached the end of this shelf." />
    </div>
  );
}