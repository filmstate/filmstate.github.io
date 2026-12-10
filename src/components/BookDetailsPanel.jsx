import React from 'react';
import FloatingClose from '@/components/FloatingClose';
import ActionButtons from '@/components/ActionButtons';
import BookCoverPlate from '@/components/BookCoverPlate';
import BookSynopsis from '@/components/BookSynopsis';
import { vibeMatch } from '@/lib/vibeMatch';
import { titleCase } from '@/lib/titleCase';
import useMobileMode from '@/hooks/useMobileMode';
import MobileBookPanel from '@/components/MobileBookPanel';

const PANEL_W = 1040;
// Tall enough for a narrow 2:3 portrait cover to stand in the left half
const PANEL_H = 640;
// Both halves are equal, so the split runs exactly down the panel's centre
const COVER_W = PANEL_W / 2;

/**
 * Reading panel for books: the cover stands as a physical volume on the left,
 * every word about the book sits in the column on the right. No transport
 * controls — a book has nothing to play.
 */
export default function BookDetailsPanel({ item, info, onClose, mark, onAct, weights }) {
  const rows = [
    ['Publisher', info?.publisher],
    ['Year', info?.year || (item.year ? String(item.year) : '')],
    ['Pages', info?.page_count],
    ['Genre', info?.genre || item.genre],
  ].filter(([, v]) => v);

  const matched = vibeMatch(item, weights);
  const mobile = useMobileMode();
  if (mobile) return <MobileBookPanel item={item} info={info} rows={rows} onClose={onClose} mark={mark} onAct={onAct} />;

  return (
    <div
      data-panel-content
      className="relative flex shrink-0 border border-white/10 bg-black/20 backdrop-blur-[31px] shadow-2xl"
      style={{ width: PANEL_W, height: PANEL_H }}
    >
      {/* Floats outside the panel: above its top edge, flush with its right edge */}
      <div data-panel-content className="absolute z-10" style={{ top: -44, right: 0 }}>
        <FloatingClose onClose={onClose} />
      </div>

      <BookCoverPlate item={item} width={COVER_W} height={PANEL_H} />

      <div className="relative flex-1 min-w-0 border-l border-white/10 px-9 py-8 flex flex-col">
        <h3 className="font-display text-[36px] font-normal leading-[1.15] tracking-[-0.0176em] text-zinc-100">
          {titleCase(item.title)}
        </h3>
        {item.artist && (
          <p className="text-caption-italic normal-case text-zinc-400 mt-[22px]">by {titleCase(item.artist)}</p>
        )}

        <div className="mt-[41px]">
          <BookSynopsis text={info?.synopsis} />
        </div>

        {/* Same breath as author → synopsis */}
        <div className="mt-[41px] space-y-0.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-4">
              <span className="w-20 shrink-0 text-caption-plain text-zinc-600">{k}</span>
              <span className="min-w-0 text-caption-italic normal-case text-zinc-400">{v}</span>
            </div>
          ))}
        </div>

        {/* Footer band: vibe tags left, actions right on one baseline, hairline above */}
        <div className="mt-auto h-px bg-white/10" />
        <div className="pt-[22px] flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-caption-plain text-zinc-400 pr-3">
            {matched.length > 0 && (
              <>matches your: <span className="text-caption-italic">{matched.join(', ')}</span></>
            )}
          </p>
          {onAct && <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} cinema />}
        </div>
      </div>
    </div>
  );
}