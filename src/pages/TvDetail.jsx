import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTmdb, backdropUrl } from '@/lib/tmdb';
import { toMovieItem, watchlistPayload } from '@/lib/movieItems';
import { tvPath } from '@/lib/mediaLinks';
import useWatchlist from '@/lib/WatchlistContext';
import { usePageMeta, metaDescription } from '@/lib/pageMeta';
import TvHero from '@/components/tv/TvHero';
import ShowFacts from '@/components/tv/ShowFacts';
import SeasonList from '@/components/tv/SeasonList';
import CastRow from '@/components/movies/CastRow';
import MovieKeywords from '@/components/movies/MovieKeywords';
import TrailerModal from '@/components/movies/TrailerModal';
import PosterRail from '@/components/home/PosterRail';
import Reveal from '@/components/home/Reveal';
import PageClose from '@/components/brand/PageClose';
import Breadcrumbs from '@/components/brand/Breadcrumbs';
import ReviewSection from '@/components/reviews/ReviewSection';
import { useJsonLd } from '@/lib/jsonLd';
import { tvSchema } from '@/lib/structuredData';

/**
 * One show, whole: the still, the record, every season with its episodes, the
 * cast, and the shows that sit next to it on the shelf.
 */
export default function TvDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useTmdb({ action: 'tvDetails', slug }, [slug]);
  const watchlist = useWatchlist();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const show = data?.show || null;

  usePageMeta({
    title: show
      ? `${show.title}${show.year ? ` (${show.year})` : ''} — Seasons, Cast & Where to Watch | FilmState`
      : 'TV Show | FilmState',
    description: metaDescription(
      show?.overview,
      `Every season and episode of ${show?.title || 'this show'}, with the cast, ratings and where to stream it.`,
    ),
    path: `/tv/${slug}`,
    image: show?.backdrop ? backdropUrl(show.backdrop, 'w1280') : '',
  });

  useJsonLd(
    'tv',
    useMemo(
      () =>
        tvSchema({
          show,
          data,
          path: `/tv/${slug}`,
          image: show?.backdrop ? backdropUrl(show.backdrop, 'w1280') : '',
        }),
      [show, data, slug],
    ),
  );

  useEffect(() => {
    if (!error) return undefined;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [error]);

  const openShow = useCallback((item) => navigate(tvPath(item)), [navigate]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !show) {
    return (
      <div className="py-28 text-center">
        <p className="text-caption-italic text-zinc-500">This show is not in the schedule.</p>
        <Link
          to="/tv"
          className="mt-8 inline-block rounded-full border border-zinc-600 px-6 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
        >
          Back to television
        </Link>
      </div>
    );
  }

  const item = toMovieItem(show);
  const saved = (watchlist?.items || []).some(
    (i) => i.tmdb_id === show.id && (i.media_type || 'movie') === 'tv',
  );

  const marks = {};
  (watchlist?.items || []).forEach((i) => {
    if ((i.media_type || 'movie') === 'tv') marks[i.tmdb_id] = { saved: true };
  });

  const act = (entry, type) => {
    if (type === 'save') watchlist.toggle(watchlistPayload(entry));
  };

  const recommendations = (data?.recommendations || []).map((m) => toMovieItem(m));

  return (
    <div className="mx-auto max-w-[1240px] max-[767px]:pt-4">
      <Breadcrumbs items={[{ label: 'TV', to: '/tv' }, { label: show.title }]} />

      <TvHero
        show={show}
        onPlay={data?.trailer ? () => setTrailerOpen(true) : null}
        onSave={() => watchlist.toggle(watchlistPayload(item))}
        saved={saved}
      />

      {data?.keywords?.length ? (
        <div className="px-1">
          <MovieKeywords keywords={data.keywords} />
        </div>
      ) : null}

      <Reveal>
        <ShowFacts show={show} providers={data?.providers} />
      </Reveal>

      <Reveal>
        <SeasonList showId={show.id} seasons={data?.seasons || []} />
      </Reveal>

      <Reveal>
        <CastRow cast={data?.cast || []} />
      </Reveal>

      <Reveal>
        <ReviewSection tmdbId={show.id} mediaType="tv" title={show.title} />
      </Reveal>

      {recommendations.length ? (
        <Reveal>
          <PosterRail
            kicker="Keep the set on"
            title="More in the same vein"
            items={recommendations}
            marks={marks}
            onOpen={openShow}
            onAct={act}
          />
        </Reveal>
      ) : null}

      <PageClose
        text="You’ve reached the end of this season. Every show keeps a door to the next one."
        to="/tv"
        label="Back to television"
      />

      {trailerOpen && data?.trailer ? (
        <TrailerModal videoKey={data.trailer} title={show.title} onClose={() => setTrailerOpen(false)} />
      ) : null}
    </div>
  );
}