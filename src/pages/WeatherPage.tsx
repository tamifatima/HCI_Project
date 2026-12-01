import { useState } from 'react';
import { LuCloudOff, LuDroplets, LuLocateFixed, LuRefreshCw, LuThermometerSun, LuTriangleAlert, LuUmbrella, LuWind, LuSnowflake, LuCloudRain, LuCircleCheck } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/cities';
import { useWeather } from '../hooks/useWeather';
import { evaluatePrecautions, weatherCodeKey, type PrecautionType } from '../services/weather';
import { kvSet } from '../services/db';
import { PageHeader } from '../components/PageHeader';
import { WeatherIcon } from '../components/WeatherIcon';
import { AudioButton } from '../components/AudioButton';
import { Button } from '../components/ui/Button';
import { Loading, Notice } from '../components/ui/Feedback';
import { SourceList } from '../components/SourceList';
import { SRC } from '../data/sources';

const PRECAUTION_ICON: Record<PrecautionType, ReactNode> = {
  heavyRain: <LuCloudRain />,
  wind: <LuWind />,
  heat: <LuThermometerSun />,
  frost: <LuSnowflake />,
};

function timeAgo(iso: string, t: (k: string, v?: Record<string, string | number>) => string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 2) return t('time.justNow');
  if (mins < 60) return t('time.minutesAgo', { n: mins });
  const h = Math.round(mins / 60);
  if (h < 48) return t('time.hoursAgo', { n: h });
  return t('time.daysAgo', { n: Math.round(h / 24) });
}

export function WeatherPage() {
  const { t, prefs, setPrefs, online, formatDate } = useApp();
  const [loc, setLoc] = useState(prefs.location);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const { state, weather, fetchedAt, reload } = useWeather(loc, online);

  const chooseLocation = (id: string) => {
    setLoc(id);
    setGeoMsg(null);
    if (id !== 'current') setPrefs({ location: id });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg(t('weather.locationDenied'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await kvSet('geo:current', { latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setLocating(false);
        setLoc('current');
        reload();
      },
      () => {
        setLocating(false);
        setGeoMsg(t('weather.locationDenied'));
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  };

  const dayName = (date: string, i: number) =>
    i === 0 ? t('weather.today') : formatDate(new Date(date + 'T00:00:00'), { weekday: 'short', day: 'numeric' });
  const longDay = (date: string) => formatDate(new Date(date + 'T00:00:00'), { weekday: 'long', day: 'numeric', month: 'short' });

  const precautions = weather ? evaluatePrecautions(weather.forecast) : [];
  const cityLabel = t(`cities.${loc}`);

  return (
    <div className="space-y-4">
      <PageHeader
        title={t('weather.title')}
        backTo="/home"
        right={
          <button type="button" onClick={reload} disabled={state === 'loading'} aria-label={t('weather.refresh')} title={t('weather.refresh')} className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-xl hover:bg-brand-50 disabled:opacity-50">
            <LuRefreshCw aria-hidden="true" />
          </button>
        }
      />

      <div className="card space-y-3 p-4">
        <label htmlFor="wx-loc" className="block font-semibold">{t('weather.location')}</label>
        <select id="wx-loc" value={loc} onChange={(e) => chooseLocation(e.target.value)} className="min-h-12 w-full rounded-xl border border-line bg-white px-3 text-base">
          {CITIES.map((c) => <option key={c.id} value={c.id}>{t(`cities.${c.id}`)}</option>)}
          {loc === 'current' && <option value="current">{t('cities.current')}</option>}
        </select>
        <Button variant="outline" block icon={<LuLocateFixed />} onClick={useMyLocation} disabled={locating}>
          {locating ? t('weather.locating') : t('weather.useMyLocation')}
        </Button>
        {geoMsg && <p role="alert" className="text-sm text-danger">{geoMsg}</p>}
      </div>

      {state === 'loading' && !weather && <Loading label={t('weather.loading')} />}

      {state === 'unavailable' && (
        <Notice tone="warning" role="alert" title={t('weather.unavailableTitle')} action={<Button variant="outline" icon={<LuRefreshCw />} onClick={reload}>{t('common.retry')}</Button>}>
          {t('weather.unavailableBody')}
        </Notice>
      )}
      {state === 'error' && (
        <Notice tone="error" role="alert" title={t('weather.errorTitle')} action={<Button variant="outline" icon={<LuRefreshCw />} onClick={reload}>{t('common.retry')}</Button>}>
          {t('weather.errorBody')}
        </Notice>
      )}
      {state === 'cached' && fetchedAt && (
        <Notice tone="warning" role="status" title={t('weather.staleTitle')} action={online ? <Button variant="outline" icon={<LuRefreshCw />} onClick={reload}>{t('common.retry')}</Button> : undefined}>
          <span className="flex items-start gap-1.5"><LuCloudOff aria-hidden="true" className="mt-1 shrink-0" />{t('weather.staleBody', { time: `${formatDate(fetchedAt)} (${timeAgo(fetchedAt, t)})` })}</span>
        </Notice>
      )}

      {weather && (
        <>
          <section aria-labelledby="wx-now" className="card bg-brand-100/60 p-5">
            <div className="flex items-center gap-4">
              <WeatherIcon code={weather.weatherCode} className="text-6xl text-brand-800" />
              <div className="flex-1">
                <h2 id="wx-now" className="font-semibold text-muted">{t('weather.feels')} · {cityLabel}</h2>
                <p className="num text-5xl font-bold text-brand-800" dir="ltr">{Math.round(weather.temperature)}°C</p>
                <p className="text-lg">{t(`wcode.${weatherCodeKey(weather.weatherCode)}`)}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { icon: <LuDroplets />, label: t('weather.humidity'), value: `${weather.humidity}%` },
                { icon: <LuWind />, label: t('weather.wind'), value: t('weather.kmh', { v: Math.round(weather.windSpeed) }) },
                { icon: <LuUmbrella />, label: t('weather.rainChance'), value: `${weather.rainProbability ?? 0}%` },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl bg-white p-2.5">
                  <dt className="flex flex-col items-center gap-0.5 text-sm text-muted"><span aria-hidden="true" className="text-xl text-brand-800">{m.icon}</span>{m.label}</dt>
                  <dd className="num mt-0.5 font-bold">{m.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-muted">{t('common.lastUpdated')}: <span className="num">{formatDate(weather.updatedAt)}</span></p>
          </section>

          <section aria-labelledby="wx-prec" className="space-y-2.5">
            <h2 id="wx-prec" className="text-xl font-bold">{t('weather.precautions')}</h2>
            {precautions.length === 0 ? (
              <p className="flex items-center gap-2 rounded-2xl bg-white p-3.5"><LuCircleCheck aria-hidden="true" className="text-xl text-brand-800" />{t('weather.noPrecautions')}</p>
            ) : (
              precautions.map((p) => {
                const body = t(`weather.${p.type}Body`, { day: longDay(p.date), mm: p.value, kmh: p.value, temp: p.value });
                return (
                  <article key={`${p.type}-${p.date}`} className="flex gap-3 rounded-2xl border border-amber-500/60 bg-amber-50 p-3.5 text-amber-900">
                    <span aria-hidden="true" className="mt-0.5 text-2xl">{PRECAUTION_ICON[p.type]}</span>
                    <div className="flex-1">
                      <h3 className="flex items-center gap-1.5 font-bold"><LuTriangleAlert aria-hidden="true" />{t(`weather.${p.type}Title`)}</h3>
                      <p className="mt-0.5 text-ink">{body}</p>
                    </div>
                    <AudioButton text={`${t(`weather.${p.type}Title`)}. ${body}`} compact />
                  </article>
                );
              })
            )}
            <p className="text-sm text-muted">{t('weather.appNotice')}</p>
          </section>

          <section aria-labelledby="wx-5day">
            <h2 id="wx-5day" className="mb-2.5 text-xl font-bold">{t('weather.forecast')}</h2>
            <ul className="card divide-y divide-line">
              {weather.forecast.slice(0, 5).map((d, i) => (
                <li key={d.date} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-24 shrink-0 font-semibold">{dayName(d.date, i)}</span>
                  <WeatherIcon code={d.weatherCode} className="shrink-0 text-2xl text-brand-800" />
                  <span className="sr-only">{t(`wcode.${weatherCodeKey(d.weatherCode)}`)}</span>
                  <span className="num flex-1 text-sm text-muted">
                    <LuUmbrella aria-hidden="true" className="inline" /> {d.rainProbability ?? 0}% · {t('weather.mm', { v: d.precipitationSum.toFixed(1) })}
                  </span>
                  <span className="num font-semibold" dir="ltr">{Math.round(d.tempMax)}° / <span className="text-muted">{Math.round(d.tempMin)}°</span></span>
                </li>
              ))}
            </ul>
          </section>
          <SourceList sources={[SRC.openMeteo, SRC.pmdBulletin]} />
        </>
      )}
    </div>
  );
}
