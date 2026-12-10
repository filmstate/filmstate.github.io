import React, { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import ReviewComposer from '@/components/reviews/ReviewComposer';
import ReviewList from '@/components/reviews/ReviewList';
import { STATIC_MODE } from '@/lib/staticMode';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80)';

/**
 * The house book: every note filed by people watching along, the average score
 * set large beside its meter, and the reader's own note kept editable in place.
 */
export default function ReviewSection({ tmdbId, mediaType = 'movie', title }) {
  const [reviews, setReviews] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const page = await base44.entities.Review.filter(
      { tmdb_id: tmdbId, media_type: mediaType },
      { sort: '-created_date', limit: 50 },
    );
    setReviews(page.items || []);
    setLoading(false);
  }, [tmdbId, mediaType]);

  useEffect(() => {
    // The house book is kept on the app's own server; a static host has none.
    if (STATIC_MODE) {
      setLoading(false);
      return;
    }
    setLoading(true);
    load();
  }, [load]);

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
  }, []);

  const mine = me ? reviews.find((review) => review.created_by_id === me.id) : null;
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + (Number(review.score) || 0), 0) / reviews.length
    : 0;

  const submit = async ({ score, body }) => {
    if (mine) {
      await base44.entities.Review.update(mine.id, { score, body });
    } else {
      await base44.entities.Review.create({
        tmdb_id: tmdbId,
        media_type: mediaType,
        title: title || '',
        score,
        body,
        author: me?.full_name || 'A viewer',
      });
    }
    await load();
  };

  const remove = async (id) => {
    await base44.entities.Review.delete(id);
    await load();
  };

  if (STATIC_MODE || loading) return null;

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h2 className="text-section-label">The house book</h2>
          <p className="mt-2 text-caption-italic text-zinc-500">Notes filed by people watching along with you</p>
        </div>

        {reviews.length ? (
          <div className="flex items-end gap-3">
            <p className="font-display text-[36px] leading-none tracking-[-0.02em] text-zinc-100 max-[767px]:text-[30px]">
              {average.toFixed(1)}
            </p>
            <div className="pb-1">
              <div className="h-[3px] w-24 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${average * 10}%`, backgroundImage: RAINBOW }} />
              </div>
              <p className="mt-2 text-caption-italic text-zinc-500">
                {reviews.length} {reviews.length === 1 ? 'voice' : 'voices'}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {me ? (
        <ReviewComposer key={mine?.id || 'new'} initial={mine} onSubmit={submit} />
      ) : (
        <p className="mt-6 text-caption-italic text-zinc-500">
          <Link to="/login" className="text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white">
            Sign in
          </Link>{' '}
          to file a note of your own.
        </p>
      )}

      {reviews.length ? (
        <ReviewList reviews={reviews} meId={me?.id} onDelete={remove} />
      ) : (
        <p className="mt-6 text-caption-italic text-zinc-500">
          No voices on this one yet — yours would be the first.
        </p>
      )}
    </section>
  );
}