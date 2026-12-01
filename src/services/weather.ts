// Open-Meteo forecast integration with IndexedDB caching and documented
// precaution thresholds. Precautions are app-generated, NOT official warnings.
import type { DailyForecast, Weather } from '../types';
import { kvGet, kvSet, putNotification } from './db';
import { translate } from '../locales';

export const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/** Documented thresholds (see docs/DATA_SOURCES.md). */
export const THRESHOLDS = {
  heavyRainMm: 20, // daily precipitation sum, mm
  strongGustKmh: 50, // daily max wind gust, km/h
  extremeHeatC: 40, // daily max temperature, °C
  frostC: 2, // daily min temperature, °C
} as const;

export type PrecautionType = 'heavyRain' | 'wind' | 'heat' | 'frost';
export interface Precaution {
  type: PrecautionType;
  date: string;
  value: number;
}

export function buildUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    hourly: 'precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max',
    timezone: 'Asia/Karachi',
    forecast_days: '6',
    wind_speed_unit: 'kmh',
  });
  return `${OPEN_METEO_URL}?${params}`;
}

interface OpenMeteoResponse {
  current?: { time: string; temperature_2m: number; relative_humidity_2m: number; weather_code: number; wind_speed_10m: number };
  hourly?: { time: string[]; precipitation_probability: (number | null)[] };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
  };
}

/** Convert the raw API response into the app's Weather model. Exported for tests. */
export function parseOpenMeteo(json: OpenMeteoResponse, location: string, lat: number, lon: number, now = new Date()): Weather {
  if (!json.current || !json.daily) throw new Error('Unexpected weather response');
  const d = json.daily;
  const forecast: DailyForecast[] = d.time.map((date, i) => ({
    date,
    weatherCode: d.weather_code[i],
    tempMax: d.temperature_2m_max[i],
    tempMin: d.temperature_2m_min[i],
    precipitationSum: d.precipitation_sum[i] ?? 0,
    rainProbability: d.precipitation_probability_max[i] ?? null,
    windMax: d.wind_speed_10m_max[i],
    gustMax: d.wind_gusts_10m_max[i],
  }));
  let rainProbability: number | null = forecast[0]?.rainProbability ?? null;
  if (json.hourly) {
    const hourKey = json.current.time.slice(0, 13); // "YYYY-MM-DDTHH"
    const idx = json.hourly.time.findIndex((t) => t.startsWith(hourKey));
    if (idx >= 0) rainProbability = json.hourly.precipitation_probability[idx] ?? rainProbability;
  }
  return {
    location,
    latitude: lat,
    longitude: lon,
    temperature: json.current.temperature_2m,
    weatherCode: json.current.weather_code,
    humidity: json.current.relative_humidity_2m,
    windSpeed: json.current.wind_speed_10m,
    rainProbability,
    forecast,
    updatedAt: now.toISOString(),
    source: 'Open-Meteo.com',
  };
}

/** Evaluate forecast days against the documented thresholds. */
export function evaluatePrecautions(forecast: DailyForecast[], days = 5): Precaution[] {
  const out: Precaution[] = [];
  for (const f of forecast.slice(0, days)) {
    if (f.precipitationSum >= THRESHOLDS.heavyRainMm) out.push({ type: 'heavyRain', date: f.date, value: Math.round(f.precipitationSum) });
    if (f.gustMax >= THRESHOLDS.strongGustKmh) out.push({ type: 'wind', date: f.date, value: Math.round(f.gustMax) });
    if (f.tempMax >= THRESHOLDS.extremeHeatC) out.push({ type: 'heat', date: f.date, value: Math.round(f.tempMax) });
    if (f.tempMin <= THRESHOLDS.frostC) out.push({ type: 'frost', date: f.date, value: Math.round(f.tempMin) });
  }
  return out;
}

export type WeatherCodeKey =
  | 'clear' | 'mainlyClear' | 'partlyCloudy' | 'overcast' | 'fog' | 'drizzle' | 'rain' | 'heavyRain' | 'snow' | 'showers' | 'thunder';

/** WMO weather interpretation codes used by Open-Meteo. */
export function weatherCodeKey(code: number): WeatherCodeKey {
  if (code === 0) return 'clear';
  if (code === 1) return 'mainlyClear';
  if (code === 2) return 'partlyCloudy';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code === 65 || code === 67) return 'heavyRain';
  if (code >= 61 && code <= 67) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 80 && code <= 82) return 'showers';
  if (code >= 95) return 'thunder';
  return 'partlyCloudy';
}

export interface CachedWeather {
  weather: Weather;
  fetchedAt: string;
}

const cacheKey = (loc: string) => `weather:${loc}`;

export function getCachedWeather(loc: string): Promise<CachedWeather | undefined> {
  return kvGet<CachedWeather>(cacheKey(loc)).catch(() => undefined);
}

export async function fetchWeather(loc: string, lat: number, lon: number, signal?: AbortSignal): Promise<Weather> {
  const res = await fetch(buildUrl(lat, lon), { signal });
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
  const weather = parseOpenMeteo((await res.json()) as OpenMeteoResponse, loc, lat, lon);
  await kvSet<CachedWeather>(cacheKey(loc), { weather, fetchedAt: weather.updatedAt }).catch(() => {});
  await kvSet('weather:last', loc).catch(() => {});
  await recordPrecautionNotifications(weather).catch(() => {});
  return weather;
}

/** Store precautions as in-app notifications (deduplicated by location/date/type). */
async function recordPrecautionNotifications(w: Weather): Promise<void> {
  for (const p of evaluatePrecautions(w.forecast)) {
    const vars = (lang: 'en' | 'ur') => ({
      day: new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-PK', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(p.date + 'T00:00:00')),
      mm: p.value, kmh: p.value, temp: p.value,
    });
    await putNotification({
      id: `wx-${w.location}-${p.date}-${p.type}`,
      kind: 'weather',
      severity: 'warning',
      title: { en: translate('en', `weather.${p.type}Title`), ur: translate('ur', `weather.${p.type}Title`) },
      description: { en: translate('en', `weather.${p.type}Body`, vars('en')), ur: translate('ur', `weather.${p.type}Body`, vars('ur')) },
      createdAt: new Date().toISOString(),
      read: false,
      link: '/weather',
    });
  }
}
