import React from 'react';
import { Maximize, Minimize, Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react';
import PlayerScrubber from '@/components/movies/PlayerScrubber';

export const clock = (value) => {
  const total = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

const BUTTON =
  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors duration-200 hover:text-white';

/**
 * The house transport bar: every control the embed would have offered, drawn
 * in the site's own hand so the player never looks like a YouTube frame.
 */
export default function PlayerControls({ player, full, onToggleFullscreen }) {
  const { playing, currentTime, duration, loaded, volume, muted, rate, toggle, seek, seekBy, changeVolume, toggleMute, cycleRate } = player;
  const progress = duration ? Math.min(currentTime / duration, 1) : 0;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 45 ? Volume1 : Volume2;

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-2 pb-1.5 pt-8 min-[768px]:px-3.5 min-[768px]:pb-2.5 min-[768px]:pt-10"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-center gap-1.5 min-[768px]:gap-2.5">
        <button type="button" onClick={toggle} aria-label={playing ? 'Pause trailer' : 'Play trailer'} className={BUTTON}>
          {playing ? (
            <Pause size={14} fill="currentColor" />
          ) : (
            <Play size={14} fill="currentColor" className="translate-x-[1px]" />
          )}
        </button>

        <button type="button" onClick={() => seekBy(-10)} aria-label="Back 10 seconds" className={`${BUTTON} max-[767px]:hidden`}>
          <SkipBack size={14} />
        </button>
        <button type="button" onClick={() => seekBy(10)} aria-label="Forward 10 seconds" className={`${BUTTON} max-[767px]:hidden`}>
          <SkipForward size={14} />
        </button>

        <PlayerScrubber progress={progress} loaded={loaded} onSeek={seek} />

        <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-white/70 min-[768px]:text-[11px]">
          {clock(currentTime)}
          <span className="text-white/35"> / {clock(duration)}</span>
        </span>

        <div className="flex shrink-0 items-center gap-1 max-[767px]:hidden">
          <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className={BUTTON}>
            <VolumeIcon size={14} />
          </button>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={muted ? 0 : volume}
            onChange={(event) => changeVolume(event.target.value)}
            aria-label="Volume"
            className="h-1 w-14 cursor-pointer accent-white"
          />
        </div>

        <button
          type="button"
          onClick={cycleRate}
          aria-label={`Playback speed ${rate}x`}
          className="shrink-0 rounded-full px-1 font-mono text-[10.5px] tabular-nums text-white/70 transition-colors duration-200 hover:text-white"
        >
          {rate}&times;
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={full ? 'Leave full screen' : 'Full screen'}
          className={BUTTON}
        >
          {full ? <Minimize size={14} /> : <Maximize size={14} />}
        </button>
      </div>
    </div>
  );
}