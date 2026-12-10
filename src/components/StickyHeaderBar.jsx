import React, { useEffect, useState } from 'react';
import CategoryNav from '@/components/CategoryNav';
import AccountMenu from '@/components/AccountMenu';
import ThemeToggle from '@/components/ThemeToggle';
import HeaderSearch from '@/components/HeaderSearch';
import { PANEL_WIDTH } from '@/lib/panelWidth';
import MobileHeaderBar from '@/components/MobileHeaderBar';
import useMobileMode from '@/hooks/useMobileMode';

const TOP = 0;
// One single row now: brand left, search centred, browse + account right
const NAV_HEIGHT = 56;
export const HEADER_HEIGHT = NAV_HEIGHT;
// Everything on the bar shares this centre line
export const BAR_CENTER = TOP + NAV_HEIGHT / 2;

/**
 * Full-width strip fixed to the top of every page: the wordmark on the left, a
 * narrow centred search field, and the category links plus account icon right.
 */
export default function StickyHeaderBar() {
  // The hairline grounds the strip once content slides beneath it; at the very
  // top of the page the bar stays borderless.
  const [grounded, setGrounded] = useState(0);
  const mobile = useMobileMode();

  useEffect(() => {
    const onScroll = () => setGrounded(Math.min(1, Math.max(0, window.scrollY / 140)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (mobile) return <MobileHeaderBar />;

  return (
    <div className="fixed inset-x-0 z-50 bg-black" style={{ top: TOP, height: HEADER_HEIGHT }}>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/5"
        style={{ opacity: grounded }}
      />
      {/* The FilmState wordmark is its own fixed element on the left */}
      <div className="relative flex h-full w-full items-center px-6 pl-[152px] min-[768px]:max-[1024px]:pl-[140px]">
        <div className="absolute left-1/2 top-1/2 max-w-[calc(100%-720px)] min-[1025px]:max-[1366px]:max-w-[calc(100%-600px)] min-[768px]:max-[1024px]:max-w-[calc(100%-430px)] -translate-x-1/2 min-[768px]:max-[1024px]:left-[138px] min-[768px]:max-[1024px]:translate-x-0 -translate-y-[calc(50%-3px)]" style={{ width: PANEL_WIDTH }}>
          <HeaderSearch />
        </div>
        <div className="ml-auto flex translate-y-[3px] items-center gap-8 min-[768px]:max-[1366px]:gap-5">
          <CategoryNav />
          <AccountMenu variant="text" />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}