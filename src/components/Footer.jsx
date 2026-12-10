import React from 'react';
import { Link } from 'react-router-dom';
import FooterWordmark from '@/components/FooterWordmark';
import useMobileMode from '@/hooks/useMobileMode';

// The house map: what the site is, what you can do here, and everything the
// legal and support side of a film site is expected to carry
const COLUMNS = [
  {
    title: 'Explore',
    links: [
      ['/', 'Discover'],
      ['/browse', 'Browse films'],
      ['/tv', 'TV shows'],
      ['/discover', 'Advanced discover'],
      ['/calendar', 'Release calendar'],
      ['/trending', 'Trending'],
      ['/search', 'Search'],
      ['/watchlist', 'Watchlist'],
    ],
  },
  {
    title: 'FilmState',
    links: [
      ['/about', 'About'],
      ['/faq', 'FAQ'],
      ['/contact', 'Contact'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['/terms', 'Terms of use'],
      ['/privacy', 'Privacy policy'],
      ['/dmca', 'DMCA & takedowns'],
      ['/accessibility', 'Accessibility'],
      ['#cookies', 'Cookie settings'],
    ],
  },
];

export default function Footer() {
  const mobile = useMobileMode();

  return (
    <footer
      data-footer-root
      className="w-full border-t border-white/10 px-6 pt-20 pb-10 max-[767px]:pt-10 max-[767px]:pb-8 min-[768px]:max-[1024px]:pt-16"
    >
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="flex flex-col gap-12 min-[900px]:flex-row min-[900px]:items-start min-[900px]:justify-between min-[900px]:gap-20">
          <div className="max-w-[330px]">
            <FooterWordmark height={mobile ? 34 : 30} />
            <p className="mt-6 text-caption-italic text-zinc-500">
              A cinema house for every screen: what is showing this week, what arrives next, and the canon
              worth rewatching &mdash; all kept in one watchlist.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 min-[900px]:gap-x-16">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-section-label">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map(([to, label]) => (
                    <li key={to}>
                      {to === '#cookies' ? (
                        <button
                          type="button"
                          onClick={() => window.dispatchEvent(new Event('filmstate:cookies'))}
                          className="text-caption-plain text-zinc-400 transition-colors hover:text-white active:text-white"
                        >
                          {label}
                        </button>
                      ) : (
                        <Link
                          to={to}
                          className="text-caption-plain text-zinc-400 transition-colors hover:text-white active:text-white"
                        >
                          {label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 h-px w-full bg-white/10" />

        <div className="mt-6 flex flex-col gap-3 text-caption-italic text-zinc-500 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
          <p>&copy; 2026 FilmState. All rights reserved.</p>
          <p className="max-w-[600px] min-[900px]:text-right">
            Film data, posters and stills courtesy of TMDB. FilmState is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
    </footer>
  );
}