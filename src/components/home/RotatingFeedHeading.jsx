import React, { useEffect, useState } from 'react';

// Three headlines, each written around a search someone actually types:
// "what to watch tonight", "best new movies to watch", "great films by genre".
// Every frame carries the same weight for search, the style is what changes.
const FRAMES = [
  {
    kicker: 'FilmState · Now showing',
    lines: ['What to watch', 'tonight'],
    effect: 'rise',
  },
  {
    kicker: 'New releases · Streaming now',
    lines: ['Best new movies', 'to watch now'],
    effect: 'focus',
  },
  {
    kicker: 'Trending · Top rated · By genre',
    lines: ['Find your next', 'great film'],
    effect: 'wipe',
  },
];

const HOLD = 7000;
const TITLE =
  'frame-title mt-[15px] font-display text-[36px] max-[767px]:text-[28px] min-[768px]:max-[1366px]:text-[clamp(28px,3.4vw,36px)] font-normal leading-[1.15] tracking-[-0.0176em] text-zinc-200';

/**
 * The feed's headline, rotating through three SEO-written frames on a slow
 * cross-fade. Only the frame on screen is an <h1>, so the page always states
 * one headline. Pure CSS animation — no libraries, no layout thrash.
 */
export default function RotatingFeedHeading() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % FRAMES.length), HOLD);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="grid text-center">
      {FRAMES.map((frame, i) => {
        const active = i === index;
        const Tag = active ? 'h1' : 'div';
        return (
          <div
            key={frame.effect}
            aria-hidden={active ? undefined : 'true'}
            className={`[grid-area:1/1] transition-opacity duration-700 ease-out ${active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            {/* Re-keying the active frame restarts its own entrance animation */}
            <div key={active ? index : 'rest'} className={`frame-${frame.effect}`}>
              <p className="frame-kicker text-section-label">{frame.kicker}</p>
              <Tag className={TITLE}>
                {frame.lines.map((line) => (
                  <span key={line} className="frame-line">
                    <span>{line}</span>
                  </span>
                ))}
              </Tag>
            </div>
          </div>
        );
      })}
    </header>
  );
}