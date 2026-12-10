import React from 'react';
import PosterCard from '@/components/home/PosterCard';
import SectionHead from '@/components/home/SectionHead';
import RailSlider from '@/components/home/RailSlider';

/**
 * A home section of posters on the rail engine: wheel, drag and arrows on
 * desktop, swipe on touch, and the house's arch while the page scrolls.
 */
export default function PosterRail({ kicker, title, note, href, items = [], ranked = false, marks = {}, onOpen, onAct }) {
  if (!items.length) return null;

  return (
    <section className="mt-20 max-[767px]:mt-14">
      <SectionHead kicker={kicker} title={title} note={note} href={href} />

      <RailSlider className="mt-7">
        {items.map((item, i) => (
          <div key={item.id} className="shrink-0">
            <PosterCard
              item={item}
              rank={ranked ? i + 1 : null}
              mark={marks[item.id] || {}}
              onOpen={onOpen}
              onAct={onAct}
            />
          </div>
        ))}
      </RailSlider>
    </section>
  );
}