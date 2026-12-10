import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { backdropUrl, posterUrl, useTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import { usePageMeta, metaDescription } from '@/lib/pageMeta';
import ThemeGrid from '@/components/ThemeGrid';
import Reveal from '@/components/home/Reveal';
import PageClose from '@/components/brand/PageClose';
import Breadcrumbs from '@/components/brand/Breadcrumbs';

/**
 * A franchise in the order it was released: one wide still, the name of the
 * collection, and every part of it as its own frame.
 */
export default function Collection() {
  const { slug } = useParams();
  const { data, loading, error } = useTmdb({ action: 'collection', slug }, [slug]);

  const collection = data?.collection || null;
  const parts = (data?.parts || []).map((m) => toMovieItem(m));

  usePageMeta({
    title: collection ? `${collection.name} Movies in Order — Complete List | FilmState` : 'Collection | FilmState',
    description: metaDescription(
      collection?.overview,
      collection
        ? `Every ${collection.name} movie in release order — the complete list, with ratings and where to watch.`
        : 'Every film in this collection, in the order it was released.',
    ),
    path: `/collection/${slug}`,
    image: collection?.backdrop ? backdropUrl(collection.backdrop, 'w1280') : undefined,
  });

  useEffect(() => {
    if (!error) return undefined;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [error]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="py-28 text-center">
        <p className="text-caption-italic text-zinc-500">This collection is not in the catalogue.</p>
        <Link
          to="/discover"
          className="mt-8 inline-block rounded-full border border-zinc-600 px-6 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
        >
          Back to the catalogue
        </Link>
      </div>
    );
  }

  const still = backdropUrl(collection.backdrop, 'w1280') || posterUrl(collection.poster, 'w780');

  return (
    <div className="mx-auto max-w-[1240px] max-[767px]:pt-4">
      <Breadcrumbs items={[{ label: 'Discover', to: '/discover' }, { label: collection.name }]} />

      <div className="on-media relative mt-6 aspect-[2.35/1] overflow-hidden bg-zinc-900 max-[767px]:-mx-6 max-[767px]:mt-4 max-[767px]:aspect-[16/10]">
        {still ? <img src={still} alt="" className="h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-6 max-[767px]:p-4">
          <p className="text-caption-label text-white/60">Collection</p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.06] tracking-[-0.024em] text-white max-[767px]:text-[25px]">
            {collection.name}
          </h1>
        </div>
      </div>

      <div
        className="h-px w-full"
        style={{
          background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)',
          animation: 'dividerHue 3s linear infinite',
          transform: 'scaleY(0.5)',
        }}
      />

      <div className="px-1 pt-8 max-[767px]:px-0 max-[767px]:pt-6">
        <p className="text-caption-label text-zinc-500">
          {parts.length} {parts.length === 1 ? 'film' : 'films'} · in release order
        </p>
        {collection.overview ? (
          <p className="mt-4 max-w-[760px] text-[15px] leading-relaxed text-zinc-400">{collection.overview}</p>
        ) : null}
      </div>

      <div className="mt-10 max-[767px]:mt-8">
        <ThemeGrid items={parts} />
      </div>

      <PageClose text="You’ve reached the end of this collection. Every part keeps a door to the next one." />
    </div>
  );
}