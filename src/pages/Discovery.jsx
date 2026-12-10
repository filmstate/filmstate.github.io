import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTmdb, backdropUrl, posterUrl } from '@/lib/tmdb';
import useElementWidth from '@/hooks/useElementWidth';
import useTabletMode from '@/hooks/useTabletMode';
import useMobileMode from '@/hooks/useMobileMode';
import useWatchlist from '@/lib/WatchlistContext';
import HeroBlock from '@/components/HeroBlock';
import DiscoverFeedHeading from '@/components/DiscoverFeedHeading';
import BarrelCarousel from '@/components/BarrelCarousel';
import SectionDivider from '@/components/SectionDivider';
import StickyFilterRow from '@/components/StickyFilterRow';
import FilterBar from '@/components/FilterBar';
import MosaicGrid from '@/components/MosaicGrid';
import EdgeText from '@/components/EdgeText';
import PosterRail from '@/components/home/PosterRail';
import GridSection from '@/components/home/GridSection';
import Spotlight from '@/components/home/Spotlight';
import GenreTiles from '@/components/home/GenreTiles';
import TickerBand from '@/components/home/TickerBand';
import Reveal from '@/components/home/Reveal';
import { usePageMeta } from '@/lib/pageMeta';
import { genresById, genreIdByName, GENRE_TAGS, watchlistPayload } from '@/lib/movieItems';
import { buildHomeSections, visitSeed } from '@/lib/homeSections';
import { moviePath } from '@/lib/movieLinks';

const TABLET_HEIGHT = { portrait: 1.8, landscape: 1.2 };
// The hero reel holds the whole house, not one feed: this is how many films
// the ring will carry before it stops
const REEL_MAX = 30;

export default function Discovery() {
  const navigate = useNavigate();
  const [ref, width] = useElementWidth();
  const tablet = useTabletMode();
  const mobile = useMobileMode();
  const [tag, setTag] = useState('All');
  const { data, loading, error } = useTmdb({ action: 'home' });
  const watchlist = useWatchlist();

  const names = useMemo(() => genresById(data?.genres), [data]);
  const idsByName = useMemo(() => genreIdByName(data?.genres), [data]);

  // One seed per visit: every section reshuffles on each refresh, and no film
  // is shown twice down the page
  const seed = useMemo(() => visitSeed(), []);
  const sections = useMemo(() => buildHomeSections(data, names, seed), [data, names, seed]);
  const { top10, inCinemas, comingSoon, canon, popular, mostViewed, mosaic } = sections;

  // The hero ring mixes every section — each already shuffled and deduped —
  // and keeps only films with a still, each film once
  const reel = useMemo(() => {
    const seen = new Set();
    const out = [];
    const feeds = [popular, top10, mostViewed, inCinemas, comingSoon, canon, mosaic];
    for (let f = 0; f < feeds.length && out.length < REEL_MAX; f += 1) {
      for (let i = 0; i < feeds[f].length && out.length < REEL_MAX; i += 1) {
        const item = feeds[f][i];
        if (!item.poster_url || !item.backdrop_url || seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [popular, top10, mostViewed, inCinemas, comingSoon, canon, mosaic]);

  // Phones take the light stills for the reel as well: thirty large frames is a
  // lot of pixels on a small screen, and the painted stand-in covers the swap
  const reelItems = useMemo(
    () =>
      mobile
        ? reel.map((item) => ({
            ...item,
            cover_art_url: backdropUrl(item.backdrop_path, 'w300') || posterUrl(item.poster_path, 'w342'),
          }))
        : reel,
    [reel, mobile]
  );

  // The spotlight leads with a film from one of the four feeds, rotating with
  // this visit's seed so it is never the same film two loads running
  const spotlightPick = useMemo(() => {
    const feeds = [
      { label: 'Popular', list: 'popular', items: popular },
      { label: 'In cinemas', list: 'now_playing', items: inCinemas },
      { label: 'Most watched', list: 'most_viewed', items: mostViewed },
      { label: 'Coming soon', list: 'upcoming', items: comingSoon },
    ];
    const pool = [];
    feeds.forEach((feed) => {
      feed.items.slice(0, 3).forEach((item) => {
        if (!item.poster_url || !item.backdrop_url) return;
        if (pool.some((entry) => entry.item.id === item.id)) return;
        pool.push({ item, label: feed.label, list: feed.list });
      });
    });
    if (!pool.length) return null;
    return pool[seed % pool.length];
  }, [popular, inCinemas, mostViewed, comingSoon, seed]);

  const spotlight = spotlightPick?.item || canon[0] || null;

  usePageMeta({
    title: 'What to Watch Tonight — Best Movies to Stream | FilmState',
    description:
      'New movies in cinemas this week, the best new films to stream now, and the top rated movies by genre — with a watchlist for all of them.',
    path: '/',
  });

  // The mosaic is the house's own mix: what the rails above did not use
  const gridItems = mosaic;

  const marks = useMemo(() => {
    const m = {};
    (watchlist?.items || []).forEach((i) => { m[i.tmdb_id] = { saved: true }; });
    return m;
  }, [watchlist?.items]);

  const act = (item, type) => {
    if (type === 'save') watchlist.toggle(watchlistPayload(item));
  };

  // Stable so the barrel engine is never rebuilt by a re-render
  const openMovie = useCallback((item) => navigate(moviePath(item)), [navigate]);

  const match = (item, name) => name === 'All' || (item.genre_ids || []).includes(idsByName[name]);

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
        <p className="text-caption-italic text-zinc-500">The projector is not answering. Please try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-8 rounded-full border border-zinc-600 px-6 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const rowHeight = width ? ((width - 32) / 5) * (15 / 32) * 1.25 * 1.1 : 0;
  const marqueeHeight = rowHeight * 0.55 * 1.3;
  const aspect = '16 / 9';
  const heroScale = mobile ? 2.42 : tablet ? TABLET_HEIGHT[tablet] : 1;

  return (
    <div ref={ref}>
      <HeroBlock bottomGap={tablet === 'portrait' ? 148 : tablet ? 98 : 24}>
        <div className="flex-1 flex items-center justify-center -mt-[44px] max-[767px]:-mt-[32px]">
          <DiscoverFeedHeading />
        </div>

        <section className="-mx-6 marquee-area" data-section="picks">
          {rowHeight > 0 && width > 0 && reel.length > 0 && (
            <BarrelCarousel
              items={reelItems}
              aspect={aspect}
              height={rowHeight * 2.3 * 1.1449 * heroScale}
              onSelect={openMovie}
              aspectFor={null}
              scale={heroScale}
              bleed={0}
              curved
              idleSpin={-0.00017}
            />
          )}
        </section>

        <SectionDivider className={tablet ? '!mt-[34px]' : ''} />
      </HeroBlock>

      <TickerBand items={top10} />

      <Reveal>
        <PosterRail
          kicker="Trending now"
          title="Top 10 this week"
          ranked
          items={top10}
          marks={marks}
          onOpen={openMovie}
          onAct={act}
          href="/browse?list=trending"
        />
      </Reveal>

      <StickyFilterRow>
        <FilterBar active={tag} onChange={setTag} category="Movies" tags={['All', ...GENRE_TAGS]} />
      </StickyFilterRow>

      {width > 0 && (
        <section data-section="mosaic">
          <MosaicGrid
            key="movies"
            items={gridItems}
            width={width}
            height={marqueeHeight}
            aspect={aspect}
            category="Movies"
            activeTag={tag}
            marks={marks}
            onAct={act}
            onOpen={openMovie}
            tablet={tablet}
            match={match}
          />
        </section>
      )}

      <Reveal>
        <Spotlight
          item={spotlight}
          source={spotlightPick?.label}
          href={spotlightPick ? `/browse?list=${spotlightPick.list}` : undefined}
          mark={spotlight ? marks[spotlight.id] || {} : {}}
          onOpen={openMovie}
          onAct={act}
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="In cinemas"
          title="Now on the big screen"
          items={inCinemas}
          marks={marks}
          onOpen={openMovie}
          onAct={act}
          href="/browse?list=now_playing"
        />
      </Reveal>

      <Reveal>
        <GridSection
          kicker="Popular"
          title="Everyone is watching these"
          href="/browse?list=popular"
          items={popular}
          width={width}
          height={marqueeHeight}
          marks={marks}
          onAct={act}
          onOpen={openMovie}
          tablet={tablet}
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="All-time box office"
          title="The biggest draws"
          note="The films that filled the house"
          items={mostViewed}
          marks={marks}
          onOpen={openMovie}
          onAct={act}
          href="/browse?list=most_viewed"
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="Coming soon"
          title="Before they arrive"
          note="Tickets not on sale yet"
          items={comingSoon}
          marks={marks}
          onOpen={openMovie}
          onAct={act}
          href="/browse?list=upcoming"
        />
      </Reveal>

      <Reveal>
        <PosterRail
          kicker="Highest rated"
          title="The canon, by score"
          note="The films that hold up"
          items={canon}
          marks={marks}
          onOpen={openMovie}
          onAct={act}
          href="/browse?list=top_rated"
        />
      </Reveal>

      <Reveal>
        <GenreTiles genres={data?.genres || []} />
      </Reveal>

      {gridItems.length > 6 && (
        <>
          <EdgeText className={mobile ? 'mt-[46px]' : 'mt-[70px]'}>You&rsquo;ve reached the edge of the reel&hellip;</EdgeText>
          <SectionDivider className="!mt-[24px] !mb-[120px] max-[767px]:!mb-[52px] min-[768px]:max-[1024px]:!mb-[84px]" />
        </>
      )}
    </div>
  );
}