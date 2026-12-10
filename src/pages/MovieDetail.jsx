import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Play, Bookmark, BookmarkCheck, Share2, Star, Youtube } from 'lucide-react';
import { fetchTmdb, backdropUrl, posterUrl, formatRuntime } from '@/lib/tmdb';
import useWatchlist from '@/lib/WatchlistContext';
import TrailerModal from '@/components/movies/TrailerModal';
import CastRow from '@/components/movies/CastRow';
import WatchPanel from '@/components/movies/WatchPanel';
import MovieFacts from '@/components/movies/MovieFacts';
import MovieKeywords from '@/components/movies/MovieKeywords';
import MovieReviews from '@/components/movies/MovieReviews';
import MovieCompanies from '@/components/movies/MovieCompanies';
import ReleaseDates from '@/components/movies/ReleaseDates';
import ReviewSection from '@/components/reviews/ReviewSection';
import Breadcrumbs from '@/components/brand/Breadcrumbs';
import { useJsonLd } from '@/lib/jsonLd';
import { movieSchema } from '@/lib/structuredData';
import ShareDialog from '@/components/movies/ShareDialog';
import ThemeGrid from '@/components/ThemeGrid';
import SectionHead from '@/components/home/SectionHead';
import Reveal from '@/components/home/Reveal';
import PageClose from '@/components/brand/PageClose';
import { toMovieItem } from '@/lib/movieItems';
import { moviePath, youtubeTrailerSearch } from '@/lib/movieLinks';
import { collectionPath } from '@/lib/mediaLinks';
import { usePageMeta, metaDescription } from '@/lib/pageMeta';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "12 Mar 2029" for a release date the cinema has not reached yet */
const releaseLabel = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

const compactNumber = (value) =>
  value ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value) : null;

export default function MovieDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const watchlist = useWatchlist();

  // Older links carried the id; they still resolve, then settle on the title
  const legacyId = /^\d+$/.test(slug || '');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setData(null);
    fetchTmdb(legacyId ? { action: 'details', id: Number(slug) } : { action: 'details', slug })
      .then((res) => {
        if (!alive) return;
        if (res?.error) throw new Error(res.error);
        setData(res);
      })
      .catch((e) => { if (alive) setError(e); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug, legacyId]);

  const movie = data?.movie;

  // An old id link settles on the film's title address
  useEffect(() => {
    if (movie && legacyId) navigate(moviePath(movie), { replace: true });
  }, [movie, legacyId, navigate]);

  const notFound = !loading && (error || !movie);

  usePageMeta({
    title: movie
      ? `${movie.title}${movie.year ? ` (${movie.year})` : ''} — Where to Watch, Cast & Reviews | FilmState`
      : 'FilmState — Cinema, in one state',
    description: movie
      ? metaDescription(
          movie.overview,
          `Where to watch ${movie.title}: cast, trailer, ratings, reviews and streaming availability.`,
        )
      : '',
    path: movie ? moviePath(movie) : '',
    image: movie?.backdrop ? backdropUrl(movie.backdrop, 'w1280') : '',
  });

  useJsonLd(
    'movie',
    useMemo(
      () =>
        movieSchema({
          movie,
          data,
          path: movie ? moviePath(movie) : '',
          image: movie?.backdrop ? backdropUrl(movie.backdrop, 'w1280') : '',
        }),
      [movie, data],
    ),
  );

  useEffect(() => {
    if (!notFound) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [notFound]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="py-32 text-center">
        <p className="text-section-label">Not in this house</p>
        <h1 className="mt-4 font-display text-[30px] text-zinc-200">This film has left the programme.</h1>
        <Link to="/" className="mt-8 inline-block rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white">
          Back to discovery
        </Link>
      </div>
    );
  }

  const saved = watchlist?.savedIds?.has(movie.id);
  const toggleSave = () => watchlist.toggle({
    id: movie.id,
    title: movie.title,
    poster: movie.poster || '',
    backdrop: movie.backdrop || '',
    year: movie.year || '',
    rating: movie.rating || null,
    overview: movie.overview || '',
  });

  const similarItems = (data.similar || []).map((m) => toMovieItem(m));

  const meta = [movie.year, formatRuntime(movie.runtime), (movie.genres || []).slice(0, 2).join(', ')].filter(Boolean);

  // A film dated in the future is announced, not yet watchable: it is labelled
  // as such and no streaming door is offered for it
  const upcomingDate = movie.release && movie.release.slice(0, 10) > new Date().toISOString().slice(0, 10)
    ? releaseLabel(movie.release)
    : null;
  const trailerHref = data.trailer
    ? `https://www.youtube.com/watch?v=${data.trailer}`
    : youtubeTrailerSearch(movie);

  return (
    <div className="mx-auto max-w-[1240px] max-[767px]:pt-4">
      <Breadcrumbs items={[{ label: 'Films', to: '/browse' }, { label: movie.title }]} />

      <div className="on-media relative mt-6 aspect-[2.35/1] overflow-hidden bg-zinc-900 max-[767px]:-mx-6 max-[767px]:mt-4 max-[767px]:aspect-[16/10]">
        {backdropUrl(movie.backdrop, 'w1280') || posterUrl(movie.poster, 'w780') ? (
          <img
            src={backdropUrl(movie.backdrop, 'w1280') || posterUrl(movie.poster, 'w780')}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/20" />

        {data.trailer ? (
          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            aria-label="Play trailer"
            className="group absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-white/50 bg-black/30 text-white/90 backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-white group-hover:bg-black/50">
              <Play size={22} className="translate-x-[2px]" fill="currentColor" />
            </span>
          </button>
        ) : null}

        {movie.rating ? (
          <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] leading-none text-white backdrop-blur-sm">
            <Star size={11} className="fill-amber-300 text-amber-300" />
            {movie.rating.toFixed(1)}
            {movie.votes ? <span className="text-white/60">· {compactNumber(movie.votes)}</span> : null}
          </span>
        ) : null}
      </div>

      <div className="h-px w-full" style={{ background: RAINBOW, animation: 'dividerHue 3s linear infinite', transform: 'scaleY(0.5)' }} />

      <div className="grid gap-x-12 gap-y-10 px-1 pt-8 min-[1024px]:grid-cols-[1fr_320px] max-[767px]:gap-y-8 max-[767px]:px-0 max-[767px]:pt-6">
        <div>
          <h1 className="font-display text-[38px] leading-[1.08] tracking-[-0.02em] text-zinc-100 max-[767px]:text-[28px]">
            {movie.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            {data.certification ? (
              <span className="rounded-[3px] border border-white/25 px-1.5 py-[3px] text-[11px] uppercase leading-none tracking-[0.08em] text-zinc-400">
                {data.certification}
              </span>
            ) : null}
            <p className="text-caption-label text-zinc-500">{meta.join('  ·  ')}</p>
          </div>

          {upcomingDate ? (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-caption-italic text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              In cinemas {upcomingDate}
            </p>
          ) : null}

          {movie.tagline ? (
            <p className="mt-5 max-w-[720px] text-[17px] italic leading-snug text-zinc-300">“{movie.tagline}”</p>
          ) : null}

          {movie.overview ? (
            <p className="mt-5 max-w-[720px] text-[15px] leading-relaxed text-zinc-400">{movie.overview}</p>
          ) : null}

          <MovieKeywords keywords={data.keywords} />

          {data.collection ? (
            <Link
              to={collectionPath(data.collection)}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-caption-italic text-zinc-400 transition-colors hover:border-white/50 hover:text-white"
            >
              Part of {data.collection.name} &rarr;
            </Link>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {data.trailer ? (
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2 text-caption-plain text-zinc-100 transition-colors hover:border-white hover:text-white"
              >
                <Play size={13} fill="currentColor" />
                Play trailer
              </button>
            ) : null}

            <button
              type="button"
              onClick={toggleSave}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-5 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
            >
              {saved ? <BookmarkCheck size={15} className="text-green-400" /> : <Bookmark size={15} />}
              {saved ? 'In my watchlist' : 'Save to watchlist'}
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-5 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
            >
              <Share2 size={15} />
              Share
            </button>

            {!data.trailer ? (
              <a
                href={trailerHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-5 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
              >
                <Youtube size={15} />
                Trailer on YouTube
              </a>
            ) : null}
          </div>
        </div>

        <WatchPanel movie={movie} providers={data.providers} upcoming={upcomingDate} />
      </div>

      <Reveal><MovieFacts movie={movie} data={data} /></Reveal>

      <Reveal><ReleaseDates dates={data.release_dates} certification={data.certification} /></Reveal>

      <Reveal><CastRow cast={data.cast} /></Reveal>

      <Reveal><MovieReviews reviews={data.reviews} /></Reveal>

      <Reveal>
        <ReviewSection tmdbId={movie.id} mediaType="movie" title={movie.title} />
      </Reveal>

      <Reveal><MovieCompanies companies={data.companies} /></Reveal>

      {similarItems.length ? (
        <Reveal>
          <section className="mt-20 max-[767px]:mt-14">
            <SectionHead kicker="Keep the reel going" title="More from the same house" />
            <div className="mt-7">
              <ThemeGrid items={similarItems} />
            </div>
          </section>
        </Reveal>
      ) : null}

      <PageClose text="You’ve reached the end of this reel. Every film keeps a door to the next one." />

      {trailerOpen && data.trailer ? (
        <TrailerModal
          videoKey={data.trailer}
          title={movie.title}
          onClose={() => setTrailerOpen(false)}
        />
      ) : null}

      {shareOpen ? (
        <ShareDialog movie={movie} onClose={() => setShareOpen(false)} />
      ) : null}
    </div>
  );
}