import React from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '@/lib/pageMeta';
import PageIntro from '@/components/brand/PageIntro';
import PageClose from '@/components/brand/PageClose';
import CalendarWindow from '@/components/calendar/CalendarWindow';

// Local dates, not UTC: a release day should not slide a day in Dhaka
const iso = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/**
 * The release calendar: what is landing this week, over the next month, and
 * further out — each arrival on its own poster with the day printed on it.
 */
export default function Calendar() {
  usePageMeta({
    title: `Movie Release Calendar ${new Date().getFullYear()} — Films Coming Soon | FilmState`,
    description: `Every movie coming soon to cinemas: what is out this week, next month and into ${new Date().getFullYear() + 1}, with the release day printed on the poster.`,
    path: '/calendar',
  });

  return (
    <div className="max-[767px]:pt-4">
      <PageIntro
        kicker="The calendar"
        title="What is coming"
        note="Every arrival in the next few months, in the order it lands"
      />

      <CalendarWindow
        kicker="This week"
        title="Seven days out"
        note="The next arrivals on the big screen"
        from={iso(0)}
        to={iso(7)}
      />

      <CalendarWindow
        kicker="The next month"
        title="Four weeks further"
        note="Tickets not on sale yet"
        from={iso(8)}
        to={iso(37)}
      />

      <CalendarWindow
        kicker="Further out"
        title="The rest of the season"
        note="The long view"
        from={iso(38)}
        to={iso(120)}
      />

      <div className="mt-16 flex flex-wrap gap-x-7 gap-y-3">
        <Link to="/discover?sort=primary_release_date.desc" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Newest releases, filtered &rarr;
        </Link>
        <Link to="/trending" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Trending now &rarr;
        </Link>
        <Link to="/tv" className="text-caption-italic text-zinc-400 transition-colors hover:text-white">
          Television &rarr;
        </Link>
      </div>

      <PageClose text="The calendar turns all year. Come back when the next season is announced." />
    </div>
  );
}