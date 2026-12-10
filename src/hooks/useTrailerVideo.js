import { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { notifyAiLimit } from '@/lib/aiLimitNotice';
import { readTrailerPosition, writeTrailerPosition, clearTrailerPosition } from '@/lib/trailerPosition';

const END_SLACK = 0.5;

/**
 * Real video playback state for a movie card: fetches (or generates once) the
 * trailer clip, drives a <video> element, and remembers where the viewer left
 * off in localStorage keyed by the movie id.
 */
export default function useTrailerVideo(item) {
  const videoRef = useRef(null);
  const [src, setSrc] = useState(item.trailer_url || null);
  const [generating, setGenerating] = useState(!item.trailer_url);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [resumeFrom, setResumeFrom] = useState(() => readTrailerPosition(item.id));

  useEffect(() => {
    if (item.trailer_url) return;
    let alive = true;
    base44.functions.invoke('generateMovieTrailer', { content_id: item.id }).then((res) => {
      if (!alive) return;
      setSrc(res.data.trailer_url);
      setGenerating(false);
    }).catch((e) => {
      notifyAiLimit(e);
      if (alive) setGenerating(false);
    });
    return () => {
      alive = false;
    };
  }, [item.id, item.trailer_url]);

  // Save the position when the card closes mid-trailer
  useEffect(() => () => {
    const v = videoRef.current;
    if (v && v.currentTime > END_SLACK && !v.ended) writeTrailerPosition(item.id, v.currentTime);
  }, [item.id]);

  const onLoadedMetadata = () => {
    const v = videoRef.current;
    setDuration(v.duration);
    if (resumeFrom > END_SLACK && resumeFrom < v.duration - END_SLACK) v.currentTime = resumeFrom;
    else setResumeFrom(0);
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    setCurrentTime(v.currentTime);
    if (v.currentTime > END_SLACK && !v.ended) writeTrailerPosition(item.id, v.currentTime);
  };

  const onEnded = () => {
    setPlaying(false);
    setEnded(true);
    clearTrailerPosition(item.id);
  };

  const play = () => {
    setResumeFrom(0);
    setEnded(false);
    setPlaying(true);
    videoRef.current?.play().catch(() => setPlaying(false));
  };

  const pause = () => {
    videoRef.current?.pause();
    setPlaying(false);
  };

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (ended) {
      v.currentTime = 0;
      play();
    } else if (playing) pause();
    else play();
  };

  const restart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    clearTrailerPosition(item.id);
    play();
  };

  const seek = (fraction) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const t = Math.min(Math.max(fraction, 0), 1) * v.duration;
    v.currentTime = t;
    setCurrentTime(t);
    setResumeFrom(0);
    if (ended) setEnded(false);
  };

  const progress = duration ? currentTime / duration : 0;

  return {
    videoRef,
    src,
    generating,
    playing,
    ended,
    currentTime,
    duration,
    progress,
    resumeFrom,
    toggle,
    restart,
    seek,
    videoEvents: { onLoadedMetadata, onTimeUpdate, onEnded, onPause: () => setPlaying(false), onPlay: () => setPlaying(true) },
  };
}