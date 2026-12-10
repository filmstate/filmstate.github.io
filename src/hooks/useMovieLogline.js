import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export const LOGLINE_MAX_CHARS = 95;

/**
 * One short sentence for the movie card. Uses the cached logline when present,
 * otherwise condenses the full description once and stores it on the record.
 */
export default function useMovieLogline(item, info) {
  const [line, setLine] = useState(item.logline || null);

  useEffect(() => {
    if (item.logline) {
      setLine(item.logline);
      return;
    }
    const source = info?.description;
    if (!source) return;
    let alive = true;
    base44.functions.invoke('getItemDetails', { item_id: item.id, kind: 'logline' }).then(({ data }) => {
      if (alive && data?.logline) setLine(data.logline);
    }).catch(() => {});
    return () => {
      alive = false;
    };
  }, [item.id, item.logline, item.title, info?.description]);

  return line;
}