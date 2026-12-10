import React from 'react';
import StickyHeaderBar from '@/components/StickyHeaderBar';
import WordmarkLink from '@/components/WordmarkLink';
import Footer from '@/components/Footer';
import useMobileMode from '@/hooks/useMobileMode';
import { usePageMeta } from '@/lib/pageMeta';

/**
 * Shared shell for the quiet legal pages. Carries the same sticky header and
 * footer as the rest of the site, with the copy left-aligned on the 24px margin.
 */
export default function LegalPage({ title, description, children }) {
  const mobile = useMobileMode();
  usePageMeta({
    title: `${title} | FilmState`,
    description,
    path: typeof window === 'undefined' ? '' : window.location.pathname,
  });
  return (
    <div className="flex min-h-screen flex-col bg-black text-zinc-300">
      <StickyHeaderBar />
      {!mobile && (
        <div className="fixed left-6 top-0 z-[70] flex h-[48px] items-center">
          <WordmarkLink />
        </div>
      )}
      <div className="flex-1 px-6 pt-[120px] pb-24">
        <h1 className="font-display text-[36px] font-normal leading-[1.15] tracking-[-0.0176em] text-zinc-200">
          {title}
        </h1>
        <div className="mt-10 max-w-[68ch] space-y-6 font-body text-[16px] italic leading-[1.6] tracking-[-0.032em] text-zinc-400">
          {children}
        </div>
      </div>
      <Footer />
    </div>
  );
}