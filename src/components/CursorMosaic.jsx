import React, { useEffect, useRef } from 'react';

/**
 * Water cursor. A sharp dot sits exactly on the pointer (no lag), a hairline
 * ring glides behind it on a spring and stretches along its own heading like a
 * droplet deforming on water, a soft glow drifts deeper still, and every bit of
 * travel leaves a ripple behind.
 *
 * Everything animates on transform and opacity only, so the compositor does the
 * work and a busy page never makes the pointer stutter.
 */
const RING = 30;
const DOT = 5;
const GLOW = 96;
const RIPPLE = 18;
const RIPPLE_POOL = 7;
const RIPPLE_STEP = 26;
const EASE = 0.5;
const GLOW_EASE = 0.26;

export default function CursorMosaic() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const glowRef = useRef(null);
  const rippleRefs = useRef([]);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    const glow = glowRef.current;
    const ripples = rippleRefs.current.filter(Boolean);
    if (!ring || !dot) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200 };
    const depth = { x: -200, y: -200 };
    let raf = 0;
    let last = 0;
    let live = false;
    let travel = 0;
    let seed = 0;
    let heading = 0;

    const place = (el, x, y, size) => {
      el.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
    };

    const ripple = (x, y) => {
      if (!ripples.length) return;
      const el = ripples[seed++ % ripples.length];
      el.getAnimations().forEach((a) => a.cancel());
      const at = `translate3d(${x - RIPPLE / 2}px, ${y - RIPPLE / 2}px, 0)`;
      el.animate(
        [
          { transform: `${at} scale(0.4)`, opacity: 0.5 },
          { transform: `${at} scale(1.7)`, opacity: 0.22, offset: 0.45 },
          { transform: `${at} scale(3.6)`, opacity: 0 },
        ],
        { duration: 1300, easing: 'cubic-bezier(0.18, 0.72, 0.24, 1)', fill: 'forwards' }
      );
    };

    const tick = (now) => {
      const dt = last ? Math.min(now - last, 64) : 16.667;
      last = now;
      // Frame-rate independent easing: identical glide at 60, 90 or 144 Hz
      const k = reduced ? 1 : 1 - Math.pow(1 - EASE, dt / 16.667);
      const gk = reduced ? 1 : 1 - Math.pow(1 - GLOW_EASE, dt / 16.667);

      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      pos.x += dx * k;
      pos.y += dy * k;

      const gx = target.x - depth.x;
      const gy = target.y - depth.y;
      depth.x += gx * gk;
      depth.y += gy * gk;

      const speed = Math.hypot(dx, dy);
      if (speed > 0.6) heading = Math.atan2(dy, dx);
      const stretch = Math.min(speed * 0.011, 0.46);

      ring.style.transform =
        `translate3d(${pos.x - RING / 2}px, ${pos.y - RING / 2}px, 0) ` +
        `rotate(${heading}rad) scale(${1 + stretch}, ${1 - stretch * 0.7})`;
      if (glow) place(glow, depth.x, depth.y, GLOW);
      place(dot, target.x, target.y, DOT);

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2 || Math.abs(gx) > 0.2 || Math.abs(gy) > 0.2) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        last = 0;
      }
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const x = e.clientX;
      const y = e.clientY;

      if (!live) {
        live = true;
        target.x = pos.x = depth.x = x;
        target.y = pos.y = depth.y = y;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
        if (glow) glow.style.opacity = '1';
        place(ring, x, y, RING);
        if (glow) place(glow, x, y, GLOW);
        place(dot, x, y, DOT);
        return;
      }

      travel += Math.hypot(x - target.x, y - target.y);
      target.x = x;
      target.y = y;
      if (travel >= RIPPLE_STEP) {
        travel = 0;
        ripple(x, y);
      }
      place(dot, x, y, DOT);
      start();
    };

    const hide = () => {
      live = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      if (glow) glow.style.opacity = '0';
    };

    const onOut = (e) => {
      if (!e.relatedTarget) hide();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerout', onOut);
    window.addEventListener('blur', hide);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerout', onOut);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return (
    <>
      <span
        ref={glowRef}
        aria-hidden
        className="cursor-glow fixed top-0 left-0 z-[9996] pointer-events-none rounded-full"
        style={{ width: GLOW, height: GLOW, opacity: 0 }}
      />
      <span
        ref={ringRef}
        aria-hidden
        className="cursor-ring fixed top-0 left-0 z-[9997] pointer-events-none rounded-full"
        style={{ width: RING, height: RING, opacity: 0 }}
      />
      {Array.from({ length: RIPPLE_POOL }).map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            rippleRefs.current[i] = el;
          }}
          aria-hidden
          className="cursor-ripple fixed top-0 left-0 z-[9995] pointer-events-none rounded-full"
          style={{ width: RIPPLE, height: RIPPLE }}
        />
      ))}
      <span
        ref={dotRef}
        aria-hidden
        className="cursor-dot fixed top-0 left-0 z-[9998] pointer-events-none rounded-full"
        style={{ width: DOT, height: DOT, opacity: 0 }}
      />
    </>
  );
}