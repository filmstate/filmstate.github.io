import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '@/lib/pageMeta';
import SectionDivider from '@/components/SectionDivider';

const DOORS = [
  { to: '/', label: 'Discovery' },
  { to: '/browse', label: 'Browse all films' },
  { to: '/tv', label: 'TV shows' },
  { to: '/discover', label: 'By genre & year' },
  { to: '/search', label: 'Search' },
];

/**
 * The page a visitor lands on when the house has no such room. It is served as
 * a real 404 (the meta below reaches crawlers), but it still looks like the
 * programme and hands them the way back in.
 */
export default function PageNotFound() {
  usePageMeta({
    title: 'Page not found — FilmState',
    description: 'This page is not in the programme. Head back to discovery to find a film to watch tonight.',
    robots: 'noindex, follow',
  });

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'prerender-status-code');
    meta.setAttribute('content', '404');
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return (
    <div className="min-h-screen bg-black px-6 py-20 text-zinc-100 max-[767px]:py-14">
      <div className="mx-auto max-w-[720px]">
        <p className="text-section-label">Error 404</p>
        <h1 className="mt-3 font-display text-[40px] leading-[1.06] tracking-[-0.024em] max-[767px]:text-[30px]">
          This page is not in the programme.
        </h1>
        <p className="mt-4 text-caption-italic text-zinc-500">
          The address you followed may have moved, or the film has left the reel.
        </p>

        <SectionDivider className="!mb-0 !mt-7" />

        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
          {DOORS.map((door) => (
            <li key={door.to}>
              <Link
                to={door.to}
                className="text-caption-plain text-zinc-300 transition-colors hover:text-white"
              >
                {door.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}