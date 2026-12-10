import React from 'react';

/**
 * Thin ticker of film titles drifting leftwards between the hero and the feed.
 * Hovering holds it still so a title can be read.
 */
export default function TickerBand({ items = [] }) {
  if (!items.length) return null;
  const line = items.slice(0, 10);
  const loop = [...line, ...line];

  return (
    <div className="group marquee-area relative mt-2 overflow-hidden border-y border-white/10 py-[10px]">
      <div
        className="marquee-track flex w-max items-center gap-7 group-hover:[animation-play-state:paused]"
        style={{ animation: 'marqueeLeft 52s linear infinite' }}
      >
        {loop.map((item, i) => (
          <span key={`${item.id}-${i}`} className="flex items-center gap-7 whitespace-nowrap">
            <span className="text-title-notch text-zinc-500">{item.title}</span>
            <span className="text-[9px] leading-none text-zinc-700">&#10022;</span>
          </span>
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-12 min-[768px]:w-24"
        style={{ background: 'linear-gradient(to right, rgb(var(--fade-ink)) 0%, rgba(var(--fade-ink),0.85) 45%, rgba(var(--fade-ink),0) 100%)' }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-12 min-[768px]:w-24"
        style={{ background: 'linear-gradient(to left, rgb(var(--fade-ink)) 0%, rgba(var(--fade-ink),0.85) 45%, rgba(var(--fade-ink),0) 100%)' }}
      />
    </div>
  );
}