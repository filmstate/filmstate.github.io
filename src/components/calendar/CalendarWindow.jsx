import React, { useEffect, useState } from 'react';
import { fetchTmdb } from '@/lib/tmdb';
import { toMovieItem } from '@/lib/movieItems';
import ReleaseCard from '@/components/calendar/ReleaseCard';
import SectionHead from '@/components/home/SectionHead';
import Reveal from '@/components/home/Reveal';

/**
 * One stretch of the calendar: everything landing between two dates, in the
 * order it arrives.
 */
export default function CalendarWindow({ kicker, title, note, from, to, limit = 18 }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchTmdb({ action: 'calendar', from, to })
      .then((res) => {
        if (alive) setItems((res.items || []).map((m) => toMovieItem(m)));
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [from, to]);

  if (!loading && !items.length) return null;

  return (
    <Reveal>
      <section className="mt-20 max-[767px]:mt-14">
        <SectionHead kicker={kicker} title={title} note={note} />

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-800 border-t-white" />
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 min-[768px]:grid-cols-5 min-[768px]:gap-x-5 min-[1100px]:grid-cols-6">
            {items.slice(0, limit).map((item) => (
              <ReleaseCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </Reveal>
  );
}