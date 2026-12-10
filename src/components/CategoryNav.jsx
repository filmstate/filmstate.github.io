import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const LINKS = [
  { label: 'Discover', to: '/' },
  { label: 'Browse', to: '/browse' },
  { label: 'TV', to: '/tv' },
  { label: 'Watchlist', to: '/watchlist' },
];

/**
 * The three rooms of the house, centred in the fixed header bar. The active
 * underline lights up in the same rainbow the filter row uses.
 */
export default function CategoryNav() {
  const { pathname } = useLocation();

  return (
    <nav className="flex items-center gap-8 whitespace-nowrap">
      {LINKS.map((l) => {
        const active = l.to === '/' ? pathname === '/' : pathname.startsWith(l.to);
        return (
          <Link
            key={l.to}
            to={l.to}
            className={`relative px-1 text-title-notch whitespace-nowrap transition-colors ${
              active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300 active:text-white'
            }`}
          >
            {l.label}
            {active && (
              <span
                className="absolute left-1 right-1 -bottom-[2px] h-px rounded-full"
                style={{ backgroundImage: RAINBOW, animation: 'dividerHue 3s linear infinite' }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}