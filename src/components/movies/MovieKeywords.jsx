import React from 'react';
import { Link } from 'react-router-dom';
import { keywordPath } from '@/lib/mediaLinks';

/**
 * What the film is about, in its own words: TMDB's theme keywords, each one a
 * door into everything else filed under the same word.
 */
export default function MovieKeywords({ keywords = [] }) {
  if (!keywords.length) return null;

  return (
    <div className="mt-7">
      <p className="text-caption-label text-zinc-600">Themes</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {keywords.map((keyword) => (
          <Link
            key={keyword}
            to={keywordPath(keyword)}
            className="rounded-full border border-white/10 px-3 py-1 text-caption-italic text-zinc-500 transition-colors hover:border-white/40 hover:text-zinc-200"
          >
            {keyword}
          </Link>
        ))}
      </div>
    </div>
  );
}