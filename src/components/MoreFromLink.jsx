import React from 'react';
import { requestSearch } from '@/lib/searchRequest';
import { titleCase } from '@/lib/titleCase';

// What the creator is called in each category
const CREATOR_LABEL = {
  Music: 'Artist',
  Movies: 'Director',
  Books: 'Author',
  Games: 'Studio',
  Podcasts: 'Host',
};

/**
 * Linked caption that hands the creator's name to the header search,
 * so the visitor can browse more of their work.
 */
export default function MoreFromLink({ creator, category, onNavigate }) {
  if (!creator) return null;

  const label = CREATOR_LABEL[category] || 'Artist';

  return (
    <button
      onClick={() => {
        onNavigate?.();
        requestSearch(creator);
      }}
      className="text-caption-plain text-zinc-300 underline decoration-white/30 hover:text-white hover:decoration-white transition-colors"
    >
      More from {label}: {titleCase(creator)}
    </button>
  );
}