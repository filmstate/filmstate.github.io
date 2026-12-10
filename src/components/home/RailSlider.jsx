import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import useElasticScroll from '@/hooks/useElasticScroll';
import { RAINBOW } from '@/components/SectionDivider';
import { HOUSE_LERP, HOUSE_DECAY } from '@/lib/motion';

/**
 * The rail's motion engine. A transform track answers to the wheel, to a drag
 * with momentum, and to the arrows — all on the house easing, so a rail glides
 * exactly like the barrel hero. The loop sleeps the moment the rail is at rest,
 * so an idle page costs no frames at all.
 */
export default function RailSlider({ children, className = '' }) {
  const root = useElasticScroll(0.2);
  const viewport = useRef(null);
  const track = useRef(null);
  const thumb = useRef(null);
  const wakeRef = useRef(() => {});
  const st = useRef({
    x: 0, target: 0, vel: 0, max: 0,
    drag: false, axis: null, sx: 0, sy: 0, base: 0, lx: 0, lt: 0,
    moved: false, suppress: 0,
  });
  const edgeRef = useRef({ start: true, end: false });
  const [overflowing, setOverflowing] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });

  // How far the track can travel, kept in step with the viewport and its content
  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (!vp || !tr) return undefined;

    const measure = () => {
      const s = st.current;
      s.max = Math.max(0, tr.scrollWidth - vp.clientWidth);
      s.target = Math.max(0, Math.min(s.target, s.max));
      s.x = Math.max(0, Math.min(s.x, s.max));
      setOverflowing(s.max > 4);
      wakeRef.current();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    ro.observe(tr);
    return () => ro.disconnect();
  }, []);

  // One loop for the glide, the inertia, the thumb and the arrow states. It
  // runs only while something is actually moving.
  useEffect(() => {
    let id = 0;

    const tick = () => {
      const s = st.current;
      id = 0;

      if (!s.drag) {
        if (Math.abs(s.vel) > 0.1) {
          s.target = Math.max(0, Math.min(s.target + s.vel, s.max));
          s.vel *= HOUSE_DECAY;
        } else {
          s.vel = 0;
        }
        s.target = Math.max(0, Math.min(s.target, s.max));
      }

      const d = s.target - s.x;
      s.x = Math.abs(d) < 0.12 ? s.target : s.x + d * HOUSE_LERP;
      if (track.current) track.current.style.transform = `translate3d(${-s.x}px, 0, 0)`;

      const vp = viewport.current;
      if (thumb.current && vp && s.max > 0) {
        const visible = Math.min(1, vp.clientWidth / (vp.clientWidth + s.max));
        thumb.current.style.width = `${visible * 100}%`;
        thumb.current.style.left = `${(s.x / s.max) * (1 - visible) * 100}%`;
      }

      const start = s.x <= 1;
      const end = s.x >= s.max - 1;
      if (edgeRef.current.start !== start || edgeRef.current.end !== end) {
        edgeRef.current = { start, end };
        setEdge({ start, end });
      }

      if (!s.drag && s.x === s.target && s.vel === 0) return;
      id = requestAnimationFrame(tick);
    };

    wakeRef.current = () => {
      if (!id) id = requestAnimationFrame(tick);
    };
    wakeRef.current();

    return () => {
      if (id) cancelAnimationFrame(id);
      wakeRef.current = () => {};
    };
  }, []);

  // Wheel: horizontal anywhere on the rail, but the page keeps scrolling once
  // the rail has reached the end it is being pushed toward
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return undefined;

    const onWheel = (e) => {
      const s = st.current;
      if (!s.max) return;
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = e.deltaMode === 1 ? raw * 18 : e.deltaMode === 2 ? raw * vp.clientWidth : raw;
      const next = Math.max(0, Math.min(s.target + delta, s.max));
      if (next === s.target) return;
      e.preventDefault();
      s.vel = 0;
      s.target = next;
      wakeRef.current();
    };

    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, []);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = st.current;
    s.drag = true;
    s.axis = null;
    s.moved = false;
    s.sx = e.clientX;
    s.sy = e.clientY;
    s.base = s.target;
    s.lx = e.clientX;
    s.lt = performance.now();
    s.vel = 0;
  };

  const onPointerMove = (e) => {
    const s = st.current;
    if (!s.drag) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;

    if (!s.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'x' && viewport.current) {
        try { viewport.current.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
      }
    }
    if (s.axis !== 'x') return;

    s.moved = true;
    const next = Math.max(0, Math.min(s.base - dx, s.max));
    s.target = next;
    s.x = next;

    const now = performance.now();
    const dt = Math.max(8, now - s.lt);
    s.vel = -((e.clientX - s.lx) / dt) * 16;
    s.lx = e.clientX;
    s.lt = now;
    wakeRef.current();
  };

  const endDrag = () => {
    const s = st.current;
    if (!s.drag) return;
    s.drag = false;
    s.axis = null;
    // A throw keeps its momentum; a drag should not also open the card
    if (s.moved) s.suppress = performance.now() + 400;
    wakeRef.current();
  };

  const onClickCapture = (e) => {
    if (performance.now() < st.current.suppress) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const page = (dir) => {
    const s = st.current;
    const vp = viewport.current;
    if (!vp) return;
    s.vel = 0;
    s.target = Math.max(0, Math.min(s.target + dir * vp.clientWidth * 0.78, s.max));
    wakeRef.current();
  };

  // isolate: the rail's arrows and washes stay inside the rail, so nothing in a
  // rail can ever paint over the fixed header or a section head
  return (
    <div ref={root} className={`relative isolate ${className}`}>
      <div
        ref={viewport}
        className="relative -mt-7 -mb-10 cursor-grab select-none overflow-hidden pb-10 pt-7 active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        <div ref={track} data-elastic-row className="flex gap-6 will-change-transform">
          {children}
        </div>

        {/* The page background dissolves the edge that still has films behind it.
            The wash covers the card row only, so it can never reach the section
            head or the "See all" link above it. */}
        <div
          className={`pointer-events-none absolute left-0 top-7 bottom-10 z-20 w-14 transition-opacity duration-300 ${
            edge.start ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ background: 'linear-gradient(to right, rgba(var(--fade-ink),0.96) 0%, rgba(var(--fade-ink),0.6) 42%, rgba(var(--fade-ink),0) 100%)' }}
        />
        <div
          className={`pointer-events-none absolute right-0 top-7 bottom-10 z-20 w-14 transition-opacity duration-300 ${
            edge.end ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ background: 'linear-gradient(to left, rgba(var(--fade-ink),0.96) 0%, rgba(var(--fade-ink),0.6) 42%, rgba(var(--fade-ink),0) 100%)' }}
        />
      </div>

      {overflowing ? (
        <>
          <RailArrow side="left" disabled={edge.start} onClick={() => page(-1)} />
          <RailArrow side="right" disabled={edge.end} onClick={() => page(1)} />
          <div className="relative mt-4 h-[2px] w-full bg-white/10">
            <div ref={thumb} className="absolute inset-y-0" style={{ background: RAINBOW, left: 0, width: '30%' }} />
          </div>
        </>
      ) : null}
    </div>
  );
}

function RailArrow({ side, disabled, onClick }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={side === 'left' ? 'Previous films' : 'More films'}
      disabled={disabled}
      onClick={onClick}
      className={`absolute top-[42%] z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-300 backdrop-blur-md transition-all duration-300 hover:border-white/60 hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-0 min-[1025px]:flex ${
        side === 'left' ? '-left-4' : '-right-4'
      }`}
    >
      <Icon size={17} strokeWidth={1.6} />
    </button>
  );
}