import React, { useEffect, useLayoutEffect, useState } from 'react';
import useTabletMode from '@/hooks/useTabletMode';
import { HEADER_HEIGHT } from '@/components/StickyHeaderBar';
import { MOBILE_HEADER_HEIGHT } from '@/components/MobileHeaderBar';
import useMobileMode from '@/hooks/useMobileMode';
import usePhoneLandscape from '@/hooks/usePhoneLandscape';

/**
 * Shared frame for the open card panel: pinned to where the carousel sits with
 * the page scrolled to the top, and dismissed by any click outside its content.
 */
export default function PanelShell({ anchorRef, onClose, fullscreen, lowered, children }) {
  const [frame, setFrame] = useState(null);
  // The hero carousel is scaled up on tablets, so the offsets to its front card scale too
  const tablet = useTabletMode();
  const mobile = useMobileMode();
  const sideways = usePhoneLandscape();
  const k = tablet === 'portrait' ? 1.8 : tablet === 'landscape' ? 1.2 : 1;

  // Measure once the anchor is in the DOM: when a search pick opens the panel the
  // carousel mounts in the very same commit, so a render-time read misses it and
  // the card would land at the top of the page instead of the carousel's slot.
  // A search pick also opens the panel before the carousel has its final size, so
  // re-measure whenever the anchor resizes.
  useLayoutEffect(() => {
    const el = anchorRef?.current;
    const measure = () => {
      const r = el?.getBoundingClientRect();
      setFrame(r ? { top: r.top + window.scrollY, height: r.height } : { top: 0, height: window.innerHeight });
    };
    measure();
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [anchorRef]);

  useEffect(() => {
    const onDocDown = (e) => {
      if (!e.target.closest('[data-panel-content]')) onClose();
    };
    document.addEventListener('pointerdown', onDocDown, true);
    return () => document.removeEventListener('pointerdown', onDocDown, true);
  }, [onClose]);

  // Phones: the card stacks and centres in the space beneath the header
  // Tall book cards start at the top and scroll, so nothing is cut off
  if (mobile && lowered) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-6 pt-[68px] pb-6 overflow-y-auto" style={{ top: document.querySelector('[data-search-field]')?.getBoundingClientRect().bottom ?? document.querySelector('[data-mobile-bar]')?.getBoundingClientRect().bottom ?? MOBILE_HEADER_HEIGHT }}>{children}</div>
    );
  }
  if (mobile && fullscreen) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center justify-center px-6 overflow-y-auto" style={{ top: MOBILE_HEADER_HEIGHT + 44 }}>{children}</div>
    );
  }
  if (mobile) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center justify-start px-6 pt-6 overflow-y-auto" style={{ top: document.querySelector('[data-search-field]')?.getBoundingClientRect().bottom ?? document.querySelector('[data-mobile-bar]')?.getBoundingClientRect().bottom ?? MOBILE_HEADER_HEIGHT }}>{children}</div>
    );
  }

  if (fullscreen && sideways) {
    return <div className="fixed inset-0 z-30 flex items-start justify-center px-6 overflow-hidden">{children}</div>;
  }

  if (fullscreen) {
    return (
      <div
        className={`fixed inset-0 z-30 flex ${tablet === 'portrait' ? 'items-center' : 'items-end pb-6'} justify-center px-6`}
        style={tablet === 'portrait' ? { top: HEADER_HEIGHT } : undefined}
      >{children}</div>
    );
  }

  // Books hang below the search field: the air between the field's bottom edge
  // and the panel equals the air between the panel and the bottom of the page
  if (lowered) {
    const searchBottom = document.querySelector('input[aria-label="Search"]')?.getBoundingClientRect().bottom ?? 0;
    return (
      <div className="fixed left-0 right-0 bottom-0 z-30 flex items-center justify-center px-6" style={{ top: searchBottom }}>
        {children}
      </div>
    );
  }

  if (!frame) return null;

  // No carousel to pin to (search pick on another page): centre under the header
  if (!anchorRef) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-center px-6" style={{ top: HEADER_HEIGHT }}>
        {children}
      </div>
    );
  }

  return (
    <div
      className="fixed left-0 right-0 z-30 flex items-center justify-center"
      style={{ top: frame.top, height: frame.height, paddingBottom: 336 * k, transform: `translateY(${-36 * k}px)` }}
    >
      {children}
    </div>
  );
}