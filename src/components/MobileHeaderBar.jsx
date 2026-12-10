import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

// Masthead plate + bar travel together: the pair sticks to the top of the
// screen, so the wordmark stays put and the sections never leave reach.
export const MOBILE_MASTHEAD_HEIGHT = 46;
export const MOBILE_BAR_HEIGHT = 52;
export const MOBILE_HEADER_HEIGHT = MOBILE_MASTHEAD_HEIGHT + MOBILE_BAR_HEIGHT;

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const LINKS = [
  { label: 'Discover', to: '/' },
  { label: 'Browse', to: '/browse' },
  { label: 'TV', to: '/tv' },
  { label: 'Watchlist', to: '/watchlist' },
];

/**
 * Phone header, two plates: the wordmark printed black on white across the
 * full width of the screen, then the room's own black bar carrying the three
 * sections, the search door and the light switch.
 */
export default function MobileHeaderBar() {
  const { pathname } = useLocation();

  return (
    <div className="sticky top-0 z-50">
      <div
        className="mobile-masthead relative flex items-center justify-center px-4"
        style={{ height: MOBILE_MASTHEAD_HEIGHT }}
      >
        <Link
          to="/"
          aria-label="FilmState — home"
          className="mobile-wordmark whitespace-nowrap font-display font-bold"
          style={{ fontSize: 'clamp(28px, 9.6vw, 40px)', letterSpacing: '-0.035em', lineHeight: 1 }}
        >
          FilmState
        </Link>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px" style={{ backgroundImage: RAINBOW }} />
      </div>

      <div data-mobile-bar className="relative bg-black">
        <div className="flex items-center gap-5 px-5" style={{ height: MOBILE_BAR_HEIGHT }}>
          <nav aria-label="Sections" className="flex items-center gap-4">
            {LINKS.map((l) => {
              const active = l.to === '/' ? pathname === '/' : pathname.startsWith(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={active ? 'page' : undefined}
                  className={`-mx-1 whitespace-nowrap py-2 text-title-notch transition-colors ${active ? 'text-white' : 'text-zinc-500'}`}
                >
                  <span className="relative">
                    {l.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[3px] h-px rounded-full"
                        style={{ backgroundImage: RAINBOW, animation: 'dividerHue 3s linear infinite' }}
                      />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            <Link
              to="/search"
              aria-label="Search films"
              className="relative flex h-7 w-7 items-center justify-center rounded-full border border-white/25 text-zinc-300 transition-colors duration-300 after:absolute after:-inset-2 after:content-[''] hover:border-white/60 hover:text-white"
            >
              <Search className="h-[14px] w-[14px]" strokeWidth={1.5} />
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/[0.07]" />
      </div>
    </div>
  );
}