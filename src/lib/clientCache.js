'use client';

import { useState, useEffect, useCallback } from 'react';

const CACHE_PREFIX = 'prepyatra_cache_v1:';

/**
 * Read a cached entry from localStorage if it exists and is not expired.
 */
export function getCachedData(key, maxAgeMs = 5 * 60 * 1000) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > maxAgeMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

/**
 * Save data to localStorage with a timestamp.
 */
export function setCachedData(key, data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Ignore quota exceeded or private browsing errors
  }
}

/**
 * Invalidate cached entries matching a prefix (e.g. after solving a question or updating profile).
 */
export function invalidateClientCache(prefix = '') {
  if (typeof window === 'undefined') return;
  try {
    const fullPrefix = CACHE_PREFIX + prefix;
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(fullPrefix)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Stale-While-Revalidate hook:
 * 1. Returns cached data immediately (0ms wait) if available.
 * 2. Fetches fresh data from the database API in the background and syncs UI + cache.
 */
export function useCachedFetch(key, url, { ttlMs = 5 * 60 * 1000, enabled = true } = {}) {
  const [data, setData] = useState(() => (enabled ? getCachedData(key, ttlMs) : null));
  const [loading, setLoading] = useState(() => (enabled ? !getCachedData(key, ttlMs) : false));
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!enabled || !url) return;
    setError('');
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      setData(json);
      setCachedData(key, json);
    } catch {
      if (!data) {
        setError('Unable to load data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [key, url, enabled]);

  useEffect(() => {
    const cached = enabled ? getCachedData(key, ttlMs) : null;
    if (cached) {
      setData(cached);
      setLoading(false);
    } else if (enabled) {
      setLoading(true);
    }
    refresh();
  }, [key, url, enabled, ttlMs, refresh]);

  return { data, loading, error, refresh };
}
