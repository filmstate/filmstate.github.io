import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const KEY = 'filmstate-theme';

const ThemeContext = createContext({ theme: 'dark', toggle: () => {} });

/**
 * Two rooms of the same house: the dark projection room and the bright gallery.
 * The choice is remembered and applied as a class on <html>.
 *
 * The switch hands the page to the browser's own view transition, so the new
 * room opens as one circle of light spreading from the switch itself instead of
 * every element fading at its own speed. Where that API is missing, the same
 * change is carried by plain colour transitions.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(KEY) === 'bright' ? 'bright' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const apply = useCallback((next) => {
    document.documentElement.classList.toggle('bright', next === 'bright');
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice just won't survive a reload */
    }
    setTheme(next);
  }, []);

  const toggle = useCallback(() => {
    const next = theme === 'bright' ? 'dark' : 'bright';
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      apply(next);
      return;
    }

    // The light opens from the switch itself: the origin is the control's centre
    const button = document.querySelector('[data-theme-toggle]');
    const box = button ? button.getBoundingClientRect() : null;
    root.style.setProperty('--tx', `${box ? box.left + box.width / 2 : window.innerWidth / 2}px`);
    root.style.setProperty('--ty', `${box ? box.top + box.height / 2 : 0}px`);

    if (typeof document.startViewTransition === 'function') {
      // Every CSS transition is frozen while the frame is captured, so the
      // incoming room is recorded in its final colours, not mid-change
      root.classList.add('theme-vt');
      const clear = () => root.classList.remove('theme-vt');
      const transition = document.startViewTransition(() => apply(next));
      transition.finished.then(clear, clear);
      return;
    }

    root.classList.add('theme-transition');
    apply(next);
    window.setTimeout(() => root.classList.remove('theme-transition'), 720);
  }, [theme, apply]);

  useEffect(() => {
    document.documentElement.classList.toggle('bright', theme === 'bright');
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggle, bright: theme === 'bright' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;