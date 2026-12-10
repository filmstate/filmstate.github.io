import React from 'react';
import { ASPECTS } from '@/lib/filterTags';
import SectionDivider from '@/components/SectionDivider';
import CardLabel from '@/components/CardLabel';
import SaveBookmarkIcon from '@/components/SaveBookmarkIcon';
import VaultCover from '@/components/VaultCover';

// Every card covers the same visual area at 100%; each category keeps its own
// aspect, so width and height follow from area and ratio
const ANCHOR_AREA = 17000;
const BOOK_SHELF_HEIGHT = 156;

/**
 * One category's saved covers laid out as a single horizontal row, preceded by
 * a hairline divider and an uppercase label.
 */
export default function VaultRow({ category, items, onRemove, aspectFor = null, scale = 100, boost = 1 }) {
  const aspect = ASPECTS[category] || '16 / 9';
  const [aw, ah] = aspect.split('/').map((n) => parseFloat(n));
  const isBooks = category === 'Books';
  // Books keep the exact per-title proportions of the Books grid
  const ratioOf = (item) => (aspectFor ? aspectFor(item) : aw / ah);
  const area = ANCHOR_AREA * (boost * scale / 100) ** 2;
  const sizeOf = (item) => {
    const ratio = ratioOf(item);
    // Books share one shelf height; width follows each cover
    if (isBooks) {
      const height = Math.round(BOOK_SHELF_HEIGHT * boost * (scale / 100));
      return { width: Math.round(height * ratio), height };
    }
    const width = Math.sqrt(area * ratio);
    return { width: Math.round(width), height: Math.round(width / ratio) };
  };

  return (
    <section className="w-full">
      <p className="text-section-label !text-zinc-600">{category}</p>
      <div className="mt-1 mb-4 max-[767px]:hidden">
        <SectionDivider className="!mt-0 !mb-0" />
      </div>

      <div className="overflow-x-auto no-scrollbar max-[767px]:-mr-5">
      <div className="w-max min-w-full max-[767px]:pr-5">
      {/* On phones the divider lives inside the row and scrolls with the cards */}
      <div className="mt-1 mb-4 min-[768px]:hidden">
        <SectionDivider className="!mt-0 !mb-0" />
      </div>
      <div className={`flex ${isBooks ? 'items-end' : 'items-start'}`} style={{ gap: 16 }}>
        {items.length === 0 ? (
          <p className="text-caption-italic text-zinc-600">Nothing saved yet.</p>
        ) : (
          items.map((item) => {
            const { width, height } = sizeOf(item);
            return (
            <div key={item.id} className="shrink-0" style={{ width }}>
              <div className="group relative overflow-hidden" style={{ height }}>
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                  <VaultCover item={item} book={isBooks} ratio={ratioOf(item)} />
                </div>
                <div className="on-media absolute inset-x-0 bottom-0 flex items-end p-1.5 bg-gradient-to-t from-black/90 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <button
                    aria-label="Unsave"
                    title="Remove from Vault"
                    onClick={() => onRemove(item)}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 backdrop-blur-md transition-colors hover:bg-white/25"
                  >
                    <SaveBookmarkIcon size={10} filled className="text-green-400" />
                  </button>
                </div>
              </div>
              <CardLabel item={{ ...item, category }} className={`mt-1.5 ${isBooks ? 'min-h-[41px]' : ''}`} metaClassName="capitalize" />
            </div>
            );
          })
        )}
      </div>
      </div>
      </div>
    </section>
  );
}