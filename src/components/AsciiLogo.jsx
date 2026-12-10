import React, { useRef } from 'react';
import asciiLogoHtml from '@/components/asciiLogoHtml';

/**
 * The logo lives in an iframe, whose own pointer events would swallow the page's
 * mousemove stream and freeze the custom cursor. So the iframe stays
 * pointer-events: none and this wrapper forwards normalised coordinates into it.
 * Size comes from `className`; the canvas fills whatever box it is given.
 */
export default function AsciiLogo({ transparent = false, className = 'w-[387px] h-[174px]', style }) {
  const frameRef = useRef(null);

  const post = (payload) => {
    frameRef.current?.contentWindow?.postMessage({ type: 'logo-pointer', ...payload }, '*');
  };

  const onMove = (e) => {
    const frame = frameRef.current;
    if (!frame) return;
    const r = frame.getBoundingClientRect();
    post({ inside: true, nx: (e.clientX - r.left) / r.width, ny: (e.clientY - r.top) / r.height });
  };

  return (
    <div
      className={`shrink-0 overflow-hidden ${transparent ? '' : 'bg-black'} ${className}`}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={() => post({ inside: false })}
    >
      <iframe
        ref={frameRef}
        srcDoc={asciiLogoHtml}
        title="FilmState ASCII Logo"
        scrolling="no"
        className="w-full h-full block border-0 bg-transparent pointer-events-none"
      />
    </div>
  );
}