import React from 'react';
import { Link } from 'react-router-dom';
import useWatchlist from '@/lib/WatchlistContext';
import ThemeGrid from '@/components/ThemeGrid';
import { backdropUrl, posterUrl } from '@/lib/tmdb';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';
import { usePageMeta } from '@/lib/pageMeta';

const toItem = (r) => ({
  id: r.tmdb_id,
  title: r.title,
  media_type: r.media_type || 'movie',
  category: 'Movies',
  cover_art_url: backdropUrl(r.backdrop_path, 'w780') || posterUrl(r.poster_path, 'w780'),
  poster_path: r.poster_path || '',
  backdrop_path: r.backdrop_path || '',
  year: r.year || '',
  rating: r.rating || null,
  overview: r.overview || '',
});

export default function Watchlist() {
  const { items, loading } = useWatchlist();

  usePageMeta({
    title: 'My Watchlist — Films to Watch | FilmState',
    description: 'Every film and show you have saved for later, in one shelf.',
    path: '/watchlist',
    robots: 'noindex, follow',
  });

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="Saved"
        title="My watchlist"
        note={!loading && items.length > 0 ? `${items.length} titles kept for later` : null}
      />

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="py-16">
          <p className="text-caption-italic text-zinc-500">Nothing saved yet. Press the bookmark on any frame to keep it for later.</p>
          <Link to="/" className="mt-8 inline-block rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white">
            Back to the programme
          </Link>
        </div>
      ) : (
        <>
          <ThemeGrid items={items.map(toItem)} />
          <PageClose
            text="Your own shelf, kept in one place. Add to it whenever a frame catches you."
            to="/browse"
            label="Browse the catalogue"
          />
        </>
      )}
    </div>
  );
}