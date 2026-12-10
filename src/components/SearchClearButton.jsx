import React from 'react';
import { X } from 'lucide-react';

/**
 * Wipes the current query in one tap. Sits at the right edge of the search
 * field, immediately left of the microphone, and only shows with text present.
 */
export default function SearchClearButton({ onClear }) {
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label="Clear search"
      className="absolute right-[42px] top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-zinc-500 transition-colors hover:text-zinc-200"
    >
      <X className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
}