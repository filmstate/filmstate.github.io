import React from 'react';
import LegalPage from '@/components/LegalPage';
import { usePageMeta } from '@/lib/pageMeta';
import { useJsonLd } from '@/lib/jsonLd';

const FAQS = [
  {
    q: 'Is FilmState free to use?',
    a: 'Yes. Discovering, browsing and searching the catalogue is free. You only need an account so your watchlist can follow you between devices.',
  },
  {
    q: 'Can I watch or download films on FilmState?',
    a: 'No. FilmState is a discovery house, not a streaming service. We never host, stream or offer downloads of any film. Trailers are embedded from TMDB and play from the source.',
  },
  {
    q: 'Where does the film data come from?',
    a: 'Posters, stills, synopses, cast, ratings and trailers are supplied by TMDB. FilmState is not endorsed or certified by TMDB.',
  },
  {
    q: 'How is the Top 10 chosen?',
    a: 'It is the week\u2019s trending films, ranked by how many people are looking at them right now. It changes as the week does, and no one can pay to be in it.',
  },
  {
    q: 'Why does a film have no score or a missing poster?',
    a: 'Very new or very small releases sometimes reach the database before their artwork does. We show what exists and fill the rest in as the data arrives.',
  },
  {
    q: 'How do I save a film to my watchlist?',
    a: 'Use the bookmark icon on any poster, or the save button on a film page. Everything you save appears on the Watchlist page in your account.',
  },
  {
    q: 'Do I need an account to use the site?',
    a: 'You can browse and search without one. An account is only needed to keep a watchlist.',
  },
  {
    q: 'How do I delete my account or my data?',
    a: 'Send a request from the contact page using the same email address as your account, and we will remove your account and its watchlist.',
  },
  {
    q: 'Does FilmState use cookies?',
    a: 'Only what is needed to keep you signed in. We do not sell data or run third-party advertising trackers. See the privacy policy for detail.',
  },
  {
    q: 'How do I report a wrong poster, trailer or synopsis?',
    a: 'Use the contact page and choose "Content correction". Include the film title and what is wrong, and we will fix it or remove it.',
  },
  {
    q: 'I own the rights to a film. How do I request a takedown?',
    a: 'Follow the process on the DMCA page. We act on complete notices that identify the work and the material in question.',
  },
];

export default function Faq() {
  usePageMeta({
    title: 'Film FAQ — Is It Free, Where to Watch & More | FilmState',
    description:
      'Answers about FilmState: is it free, does it stream films, where the data comes from, how the Top 10 is chosen, watchlists, accounts and takedown requests.',
    path: '/faq',
  });

  useJsonLd(
    'faq',
    React.useMemo(
      () => ({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      }),
      []
    )
  );

  return (
    <LegalPage title="Frequently asked questions">
      <p>The short answers to what people ask most. Anything not covered here belongs on the contact page.</p>

      <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
        {FAQS.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-caption-plain not-italic text-zinc-200 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="mt-[2px] shrink-0 text-caption-plain text-zinc-500 transition-transform duration-300 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-[640px]">{item.a}</p>
          </details>
        ))}
      </div>
    </LegalPage>
  );
}