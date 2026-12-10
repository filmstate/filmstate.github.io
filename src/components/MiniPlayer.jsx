import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useNowPlaying, CLIP_SECONDS, SYNTH_SECONDS } from '@/lib/PreviewPlayer';
import PlayerProgressLine from '@/components/PlayerProgressLine';
import PlayerTransportButton from '@/components/PlayerTransportButton';
import MiniPlayerLike from '@/components/MiniPlayerLike';
import MiniPlayerClose from '@/components/MiniPlayerClose';
import { titleCase } from '@/lib/titleCase';

import { PANEL_WIDTH } from '@/lib/panelWidth';
import useMobileMode, { usePanelWidth } from '@/hooks/useMobileMode';

const WIDTH = PANEL_WIDTH;
const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

export default function MiniPlayer() {
  const { id, track, playUrl, playing, loading, progress, toggle } = useNowPlaying();
  const width = usePanelWidth() || WIDTH;
  const mobile = useMobileMode();
  const { pathname } = useLocation();
  const { close } = useNowPlaying();
  const firstPath = useRef(pathname);
  // Phones have no close button: leaving the page dismisses the player
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    if (mobile) close();
  }, [pathname]);
  // Movie trailers are controlled from their own panel; no bottom player for them
  if (!track || track.category === 'Movies') return null;

  const p = Math.min(Math.max(progress, 0), 1);
  if (mobile) {
    return (
      <div data-testid="mini-player" className="fixed bottom-0 left-0 right-0 z-[60] h-[72px] border-t border-white/10 bg-zinc-900/95 backdrop-blur-xl">
        <div className="flex h-full items-center gap-3 px-3">
          {track.cover_art_url ? (
            <img src={track.cover_art_url} alt="" className="w-12 h-12 object-cover shrink-0" />
          ) : (
            <div className="w-12 h-12 bg-zinc-800 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium leading-[1.4] tracking-[-0.04em] text-white truncate">{titleCase(track.title)}</p>
            <p className="text-caption-italic normal-case text-zinc-500 truncate">{titleCase(track.artist || track.genre || '')}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <MiniPlayerLike id={id} track={track} />
            <PlayerTransportButton playing={playing} loading={loading} onToggle={() => toggle(id, playUrl, track)} />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
          <div className="h-full" style={{ width: `${p * 100}%`, transition: 'width 0.2s linear', background: RAINBOW, backgroundSize: '100vw 100%', animation: 'dividerHue 3s linear infinite' }} />
        </div>
      </div>
    );
  }

  return (
    <div data-testid="mini-player" className="fixed bottom-5 left-6 right-6 z-[60]">
      {/* Floats outside the player: 12px above its top edge, flush with its right edge */}
      <div className="absolute" style={{ top: -44, right: 0 }}>
        <MiniPlayerClose />
      </div>

      <div className="relative border border-white/10 bg-zinc-900/95 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="relative h-[80px]">
          <div className="flex items-center gap-4 px-3" style={{ paddingTop: 12 }}>
            {track.cover_art_url ? (
              <img src={track.cover_art_url} alt="" className="w-14 h-14 object-cover shrink-0" />
            ) : (
              <div className="w-14 h-14 bg-zinc-800 shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium leading-[1.4] tracking-[-0.04em] text-white truncate">{titleCase(track.title)}</p>
              <p className="text-caption-italic normal-case text-zinc-500 truncate">{titleCase(track.artist || track.genre || '')}</p>
            </div>
          </div>

          <div className="absolute left-1/2 top-3 -translate-x-1/2">
            <PlayerTransportButton playing={playing} loading={loading} onToggle={() => toggle(id, playUrl, track)} />
          </div>

          <div className="absolute z-10" style={{ top: 7, right: 12 }}>
            <MiniPlayerLike id={id} track={track} />
          </div>

          <div className="absolute left-0 right-0" style={{ bottom: 12 }}>
            <PlayerProgressLine width={width} progress={progress} duration={playUrl ? CLIP_SECONDS : SYNTH_SECONDS} />
          </div>
        </div>
      </div>
    </div>
  );
}