import React from 'react';

// Category-specific second line: what identifies the item beyond its title
const metaFor = (item) => {
  if (item.category === 'Movies') return item.year ? String(item.year) : item.genre || '';
  if (item.category === 'Music') return [item.artist, item.genre].filter(Boolean).join(' · ');
  return item.artist || '';
};

/**
 * Title + italic metadata caption shown under a cover, truncated to one line each
 * so grid rows keep an even rhythm.
 */
export default function CardLabel({ item, className = '', metaClassName = '' }) {
  const meta = metaFor(item);

  return (
    <div className={`min-w-0 ${className}`}>
      <p className="text-caption-plain text-zinc-300 truncate">{item.title}</p>
      {meta && <p className={`text-caption-italic text-zinc-600 truncate ${metaClassName}`}>{meta}</p>}
    </div>
  );
}