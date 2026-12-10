import React from 'react';
import { Outlet } from 'react-router-dom';
import Footer from '@/components/Footer';
import CursorMosaic from '@/components/CursorMosaic';
import ScrollingLogo from '@/components/ScrollingLogo';
import MiniPlayer from '@/components/MiniPlayer';
import ScrollTopButton from '@/components/ScrollTopButton';
import StickyHeaderBar from '@/components/StickyHeaderBar';
import { StickyTagsProvider } from '@/lib/StickyTags';
import { WatchlistProvider } from '@/lib/WatchlistContext';
import useFinePointer from '@/hooks/useFinePointer';
import useMobileMode from '@/hooks/useMobileMode';

function Chrome() {
  const fine = useFinePointer();
  const mobile = useMobileMode();
  return (
    <div className={`${fine ? 'app-cursor-hidden ' : ''}min-h-screen flex flex-col bg-black text-zinc-100`}>
      {fine && <CursorMosaic />}
      <StickyHeaderBar />
      {!mobile && <ScrollingLogo />}
      <main className="w-full flex-1 px-6 pt-[96px] max-[767px]:pt-0 pb-[12px]">
        <Outlet />
      </main>
      <Footer />
      <MiniPlayer />
      <ScrollTopButton />
    </div>
  );
}

export default function Layout() {
  return (
    <StickyTagsProvider>
      <WatchlistProvider>
        <Chrome />
      </WatchlistProvider>
    </StickyTagsProvider>
  );
}