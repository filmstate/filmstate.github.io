import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { notifyAiLimit } from '@/lib/aiLimitNotice';

/**
 * Fetches the factual detail block shown in the open card panel. Shared by the
 * square (music, books, games) and cinematic (movies) panel layouts.
 */
export default function useCardDetails(item, category) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let alive = true;
    setInfo(null);
    const isBook = category === 'Books';
    // Books carry their own written card, so no lookup is needed
    if (isBook && item.synopsis) {
      setInfo({
        publisher: item.publisher,
        year: item.year ? String(item.year) : '',
        page_count: item.page_count ? String(item.page_count) : '',
        genre: item.genre,
        synopsis: item.synopsis,
        copyright: item.copyright,
      });
      return;
    }
    // Films with a written card (the fictional grid titles) skip the lookup too
    if (!isBook && item.synopsis) {
      setInfo({
        year: item.year ? String(item.year) : '',
        length: item.length,
        copyright: item.copyright,
        description: item.synopsis,
      });
      return;
    }
    // Music with a cached album renders instantly from the record
    if (category === 'Music' && item.album) {
      setInfo({ album: item.album, year: item.year ? String(item.year) : '', copyright: item.copyright });
      return;
    }
    // The AI lookup (and album caching) runs on the server
    base44.functions.invoke('getItemDetails', { item_id: item.id, kind: 'details' })
      .then(({ data }) => {
        if (alive) setInfo(data);
      })
      .catch((e) => {
        notifyAiLimit(e);
        if (alive) setInfo({});
      });
    return () => {
      alive = false;
    };
  }, [item.id, item.title, item.artist, category]);

  return info;
}