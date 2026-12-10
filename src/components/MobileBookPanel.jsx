import React from 'react';
import FloatingClose from '@/components/FloatingClose';
import ActionButtons from '@/components/ActionButtons';
import { bookGridAspect } from '@/lib/bookGrid';
import { titleCase } from '@/lib/titleCase';

/** Phone book card: cover on top at its own proportions, plain details stacked below. */
export default function MobileBookPanel({ item, info, rows, onClose, mark, onAct }) {
  const side = window.innerWidth - 48;
  const ratio = bookGridAspect(item);

  return (
    <div data-panel-content className="relative shrink-0 shadow-2xl border border-white/10 bg-black/20 backdrop-blur-xl" style={{ width: side }}>
      {/* Close floats above the card, 12px over its top edge, as on the desktop music card */}
      <div data-panel-content className="absolute z-10" style={{ top: -44, right: 0 }}>
        <FloatingClose onClose={onClose} />
      </div>
      {/* Cover sits 24px from every edge; its own height sets the area's height */}
      {/* Gap under the cover matches the gap beside it (24px + the 12.5% left by the 75% cover) */}
      <div className="relative" style={{ padding: `24px 24px ${24 + (side - 48) * 0.125}px` }}>
        {/* Cover fixed at 75% of the inner width, centred; close floats on its corner */}
        <div className="relative mx-auto w-3/4 animate-[coverArrive_.65s_cubic-bezier(.2,.8,.2,1)_both]">
          <img src={item.cover_art_url} alt="" className="block w-full object-cover rounded-[4px] shadow-[0_15px_34px_rgba(5,12,43,.48),0_0_0_1px_rgba(255,255,255,.2)]" style={{ aspectRatio: ratio }} />
        </div>

      </div>

      <div className="px-5 pb-4">
        <h3 className="text-heading font-display text-zinc-200">{titleCase(item.title)}</h3>
        {item.artist && <p className="mt-[3px] text-caption-italic normal-case text-zinc-400">by {titleCase(item.artist)}</p>}

        <p className="mt-4 text-caption-italic normal-case leading-[1.6] text-zinc-300 line-clamp-3">
          {info?.synopsis || 'Loading details…'}
        </p>

        <div className="mt-4 space-y-0.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-4">
              <span className="w-20 shrink-0 text-caption-plain text-zinc-600">{k}</span>
              <span className="min-w-0 truncate text-caption-italic normal-case text-zinc-400">{v}</span>
            </div>
          ))}
        </div>

        {onAct && (
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-end">
            <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} large />
          </div>
        )}
      </div>
    </div>
  );
}