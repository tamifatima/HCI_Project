import { useCallback, useEffect, useRef, useState } from 'react';
import type { Weather } from '../types';
import { getCity } from '../data/cities';
import { fetchWeather, getCachedWeather } from '../services/weather';
import { kvGet } from '../services/db';

export type WeatherState = 'loading' | 'loaded' | 'cached' | 'unavailable' | 'error';

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

async function coordsFor(loc: string): Promise<GeoPoint | undefined> {
  if (loc === 'current') return kvGet<GeoPoint>('geo:current').catch(() => undefined);
  return getCity(loc);
}

/**
 * Weather state machine: loading → loaded | cached (offline or failed refresh
 * with saved data) | unavailable (offline, nothing saved) | error (failed, nothing saved).
 */
export function useWeather(loc: string, online: boolean) {
  const [state, setState] = useState<WeatherState>('loading');
  const [weather, setWeather] = useState<Weather | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setState('loading');
    const cached = await getCachedWeather(loc);
    if (id !== reqId.current) return;
    if (cached) {
      setWeather(cached.weather);
      setFetchedAt(cached.fetchedAt);
    } else {
      setWeather(null);
      setFetchedAt(null);
    }
    const coords = await coordsFor(loc);
    if (!online || !coords) {
      setState(cached ? 'cached' : 'unavailable');
      return;
    }
    const ctrl = new AbortController();
    const timeout = window.setTimeout(() => ctrl.abort(), 12000);
    try {
      const w = await fetchWeather(loc, coords.latitude, coords.longitude, ctrl.signal);
      if (id !== reqId.current) return;
      setWeather(w);
      setFetchedAt(w.updatedAt);
      setState('loaded');
    } catch {
      if (id !== reqId.current) return;
      setState(cached ? 'cached' : 'error');
    } finally {
      window.clearTimeout(timeout);
    }
  }, [loc, online]);

  useEffect(() => {
    load();
  }, [load]);

  return { state, weather, fetchedAt, reload: load };
}
