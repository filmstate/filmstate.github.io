import { useCallback, useEffect, useRef, useState } from 'react';

let apiPromise = null;

/** The player API is loaded once for the whole session, on first open. */
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === 'function') previous();
      resolve(window.YT);
    };
    if (!document.querySelector('script[data-youtube-api]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.setAttribute('data-youtube-api', '');
      document.head.appendChild(tag);
    }
  });
  return apiPromise;
}

const POLL_MS = 250;
const START_VOLUME = 80;

/**
 * A bare YouTube picture with no YouTube furniture: the frame is driven through
 * the player API so the site can paint its own transport — play, scrub, volume,
 * speed and fullscreen — while the embed's own chrome stays hidden behind the
 * panel's scrims.
 */
export default function useYouTubePlayer(videoKey, hostRef) {
  const playerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [ended, setEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [volume, setVolume] = useState(START_VOLUME);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    let alive = true;
    let player = null;
    setReady(false);

    loadYouTubeApi().then((YT) => {
      const host = hostRef.current;
      if (!alive || !host) return;
      // The API swaps whatever node it is given for its own iframe, so it is
      // handed a node of our own: React keeps the frame's outer box untouched
      host.innerHTML = '';
      const mount = document.createElement('div');
      mount.style.width = '100%';
      mount.style.height = '100%';
      host.appendChild(mount);
      player = new YT.Player(mount, {
        videoId: videoKey,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (!alive) return;
            playerRef.current = event.target;
            event.target.setVolume(START_VOLUME);
            event.target.playVideo();
            setDuration(event.target.getDuration() || 0);
            setReady(true);
          },
          onStateChange: (event) => {
            if (!alive) return;
            const S = window.YT.PlayerState;
            const api = event.target;
            if (event.data === S.PLAYING) {
              setPlaying(true);
              setBuffering(false);
              setEnded(false);
              setDuration(api.getDuration() || 0);
            } else if (event.data === S.PAUSED) {
              setPlaying(false);
            } else if (event.data === S.BUFFERING) {
              setBuffering(true);
            } else if (event.data === S.ENDED) {
              setPlaying(false);
              setEnded(true);
            } else if (event.data === S.CUED) {
              setDuration(api.getDuration() || 0);
            }
          },
        },
      });
    });

    return () => {
      alive = false;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* the frame is already gone */
      }
      if (hostRef.current) hostRef.current.innerHTML = '';
    };
  }, [videoKey, hostRef]);

  // The API pushes no clock: read it while the picture moves
  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      const api = playerRef.current;
      if (!api?.getCurrentTime) return;
      setCurrentTime(api.getCurrentTime() || 0);
      setLoaded(api.getVideoLoadedFraction?.() || 0);
      setDuration(api.getDuration() || 0);
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [playing]);

  const toggle = useCallback(() => {
    const api = playerRef.current;
    if (!api) return;
    const S = window.YT.PlayerState;
    if (api.getPlayerState() === S.ENDED) {
      api.seekTo(0, true);
      api.playVideo();
      setEnded(false);
      return;
    }
    if (api.getPlayerState() === S.PLAYING) api.pauseVideo();
    else api.playVideo();
  }, []);

  const seek = useCallback((fraction) => {
    const api = playerRef.current;
    const total = api?.getDuration?.() || 0;
    if (!api || !total) return;
    const at = Math.min(Math.max(fraction, 0), 1) * total;
    api.seekTo(at, true);
    setCurrentTime(at);
    setEnded(false);
  }, []);

  const seekBy = useCallback((seconds) => {
    const api = playerRef.current;
    const total = api?.getDuration?.() || 0;
    if (!api || !total) return;
    const at = Math.min(Math.max((api.getCurrentTime() || 0) + seconds, 0), total);
    api.seekTo(at, true);
    setCurrentTime(at);
    setEnded(false);
  }, []);

  const changeVolume = useCallback((next) => {
    const level = Math.min(Math.max(Math.round(next), 0), 100);
    setVolume(level);
    const api = playerRef.current;
    if (!api) return;
    api.setVolume(level);
    if (level === 0) {
      api.mute();
      setMuted(true);
    } else {
      api.unMute();
      setMuted(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const api = playerRef.current;
    if (!api) return;
    if (api.isMuted()) {
      api.unMute();
      setMuted(false);
      if (volume === 0) changeVolume(START_VOLUME);
    } else {
      api.mute();
      setMuted(true);
    }
  }, [volume, changeVolume]);

  const cycleRate = useCallback(() => {
    const rates = [1, 1.25, 1.5, 2, 0.5];
    const next = rates[(rates.indexOf(rate) + 1) % rates.length];
    playerRef.current?.setPlaybackRate(next);
    setRate(next);
  }, [rate]);

  return {
    ready,
    playing,
    buffering,
    ended,
    currentTime,
    duration,
    loaded,
    volume,
    muted,
    rate,
    toggle,
    seek,
    seekBy,
    changeVolume,
    toggleMute,
    cycleRate,
  };
}