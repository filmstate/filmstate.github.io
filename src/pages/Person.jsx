import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTmdb, profileUrl } from '@/lib/tmdb';
import { usePageMeta, metaDescription } from '@/lib/pageMeta';
import PersonHero from '@/components/person/PersonHero';
import PersonFacts from '@/components/person/PersonFacts';
import PersonCredits from '@/components/person/PersonCredits';
import PersonCrew from '@/components/person/PersonCrew';
import PersonTv from '@/components/person/PersonTv';
import TickerBand from '@/components/home/TickerBand';
import Reveal from '@/components/home/Reveal';
import PageClose from '@/components/brand/PageClose';
import Breadcrumbs from '@/components/brand/Breadcrumbs';
import { useJsonLd } from '@/lib/jsonLd';
import { personSchema } from '@/lib/structuredData';

/**
 * One page holds everything about a person: the portrait and biography, the
 * record facts, the films they are known for, the whole filmography, the work
 * they did behind the camera and the series they appeared in.
 */
export default function Person() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setData(null);
    fetchTmdb({ action: 'person', slug })
      .then((res) => {
        if (!alive) return;
        if (res?.error) throw new Error(res.error);
        setData(res);
      })
      .catch((e) => { if (alive) setError(e); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug]);

  const person = data?.person;
  const notFound = !loading && (error || !person);

  usePageMeta({
    title: person ? `${person.name} — Movies and TV Shows | FilmState` : 'FilmState — Cinema, in one state',
    description: person
      ? metaDescription(
          person.biography,
          `Every movie and TV show featuring ${person.name}, newest first, with ratings and where to watch.`,
        )
      : '',
    path: person ? `/person/${slug}` : '',
    image: person?.profile ? profileUrl(person.profile, 'h632') : '',
  });

  useJsonLd(
    'person',
    useMemo(
      () =>
        personSchema({
          person,
          path: person ? `/person/${slug}` : '',
          image: person?.profile ? profileUrl(person.profile, 'h632') : '',
        }),
      [person, slug],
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
        <h1 className="mt-4 font-display text-[30px] text-zinc-200">We have no record of this person.</h1>
        <Link to="/" className="mt-8 inline-block rounded-full border border-zinc-600 px-7 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white">
          Back to discovery
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] max-[767px]:pt-4">
      <Breadcrumbs items={[{ label: 'People', to: '/search' }, { label: person.name }]} />

      <PersonHero person={person} />

      {data.credits?.length ? (
        <div className="max-[767px]:-mx-6">
          <TickerBand items={data.credits.slice(0, 10)} />
        </div>
      ) : null}

      <Reveal><PersonFacts person={person} totals={data.totals} active={data.active} /></Reveal>

      <Reveal><PersonCredits knownFor={data.known_for} items={data.credits} /></Reveal>

      <Reveal><PersonCrew items={data.crew} /></Reveal>

      <Reveal><PersonTv items={data.tv} /></Reveal>

      <PageClose text="That’s the whole record. Every credit opens the film it belongs to." />
    </div>
  );
}