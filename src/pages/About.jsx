import React from 'react';
import LegalPage from '@/components/LegalPage';
import { LegalHeading, LegalList } from '@/components/LegalBlocks';
import { usePageMeta } from '@/lib/pageMeta';

export default function About() {
  usePageMeta({
    title: 'About FilmState — a cinema house for every screen',
    description:
      'FilmState is an independent film discovery house: what is in cinemas this week, what arrives next, the canon worth rewatching, and one watchlist for them all.',
    path: '/about',
  });

  return (
    <LegalPage title="About FilmState">
      <p>
        FilmState is a small, independent cinema house built for people who take films seriously. Not a
        streaming service and not a ratings factory — a place to see what is on, what is coming, and what
        has held up, without fighting a feed that only wants to sell you a subscription.
      </p>

      <LegalHeading>What you can do here</LegalHeading>
      <LegalList
        items={[
          'Discover the week: the films showing in cinemas, the ones arriving next, and the biggest draws of all time.',
          'Browse the catalogue by genre and sort it by mood — most popular, highest rated, newest or biggest.',
          'Search any title and open a film page with its cast, runtime, score, synopsis and trailer.',
          'Keep a watchlist that stays with your account, on every screen you sign in from.',
        ]}
      />

      <LegalHeading>Where the data comes from</LegalHeading>
      <p>
        Every poster, still, synopsis, cast credit, rating and trailer on FilmState is supplied by TMDB,
        the community-built film database. We do not host or stream any film. FilmState uses the TMDB API
        but is not endorsed or certified by TMDB, and the films, artwork and marks shown belong to their
        respective rights holders.
      </p>

      <LegalHeading>How the house is arranged</LegalHeading>
      <p>
        The home page is ordered the way a repertory cinema programmes a week: a spotlight on one film, what
        is on the big screen now, what everybody is watching, the all-time box office, the titles still on
        their way, and the canon by score. Nothing on the page is paid placement.
      </p>

      <LegalHeading>Corrections</LegalHeading>
      <p>
        If a film's details, artwork or trailer are wrong, tell us through the contact page and we will
        correct or remove it. Rights holders can use the DMCA page for takedown requests.
      </p>
    </LegalPage>
  );
}