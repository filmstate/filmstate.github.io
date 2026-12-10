import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
// Same full stop as the header logo; scales with the word at every size
const WORD = 'filmstate.';
// Lowercase glyph ink of the display face is ~0.64em tall; the word is sized
// so that ink height equals the given box height, and the ink sits on the
// box's bottom edge.
const X_HEIGHT = 0.64;
const BASELINE_SHIFT = '0.135em';
const STEP_MS = 180;

/**
 * Footer wordmark: when the footer is fully in view each letter slides out
 * from behind the previous one, already carrying the holographic light that
 * flows across the whole word from top-left to bottom-right.
 */
export default function FooterWordmark({ height: baseHeight = 75 }) {
  const height = baseHeight * 0.85;
  const textRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0, xs: [] });
  const [bearing, setBearing] = useState(0);
  const [shown, setShown] = useState(false);
  const fontSize = height / X_HEIGHT;
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    setBox({ w: el.offsetWidth, h: el.offsetHeight, xs: [...el.children].map((c) => c.offsetLeft) });
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `400 ${fontSize}px ${window.getComputedStyle(el).fontFamily}`;
    // The first glyph's side bearing is pulled back so the ink starts on the margin
    setBearing(-(ctx.measureText(WORD[0]).actualBoundingBoxLeft || 0));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    // Wait for the end-of-feed line to be read (when the page has one) and the footer to be in view
    // Discovery always ends with the edge line, even if it mounts after the footer
    let read = pathname !== '/' || !!window.__edgeTextRead;
    setShown(false);
    let visible = false;
    const tryShow = () => { if (read && visible) setShown(true); };
    // The edge line only finishes once the reader is already at the foot of the
    // page, so that signal alone releases the word (a tall phone footer can
    // never reach 90% of the viewport and would stay blank otherwise)
    const onRead = () => { read = true; setShown(true); };
    window.addEventListener('edge-text-read', onRead);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      visible = true;
      tryShow();
    }, { threshold: 0.2 });
    // Watch the whole footer (including its bottom padding), not just the word
    io.observe(el.closest('[data-footer-root]') || el.parentElement);
    return () => { io.disconnect(); window.removeEventListener('edge-text-read', onRead); };
  }, [fontSize, pathname]);

  return (
    <Link to="/" className="relative block shrink-0 select-none" style={{ height, width: box.w, marginLeft: -bearing }} aria-label={WORD}>
      <span
        ref={textRef}
        className="absolute left-0 bottom-0 font-display font-normal whitespace-nowrap"
        style={{ fontSize, lineHeight: 1, letterSpacing: '-0.03em', transform: `translateY(${BASELINE_SHIFT})`, '--w': `${box.w}px`, '--h': `${box.h}px` }}
      >
        {WORD.split('').map((ch, i) => (
          <span
            key={i}
            className={`relative inline-block ${shown ? 'aura-letter-in' : 'opacity-0'}`}
            style={{ zIndex: WORD.length - i, animationDelay: `${i * STEP_MS}ms` }}
          >
            <span className="text-white">{ch}</span>
          </span>
        ))}
      </span>
    </Link>
  );
}