import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const RADIUS = 19;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A quiet brass ring in the bottom corner: it only appears once the page has
 * grown long, its edge fills as you read, and one click glides back to the top.
 */
export default function ScrollTopButton() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const span = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(span > 0 ? Math.min(1, Math.max(0, window.scrollY / span)) : 0);
      setVisible(window.scrollY > 620);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className={`scroll-top group fixed bottom-6 right-6 z-[58] flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-zinc-300 backdrop-blur-xl transition-all duration-500 ease-out hover:border-white/60 hover:text-white max-[767px]:bottom-5 max-[767px]:right-4 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <svg viewBox="0 0 44 44" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
        <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="url(#topRing)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-150 ease-out"
        />
        <defs>
          <linearGradient id="topRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="45%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp
        strokeWidth={1.5}
        className="relative h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-[2px]"
      />
    </button>
  );
}