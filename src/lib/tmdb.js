import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const posterUrl = (path, size = 'w500') => (path ? `${IMAGE_BASE}/${size}${path}` : null);
export const backdropUrl = (path, size = 'w1280') => (path ? `${IMAGE_BASE}/${size}${path}` : null);
export const profileUrl = (path, size = 'w185') => (path ? `${IMAGE_BASE}/${size}${path}` : null);
export const providerLogoUrl = (path) => (path ? `${IMAGE_BASE}/w92${path}` : null);

export async function fetchTmdb(payload) {
  const res = await base44.functions.invoke('tmdb', payload);
  return res.data;
}

export function useTmdb(payload, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetchTmdb(payload)
      .then((result) => {
        if (!alive) return;
        if (result?.error) throw new Error(result.error);
        setData(result);
      })
      .catch((err) => {
        if (alive) setError(err);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}

export function formatRuntime(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}