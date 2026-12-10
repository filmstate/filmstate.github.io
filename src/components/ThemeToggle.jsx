import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/ThemeContext';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

/**
 * The light switch of the house. One control, two suns: the icons trade places
 * on a rotating scale while a rainbow hairline breathes around the rim.
 */
export default function ThemeToggle({ className = '' }) {
  const { bright, toggle } = useTheme();

  return (
    <button
      type="button"
      data-theme-toggle
      onClick={toggle}
      aria-label={bright ? 'Switch to dark mode' : 'Switch to bright mode'}
      aria-pressed={bright}
      className={`group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 text-zinc-300 transition-colors duration-300 after:absolute after:-inset-2 after:content-[''] hover:border-white/60 hover:text-white ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[1.5px] rounded-full p-[1.5px] opacity-0 transition-opacity duration-500 group-hover:opacity-90"
        style={{
          backgroundImage: RAINBOW,
          animation: 'dividerHue 3s linear infinite',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
        }}
      />
      <Sun
        strokeWidth={1.5}
        className={`absolute h-[15px] w-[15px] transition-all duration-500 ease-out ${
          bright ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
        }`}
      />
      <Moon
        strokeWidth={1.5}
        className={`absolute h-[15px] w-[15px] transition-all duration-500 ease-out ${
          bright ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
      />
    </button>
  );
}