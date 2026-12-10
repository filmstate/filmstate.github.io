import React from 'react';
import FloatingClose from '@/components/FloatingClose';
import MovieCopyBand from '@/components/MovieCopyBand';
import CinemaScreenClip from '@/components/CinemaScreenClip';
import SeamProgressArc from '@/components/SeamProgressArc';
import TrailerPlayRing from '@/components/TrailerPlayRing';
import TrailerVideo from '@/components/TrailerVideo';
import TrailerGeneratingOverlay from '@/components/TrailerGeneratingOverlay';
import TrailerResumeBadge from '@/components/TrailerResumeBadge';
import useTrailerVideo from '@/hooks/useTrailerVideo';
import useMobileMode from '@/hooks/useMobileMode';
import usePhoneLandscape from '@/hooks/usePhoneLandscape';
import MobileMovieCopyBand from '@/components/MobileMovieCopyBand';

/**
 * Cinematic panel for movies: a wide cinemascope frame playing a real trailer
 * clip, with nothing overlaid but the close control and the play ring, and all
 * copy in a dimmed band directly beneath it.
 */
export default function MovieDetailsPanel({ item, info, onClose, mark, onAct }) {
  const trailer = useTrailerVideo(item);
  const active = trailer.playing || trailer.ended || trailer.currentTime > 0;
  const mobile = useMobileMode();
  const sideways = usePhoneLandscape();
  // Sideways phones: the frame grows and sits dead centre, the copy band drops out of view
  const sideW = Math.min(window.innerWidth - 48, (window.innerHeight - 120) * 2.35);
  const style = sideways
    ? { width: sideW, marginTop: (window.innerHeight - sideW / 2.35) / 2 }
    : { maxWidth: 'calc((100vh - 260px) * 2.35)' };

  return (
    <div
      data-panel-content
      className="relative w-full shadow-2xl shrink-0"
      style={style}
    >
      <CinemaScreenClip />

      <div className="relative w-full" style={{ aspectRatio: '2.35 / 1' }}>
        {/* fills the sliver the concave bottom edge carves out, matching the copy band */}
        <div className="absolute left-0 right-0 bottom-0 h-[5%] bg-zinc-900/90 backdrop-blur-sm" aria-hidden="true" />

        <div className="absolute inset-0" style={{ clipPath: 'url(#cinemaScreen)' }}>
          <TrailerVideo item={item} src={trailer.src} videoRef={trailer.videoRef} videoEvents={trailer.videoEvents} active={active} />

          {trailer.generating && <TrailerGeneratingOverlay />}

          <TrailerPlayRing
            playing={trailer.playing}
            loading={trailer.generating}
            ended={trailer.ended}
            onToggle={trailer.toggle}
          />

          {trailer.resumeFrom > 0 && !trailer.playing && !trailer.generating && (
            <TrailerResumeBadge seconds={trailer.resumeFrom} onRestart={trailer.restart} />
          )}
        </div>

        <SeamProgressArc
          progress={trailer.progress}
          currentTime={trailer.currentTime}
          duration={trailer.duration}
          active={active}
          onSeek={trailer.src ? trailer.seek : undefined}
        />

        {/* Close floats outside the frame: 12px above its top edge, flush right */}
        <div className="absolute z-10" style={{ top: -44, right: 0 }}>
          <FloatingClose onClose={onClose} />
        </div>
      </div>

      {mobile
        ? <MobileMovieCopyBand item={item} info={info} mark={mark} onAct={onAct} />
        : <MovieCopyBand item={item} info={info} mark={mark} onAct={onAct} />}
    </div>
  );
}