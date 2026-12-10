import React, { useEffect, useRef, useState } from 'react';

// Words reveal one after another as the zone rises into the viewport
export default function EdgeText({ children, className = 'mt-[70px]' }) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const vh = window.innerHeight;
      // fully hidden at the viewport bottom, fully visible ~280px above it
      // At the very bottom of the page the line counts as fully read, even
      // when the footer below it is too short to lift it 280px
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setProgress(atBottom && top < vh ? 1 : Math.min(1, Math.max(0, (vh - top) / 280)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Once the whole line has been read, let the footer wordmark start
  const read = progress >= 1;
  useEffect(() => {
    if (!read) return;
    const t = setTimeout(() => { window.__edgeTextRead = true; window.dispatchEvent(new Event('edge-text-read')); }, 600);
    return () => clearTimeout(t);
  }, [read]);

  const words = String(children).split(' ');

  return (
    <div ref={ref} data-edge-text className={className}>
      <p className="text-left text-caption-italic normal-case text-zinc-500">
        {words.map((word, i) => {
          // Each word gets its own slice of the scroll progress
          const start = i / (words.length + 2);
          const p = Math.min(1, Math.max(0, (progress - start) / 0.35));
          return (
            <span
              key={i}
              className="inline-block"
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * 6}px)`,
                filter: `blur(${(1 - p) * 5}px)`,
                transition: 'opacity 0.5s ease-out, transform 0.5s ease-out, filter 0.5s ease-out',
              }}
            >
              {word}
              {i < words.length - 1 ? '\u00A0' : ''}
            </span>
          );
        })}
      </p>
    </div>
  );
}