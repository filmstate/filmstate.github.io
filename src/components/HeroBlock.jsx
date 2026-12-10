import React, { useLayoutEffect, useRef, useState } from 'react';

// Pushes the hero (heading, carousel, divider) down so the divider's line sits
// `bottomGap` px above the bottom edge of the viewport on first view.
export default function HeroBlock({ children, bottomGap = 24, dividerMargin = 32, centered = false }) {
  const ref = useRef(null);
  const [top, setTop] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!ref.current) return;
      setTop(ref.current.getBoundingClientRect().top + window.scrollY);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div
      ref={ref}
      className={`flex flex-col ${centered ? 'justify-center' : 'justify-end'}`}
      style={{ minHeight: `calc(100svh - ${top + bottomGap - dividerMargin}px)` }}
    >
      {children}
    </div>
  );
}