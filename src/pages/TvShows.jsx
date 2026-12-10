import React, { useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTmdb } from '@/lib/tmdb';
import { toMovieItem, watchlistPayload } from '@/lib/movieItems';
import { tvPath } from '@/lib/mediaLinks';
import useWatchlist from '@/lib/WatchlistContext';
import { usePageMeta } from '@/lib/pageMeta';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';
import PosterRail from '@/components/home/PosterRail';
import Reveal from '@/components/home/Reveal';
import TickerBand from '@/components/home/TickerBand';
import FilterBar from '@/components/FilterBar';

/**
 * The television wing: the shows the room is watching, the ones still on the
 * air, and the canon — each in the same frames as the films.
 */
export default function TvShows() {
  const navigate = useNavigate();
  const { data, loading, error } = useTmdb({ action: 'tvHome' });
  const watchlist = useWatchlist();

  usePageMeta({
    title: 'Best TV Shows to Watch Tonight & Top Rated Series | FilmState',
    description:
      'The best TV shows to watch tonight: trending series, the highest rated shows of all time and what is on the air right now — with seasons, episodes and cast.',
    path: '/tv',
  });

  const marks = useMemo(() => {
    const map = {};
    (watchlist?.items || []).forEach((i) => {
      if ((i.media_type || 'movie') === 'tv') map[i.tmdb_id] = { saved: true };
    });
    return map;
  }, [watchlist?.items]);

  const act = (item, type) => {
    if (type === 'save') watchlist.toggle(watchlistPayload(item));
  };

  const open = useCallback((item) => navigate(tvPath(item)), [navigate]);

  const rail = (list) => (list || []).map((m) => toMovieItem(m));
  const trending = rail(data?.trending);
  const onAir = rail(data?.on_air);
  const canon = rail(data?.top_rated);
  const popular = rail(data?.popular);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-32 text-center">
        <p className="text-caption-italic text-zinc-500">The small screen is not answering. Please try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-8 rounded-full border border-zinc-600 px-6 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="The small screen"
        title="Television"
        note="Shows, seasons and the people in them — from what is on the air tonight to the canon"
      />

      {trending.length ? (
        <div className="max-[767px]:-mx-6">
          <TickerBand items={trending.slice(0, 10)} />
        </div>
      ) : null}

      <Reveal>
        <PosterRail
          kicker="Trending this week"
          title="The shows everyone is on"
          items={trending}
          marks={marks}
          onOpen={open}
          onAct={act}
          href="/trending?media=tv"
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="On the air"
          title="Still running"
          note="A new episode is coming"
          items={onAir}
          marks={marks}
          onOpen={open}
          onAct={act}
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="Highest rated"
          title="The canon of television"
          note="The series that hold up"
          items={canon}
          marks={marks}
          onOpen={open}
          onAct={act}
          href="/discover?media=tv&sort=vote_average.desc"
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="Popular"
          title="Everybody is watching these"
          items={popular}
          marks={marks}
          onOpen={open}
          onAct={act}
          href="/discover?media=tv"
        />
      </Reveal>

      <Reveal>
        <section className="mt-20 max-[767px]:mt-14">
          <p className="text-section-label">Doors</p>
          <h2 className="mt-2 font-display text-[24px] leading-[1.12] tracking-[-0.022em] text-zinc-100 max-[767px]:text-[20px]">
            Take a wing of the schedule
          </h2>
          <div className="mt-6">
            <FilterBar
              active=""
              category="Movies"
              tags={(data?.genres || []).slice(0, 12).map((g) => g.name)}
              onChange={(name) => navigate(`/discover?media=tv&genre=${encodeURIComponent(name)}`)}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
            <Link to="/discover?media=tv" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
              Every show, filtered &rarr;
            </Link>
            <Link to="/calendar" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
              Release calendar &rarr;
            </Link>
            <Link to="/trending?media=all&window=day" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
              Trending today &rarr;
            </Link>
          </div>
        </section>
      </Reveal>

      <PageClose
        text="You’ve reached the end of the schedule. Pick a show and the room keeps the rest."
        to="/browse"
        label="Browse the films"
      />
    </div>
  );
}