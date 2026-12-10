import React from 'react';
import FloatingClose from '@/components/FloatingClose';
import ActionButtons from '@/components/ActionButtons';
import { usePreviewPlayer, useNowPlaying } from '@/lib/PreviewPlayer';
import { titleCase } from '@/lib/titleCase';
import PlayerTransportButton from '@/components/PlayerTransportButton';
import SoundVisualizer from '@/components/SoundVisualizer';
import { PANEL_WIDTH as BASE_WIDTH } from '@/lib/panelWidth';
import useMobileMode from '@/hooks/useMobileMode';

/** Two-square panel: cover left, details column right. Music, books, games, podcasts. */
export default function SquareDetailsPanel({ item, info, onClose, mark, onAct }) {
  const { playing, loading: audioLoading, toggle } = usePreviewPlayer(item.id);
  // Phones stack a square cover over a shorter details field (~75% of its height)
  const mobile = useMobileMode();
  const side = mobile ? window.innerWidth - 48 : BASE_WIDTH / 2;
  const detailsHeight = mobile ? 217 : side;
  const { id: nowId, progress } = useNowPlaying();
  // Inner offsets were tuned for a ~368px square; scale them to the field height
  const s = mobile ? detailsHeight / 368 : 1;

  const rows = [
    ['Album', item.album || info?.album],
    ['Genre', item.genre],
    ['Year', item.year || info?.year],
  ].filter(([, v]) => v);

  return (
    <>
      <div data-panel-content className="relative aspect-square shrink-0 shadow-2xl" style={{ width: side }}>
        <img src={item.cover_art_url} alt="" className="w-full h-full object-cover" />
        {mobile && (
          <div data-panel-content className="absolute z-10" style={{ top: 12, right: 12 }}>
            <FloatingClose onClose={onClose} className="!w-6 !h-6 !bg-black/25 !backdrop-blur-md" />
          </div>
        )}
      </div>

      <div data-panel-content className="relative shrink-0 border border-white/10 border-l-0 max-[767px]:border-l max-[767px]:border-t-0 bg-black/20 backdrop-blur-xl" style={{ width: side, height: detailsHeight }}>
        {!mobile && (
          <div data-panel-content className="absolute z-10" style={{ top: -44, right: 0 }}>
            <FloatingClose onClose={onClose} />
          </div>
        )}

        {/* Info zone: title, artist, metadata */}
        <div className="absolute right-6 left-6 text-left pointer-events-none" style={{ top: mobile ? 24 : 24 * s }}>
          <h3 className="text-heading font-display text-zinc-200">{titleCase(item.title)}</h3>
          {item.artist && <p className={`text-caption-italic normal-case text-zinc-400 ${mobile ? 'mt-[3px]' : 'mt-2'}`}>{titleCase(item.artist)}</p>}

          {mobile ? (
            <div className="flex justify-between gap-3" style={{ marginTop: 15 }}>
              {rows.map(([k, v]) => (
                <div key={k} className={`min-w-0 flex flex-col ${k === 'Genre' ? 'items-center text-center' : ''}`}>
                  <span className="text-caption-plain text-zinc-600">{k}</span>
                  <span className="truncate text-caption-italic normal-case text-zinc-400">{v}</span>
                </div>
              ))}
            </div>
          ) : (
          <div className="space-y-0.5" style={{ marginTop: 32 }}>
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <span className="w-14 shrink-0 text-caption-plain text-zinc-500">{k}</span>
                <span className="text-caption-italic text-zinc-400">{v}</span>
              </div>
            ))}
          </div>
          )}

          {!info && !mobile && <p className="mt-5 text-caption-italic text-zinc-600">Loading details…</p>}
        </div>

        {mobile && (
          <>
            <div className="absolute left-6 right-6 border-t border-white/10" style={{ bottom: 70 }} />
            <div className="absolute left-6 right-6 flex items-center justify-between" style={{ bottom: 16 }}>
              <PlayerTransportButton playing={playing} loading={audioLoading} onToggle={() => toggle(item.id, item.preview_url, item)} />
              {onAct && <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} large />}
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
              <div className="h-full" style={{ width: `${(nowId === item.id ? Math.min(Math.max(progress, 0), 1) : 0) * 100}%`, transition: 'width 0.2s linear', background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)', backgroundSize: `${side}px 100%`, animation: 'dividerHue 3s linear infinite' }} />
            </div>
          </>
        )}

        {!mobile && (<>
        {/* Footer band: copyright left, actions right on one baseline, hairline beneath */}
        <div className="absolute left-6 right-6 border-b border-white/10 pb-3 flex items-end justify-between gap-3" style={{ bottom: 96 * s }}>
          <p className="min-w-0 truncate text-caption-italic text-zinc-400 pr-3">{info?.copyright || ''}</p>
          {onAct && <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} panel />}
        </div>

        {/* Bottom baseline: action on the text's left edge, sound meter mirrored right */}
        <div className="absolute left-[30px] right-[30px] flex items-end justify-between" style={{ bottom: 30 * s }}>
          <PlayerTransportButton
            playing={playing}
            loading={audioLoading}
            onToggle={() => toggle(item.id, item.preview_url, item)}
          />
          <SoundVisualizer playing={playing} />
        </div>
        </>)}
      </div>
    </>
  );
}