import React from 'react';
import RotatingFeedHeading from '@/components/home/RotatingFeedHeading';

/**
 * Centred anchor above the barrel carousel. With no props it rotates through
 * the home page's three SEO headline frames; a page that wants one fixed line
 * passes its own kicker and title.
 */
export default function DiscoverFeedHeading({ kicker, title }) {
  if (kicker || title) {
    return (
      <header className="text-center">
        <p className="text-section-label">{kicker}</p>
        <h1 className="mt-[15px] font-display text-[36px] max-[767px]:text-[28px] min-[768px]:max-[1366px]:text-[clamp(28px,3.4vw,36px)] font-normal leading-[1.15] tracking-[-0.0176em] text-zinc-200">
          {title}
        </h1>
      </header>
    );
  }

  return <RotatingFeedHeading />;
}