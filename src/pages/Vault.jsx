import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import useVibe from '@/hooks/useVibe';
import VaultRow from '@/components/VaultRow';
import DiscoverFeedHeading from '@/components/DiscoverFeedHeading';
import { bookGridItems, bookGridAspect } from '@/lib/bookGrid';
import useElementWidth from '@/hooks/useElementWidth';
import useTabletMode from '@/hooks/useTabletMode';
import useMobileMode from '@/hooks/useMobileMode';

const CATS = ['Music', 'Movies', 'Books'];

export default function Vault() {
  const { marks, act, loading } = useVibe();
  const [content, setContent] = useState(null);
  const scale = 100;
  const [gridRef, gridWidth] = useElementWidth();
  // At 100% a music cover matches a "More for You" card on the Music page
  // (7 per row, 37px gaps); movies and books grow by the same factor
  // On tablets "More for You" shows fewer, bigger music cards per row
  const tablet = useTabletMode();
  const mobile = useMobileMode();
  // On phones a slice of the next card peeks in so the row reads as swipeable
  const perRow = mobile ? 2.3 : tablet === 'portrait' ? 4 : tablet === 'landscape' ? 5 : 7;
  const gap = mobile ? 16 : 37;
  const boost = gridWidth ? (gridWidth - gap * (perRow - 1)) / perRow / Math.sqrt(17000) : 1;

  useEffect(() => {
    base44.entities.ContentLibrary.list('-created_date', 500).then(setContent);
  }, []);

  if (loading || !content) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  const saved = content.filter((c) => marks[c.id]?.saved);
  // Same slot proportions each book has on the Books page
  const bookRatios = {};
  bookGridItems(content.filter((c) => c.category === 'Books')).forEach((b, i) => {
    bookRatios[b.id] = bookGridAspect(b, i);
  });
  const bookAspect = (item) => bookRatios[item.id] ?? bookGridAspect(item, 0);

  return (
    <div className="relative z-10 mt-[56px] pb-[30px]">
      <DiscoverFeedHeading kicker="the vault" title="Everything you've kept" />

      <div ref={gridRef} className="mt-[96px] space-y-12" data-section="vault-grid">
        {CATS.map((cat) => (
          <VaultRow
            key={cat}
            category={cat}
            items={saved.filter((c) => c.category === cat)}
            onRemove={(item) => act(item, 'save')}
            aspectFor={cat === 'Books' ? bookAspect : null}
            scale={scale}
            boost={boost}
          />
        ))}
      </div>
    </div>
  );
}