import React from 'react';

/** Three voices from the audience, as written on TMDB. */
export default function MovieReviews({ reviews = [] }) {
  if (!reviews.length) return null;

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      <h2 className="text-section-label">From the audience</h2>

      <div className="mt-6 grid gap-5 max-[767px]:mt-5 max-[767px]:gap-4 min-[900px]:grid-cols-3">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="flex h-full flex-col rounded-[12px] border border-white/10 bg-white/5 p-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-title-notch text-zinc-200">{review.author}</p>
              {review.rating ? (
                <span className="shrink-0 text-caption-label text-zinc-500">{review.rating}/10</span>
              ) : null}
            </div>

            <p className="mt-3 line-clamp-5 text-[14px] leading-relaxed text-zinc-400">{review.content}</p>

            {review.url ? (
              <a
                href={review.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-4 text-caption-italic text-zinc-500 transition-colors hover:text-white"
              >
                Read the full review &rarr;
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}