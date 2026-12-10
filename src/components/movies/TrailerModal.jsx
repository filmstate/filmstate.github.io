import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Play, RotateCcw, X } from 'lucide-react';
import useYouTubePlayer from '@/hooks/useYouTubePlayer';
import PlayerControls from '@/components/movies/PlayerControls';

/**
 * The house player. The embed is used only as a picture: its own chrome is
 * sealed off behind the frame's scrims and pointer shield, so the trailer
 * arrives with no YouTube title, buttons or channel — just the site's own
 * transport, drawn in the same hand as the rest of the page.
 */
export default function TrailerModal({ videoKey, title, onClose }) {
  const hostRef = useRef(null);
  const screenRef = useRef(null);
  const [full, setFull] = useState(false);
  // The embed's title plate lives for the first few seconds only; a scrim
  // covers it, then dissolves so the picture keeps the whole frame
  const [intro, setIntro] = useState(true);
  const player = useYouTubePlayer(videoKey, hostRef);
  const playerRef = useRef(player);
  playerRef.current = player;

  const toggleFullscreen = useCallback(() => {
    const node = screenRef.current;
    if (!node) return;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else node.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setIntro(false), 4500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const onFsChange = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        // In full screen the browser closes the screen itself
        if (!document.fullscreenElement) onClose();
        return;
      }
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const api = playerRef.current;
      if (event.code === 'Space' || event.key === 'k') {
        event.preventDefault();
        api.toggle();
      } else if (event.key === 'ArrowRight') {
        api.seekBy(10);
      } else if (event.key === 'ArrowLeft') {
        api.seekBy(-10);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        api.changeVolume(api.volume + 5);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        api.changeVolume(api.volume - 5);
      } else if (event.key === 'm') {
        api.toggleMute();
      } else if (event.key === 'f') {
        toggleFullscreen();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, toggleFullscreen]);

  if (!videoKey) return null;

  const { ready, playing, buffering, ended, toggle } = player;

  return (
    <div
      className="on-media fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/95 p-3 backdrop-blur-md min-[768px]:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} trailer`}
    >
      <div className="my-auto w-full max-w-[1040px]" onClick={(event) => event.stopPropagation()}>
        <div className="mb-2.5 flex items-center justify-between gap-4 px-0.5">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/40">Now playing</p>
            <p className="mt-1 truncate font-display text-[15px] leading-tight text-white max-[767px]:text-[13.5px]">
              {title}
              <span className="text-white/40"> — trailer</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trailer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors duration-200 hover:border-white/70 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div
          ref={screenRef}
          className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-[#000] ring-1 ring-white/15"
        >
          {/* The picture, sealed: no hover, no clicks, no chrome */}
          <div className="pointer-events-none absolute inset-0 scale-[1.03]">
            <div ref={hostRef} className="h-full w-full" />
          </div>

          {/* Top scrim hides the embed's title plate; bottom is the transport's */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-24 transition-opacity duration-[1400ms] ease-out ${
              intro ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.94), rgba(0,0,0,0.6) 42%, rgba(0,0,0,0))' }}
          />

          {/* One tap on the picture plays or pauses */}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pause trailer' : 'Play trailer'}
            className="absolute inset-0 z-10 flex items-center justify-center focus:outline-none"
          >
            {!ready || (buffering && !playing) ? (
              <Loader2 size={26} className="animate-spin text-white/80" />
            ) : !playing && !ended ? (
              <>
                <span className="absolute inset-0 bg-black/45" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/35 text-white backdrop-blur-sm">
                  <Play size={20} fill="currentColor" className="translate-x-[2px]" />
                </span>
              </>
            ) : null}
          </button>

          {/* The end card is ours: no suggested videos, no way out of the site */}
          {ended ? (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/95 px-6 text-center backdrop-blur-sm">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/40">Trailer ended</p>
              <p className="font-display text-[18px] leading-tight text-white max-[767px]:text-[16px]">{title}</p>
              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggle}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-caption-plain text-black transition-colors duration-200 hover:bg-white/85"
                >
                  <RotateCcw size={12} />
                  Play again
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-caption-plain text-white/85 transition-colors duration-200 hover:border-white/70 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <PlayerControls player={player} full={full} onToggleFullscreen={toggleFullscreen} />
          )}
        </div>
      </div>
    </div>
  );
}