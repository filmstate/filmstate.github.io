import React from 'react';
import { Trash2 } from 'lucide-react';

const when = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** The notes filed so far, newest first, with the reader's own marked. */
export default function ReviewList({ reviews = [], meId, onDelete }) {
  if (!reviews.length) return null;

  return (
    <ul className="mt-7 border-t border-white/10">
      {reviews.map((review) => {
        const mine = review.created_by_id === meId;
        const author = review.author || 'A viewer';
        return (
          <li key={review.id} className="flex gap-4 border-b border-white/5 py-5 max-[767px]:gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 font-display text-[13px] text-zinc-300"
            >
              {author.trim().charAt(0).toUpperCase()}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="truncate text-title-notch text-zinc-200">{author}</p>
                <span className="text-caption-label text-amber-300">{review.score}/10</span>
                <span className="text-caption-italic text-zinc-600">{when(review.created_date)}</span>
                {mine ? <span className="text-caption-italic text-zinc-500">your note</span> : null}
              </div>

              {review.body ? (
                <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-zinc-400">{review.body}</p>
              ) : null}
            </div>

            {mine && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(review.id)}
                aria-label="Delete your note"
                className="h-7 w-7 shrink-0 self-start rounded-full border border-transparent text-zinc-600 transition-colors hover:border-white/20 hover:text-zinc-200"
              >
                <Trash2 size={13} className="mx-auto" />
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}