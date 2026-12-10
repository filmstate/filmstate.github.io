import React from 'react';
import MosaicGrid from '@/components/MosaicGrid';
import SectionHead from '@/components/home/SectionHead';

/**
 * A home section laid out as the house grid rather than a rail: the same card
 * language as "More For You", with the section's own headline above it.
 */
export default function GridSection({ kicker, title, note, href, items = [], width, height, marks = {}, onAct, onOpen, tablet = null }) {
  if (!items.length || !width) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <SectionHead kicker={kicker} title={title} note={note} href={href} />

      <div className="mt-7">
        <MosaicGrid
          items={items}
          width={width}
          height={height}
          aspect="16 / 9"
          category="Movies"
          activeTag="All"
          match={() => true}
          marks={marks}
          onAct={onAct}
          onOpen={onOpen}
          tablet={tablet}
        />
      </div>
    </section>
  );
}