import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { STATIC_MODE } from '@/lib/staticMode';

const WatchlistContext = createContext(null);

const KEY = 'filmstate_watchlist';

const readLocal = () => {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeLocal = (items) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* private mode: the list simply does not survive the visit */
  }
};

/**
 * A visitor's own reel. Reading the house needs no account, so this provider
 * stays quiet for guests: nothing is fetched, and the moment they save a film
 * they are taken to sign in and come straight back.
 *
 * On a static host there is no account to sign into, so the reel lives in the
 * browser instead — same shape, same controls, kept on this device.
 */
export function WatchlistProvider({ children }) {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const [items, setItems] = useState(() => (STATIC_MODE ? readLocal() : []));
  const [loading, setLoading] = useState(!STATIC_MODE);

  useEffect(() => {
    if (STATIC_MODE) return;
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    base44.entities.Watchlist.filter({}, '-created_date', 200)
      .then((list) => setItems(Array.isArray(list) ? list : []))
      .finally(() => setLoading(false));
  }, [isAuthenticated, isLoadingAuth]);

  const savedIds = useMemo(() => new Set(items.map((i) => i.tmdb_id)), [items]);

  const commit = (next) => {
    setItems(next);
    if (STATIC_MODE) writeLocal(next);
  };

  const toggle = async (movie) => {
    if (STATIC_MODE) {
      const existing = items.find((i) => i.tmdb_id === movie.id);
      if (existing) {
        commit(items.filter((i) => i.id !== existing.id));
        return false;
      }
      commit([
        {
          id: movie.id,
          tmdb_id: movie.id,
          title: movie.title,
          poster_path: movie.poster || '',
          backdrop_path: movie.backdrop || '',
          year: movie.year || '',
          rating: movie.rating || null,
          overview: movie.overview || '',
          created_date: new Date().toISOString(),
        },
        ...items,
      ]);
      return true;
    }

    if (!isAuthenticated) {
      base44.auth.redirectToLogin(window.location.href);
      return false;
    }
    const existing = items.find((i) => i.tmdb_id === movie.id);
    if (existing) {
      setItems((prev) => prev.filter((i) => i.id !== existing.id));
      await base44.entities.Watchlist.delete(existing.id);
      return false;
    }
    const created = await base44.entities.Watchlist.create({
      tmdb_id: movie.id,
      title: movie.title,
      poster_path: movie.poster || '',
      backdrop_path: movie.backdrop || '',
      year: movie.year || '',
      rating: movie.rating || null,
      overview: movie.overview || '',
    });
    setItems((prev) => [created, ...prev]);
    return true;
  };

  const remove = async (record) => {
    if (STATIC_MODE) {
      commit(items.filter((i) => i.id !== record.id));
      return;
    }
    if (!isAuthenticated) return;
    setItems((prev) => prev.filter((i) => i.id !== record.id));
    await base44.entities.Watchlist.delete(record.id);
  };

  return (
    <WatchlistContext.Provider value={{ items, loading, savedIds, toggle, remove }}>
      {children}
    </WatchlistContext.Provider>
  );
}

export default function useWatchlist() {
  return useContext(WatchlistContext);
}