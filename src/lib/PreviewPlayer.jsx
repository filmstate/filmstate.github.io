import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const CLIP_SECONDS = 15;
export const SYNTH_SECONDS = 20;
export const PLAYER_CLOSED = 'player-closed';

const PreviewPlayerContext = createContext({ id: null, track: null, playUrl: null, playing: false, loading: false, progress: 0, toggle: () => {} });

export function PreviewPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const synthRef = useRef(null);
  const [state, setState] = useState({ id: null, track: null, playUrl: null, playing: false, loading: false, progress: 0 });

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;

    const onTime = () => {
      if (audio.currentTime >= CLIP_SECONDS) {
        audio.pause();
        audio.currentTime = 0;
        setState((s) => ({ ...s, playing: false, progress: 0 }));
      } else {
        setState((s) => ({ ...s, progress: audio.currentTime / CLIP_SECONDS }));
      }
    };
    const onEnded = () => setState((s) => ({ ...s, playing: false, progress: 0 }));

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const stopSynth = () => {
    const synth = synthRef.current;
    if (!synth) return;
    clearInterval(synth.timer);
    try {
      synth.oscillators.forEach((o) => o.stop());
      synth.ctx.close();
    } catch (e) {
      // already stopped
    }
    synthRef.current = null;
  };

  // Soft ambient chord used when a track has no real preview file
  const startSynth = (id) => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 1.5);
    gain.gain.setValueAtTime(0.12, ctx.currentTime + SYNTH_SECONDS - 2);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + SYNTH_SECONDS);
    gain.connect(ctx.destination);

    const oscillators = [220, 277.18, 329.63].map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
      osc.stop(ctx.currentTime + SYNTH_SECONDS);
      return osc;
    });

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      if (elapsed >= SYNTH_SECONDS) {
        stopSynth();
        setState((s) => ({ ...s, playing: false, progress: 0 }));
      } else {
        setState((s) => ({ ...s, progress: elapsed / SYNTH_SECONDS }));
      }
    }, 100);

    synthRef.current = { ctx, oscillators, timer };
    setState((s) => ({ ...s, id, playing: true, loading: false, progress: 0 }));
  };

  // `track` = { title, artist, genre, cover_art_url } shown in the mini-player
  const toggle = (id, url, track) => {
    const audio = audioRef.current;
    if (!audio) return;

    const sameTrack = state.id === id;
    if (sameTrack && state.playing) {
      audio.pause();
      stopSynth();
      setState((s) => ({ ...s, playing: false, progress: 0 }));
      return;
    }

    audio.pause();
    stopSynth();
    // Remember the mode (synth = null, real = url) so the mini-player resumes the same way
    setState((s) => ({ ...s, track: track || s.track, playUrl: url || null }));

    if (!url) {
      startSynth(id);
      return;
    }

    if (!sameTrack) {
      audio.src = url;
      audio.currentTime = 0;
      setState((s) => ({ ...s, id, playing: false, loading: true, progress: 0 }));
    } else {
      setState((s) => ({ ...s, loading: true }));
    }

    audio
      .play()
      .then(() => setState((s) => ({ ...s, id, playing: true, loading: false })))
      .catch(() => setState((s) => ({ ...s, playing: false, loading: false })));
  };

  // Stop playback and dismiss the mini-player
  const close = () => {
    audioRef.current?.pause();
    stopSynth();
    setState({ id: null, track: null, playUrl: null, playing: false, loading: false, progress: 0 });
    window.dispatchEvent(new CustomEvent(PLAYER_CLOSED));
  };

  // Navigating away (page or category) dismisses the mini-player
  const { pathname, search } = useLocation();
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  return (
    <PreviewPlayerContext.Provider value={{ ...state, toggle, close }}>{children}</PreviewPlayerContext.Provider>
  );
}

export function usePreviewPlayer(id) {
  const ctx = useContext(PreviewPlayerContext);
  const isActive = ctx.id === id;
  return {
    playing: isActive && ctx.playing,
    loading: isActive && ctx.loading,
    progress: isActive ? ctx.progress : 0,
    toggle: ctx.toggle,
  };
}

// Full player state for the global mini-player
export function useNowPlaying() {
  return useContext(PreviewPlayerContext);
}