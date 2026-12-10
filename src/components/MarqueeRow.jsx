import React from 'react';
import MediaCard from '@/components/MediaCard';
import { matchesTag } from '@/lib/filterTags';

export default function MarqueeRow({ items, direction, duration, height, aspect, activeTag, marks, onAct, reasonFor }) {
  if (!items.length) return null;
  const anim = `${direction === 'right' ? 'marqueeRight' : 'marqueeLeft'} ${duration}s linear infinite`;

  const copy = (idx) => (
    <div className="flex gap-2 pr-2 shrink-0">
      {items.map((item, i) => (
        <MediaCard
          key={`${item.id}-${idx}-${i}`}
          item={item}
          aspect={aspect}
          height={height}
          mark={marks[item.id]}
          onAct={onAct}
          dim={!matchesTag(item, activeTag)}
          compact
          className="marquee-card"
        />
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden py-6 -my-6">
      <div className="marquee-track flex w-max" style={{ animation: anim }}>
        {copy(0)}
        {copy(1)}
      </div>
    </div>
  );
}