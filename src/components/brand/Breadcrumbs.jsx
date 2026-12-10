import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useJsonLd } from '@/lib/jsonLd';
import { breadcrumbSchema } from '@/lib/structuredData';

/**
 * The trail back through the house, printed small above the title and handed to
 * search engines as a BreadcrumbList. The last step is the page itself, so it
 * carries no link.
 */
export default function Breadcrumbs({ items = [], className = '' }) {
  const trail = [{ label: 'Home', to: '/' }, ...items];
  const key = JSON.stringify(trail);
  useJsonLd('breadcrumbs', useMemo(() => breadcrumbSchema(trail), [key]));

  return (
    <nav aria-label="Breadcrumb" className={`min-w-0 ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption-italic">
        {trail.map((item, index) => {
          const last = index === trail.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="text-zinc-700">
                  /
                </span>
              ) : null}
              {last || !item.to ? (
                <span aria-current={last ? 'page' : undefined} className="truncate text-zinc-400">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="whitespace-nowrap text-zinc-500 transition-colors hover:text-white">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}