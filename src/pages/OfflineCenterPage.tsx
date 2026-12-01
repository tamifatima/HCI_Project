import { useState } from 'react';
import { LuBookmark, LuCalendarDays, LuCloudSun, LuHourglass, LuRefreshCw, LuTrash2, LuWifi, LuWifiOff, LuAppWindow } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { deleteAdvice, kvGet, kvKeys, listAdvice, listAssessments } from '../services/db';
import { syncPending } from '../services/assessments';
import type { CachedWeather } from '../services/weather';
import { useDbQuery } from '../hooks/useDbQuery';
import { getCrop } from '../data/crops';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/StatusBadge';

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="mb-2 flex items-center gap-2.5 text-lg font-bold">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-xl text-brand-800">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function OfflineCenterPage() {
  const { t, l, online, formatDate, showToast } = useApp();
  const { navigate } = useRouter();
  const [syncing, setSyncing] = useState(false);

  const { data } = useDbQuery(async () => {
    const [records, advice, keys, lastSync] = await Promise.all([listAssessments(), listAdvice(), kvKeys(), kvGet<string>('sync:last')]);
    const weatherKeys = keys.filter((k) => k.startsWith('weather:') && k !== 'weather:last');
    const weather = (await Promise.all(weatherKeys.map((k) => kvGet<CachedWeather>(k)))).filter(Boolean) as CachedWeather[];
    return { pending: records.filter((r) => r.status === 'pending' || r.status === 'failed'), advice, weather, lastSync };
  }, []);

  const retryAll = async () => {
    setSyncing(true);
    const n = await syncPending();
    setSyncing(false);
    showToast(t('notifications.syncedBody', { count: n }));
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('offlineCenter.title')} backTo="/settings" />

      <section className={`flex items-center gap-3 rounded-2xl p-4 ${online ? 'bg-brand-100 text-brand-900' : 'bg-ink text-white'}`} role="status">
        <span aria-hidden="true" className="text-2xl">{online ? <LuWifi /> : <LuWifiOff />}</span>
        <div>
          <p className="text-sm opacity-80">{t('offlineCenter.status')}</p>
          <p className="text-lg font-bold">{online ? t('offlineCenter.online') : t('offlineCenter.offline')}</p>
        </div>
      </section>

      <Block icon={<LuHourglass />} title={t('offlineCenter.pending')}>
        {!data?.pending.length ? (
          <p className="text-muted">{t('offlineCenter.noPending')}</p>
        ) : (
          <ul className="space-y-2">
            {data.pending.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => navigate(`/result/${r.id}`)} className="flex min-h-12 w-full items-center gap-2 rounded-xl bg-cream px-3 text-start">
                  <span className="flex-1 font-semibold">{l(getCrop(r.cropId)!.localizedName)} · <span className="num text-sm font-normal text-muted">{formatDate(r.createdAt)}</span></span>
                  <StatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block icon={<LuRefreshCw />} title={t('offlineCenter.sync')}>
        <p className="text-muted">{data?.lastSync ? t('offlineCenter.lastSync', { time: formatDate(data.lastSync) }) : t('offlineCenter.neverSynced')}</p>
        <Button className="mt-3" icon={<LuRefreshCw />} onClick={retryAll} disabled={!online || syncing || !data?.pending.length}>
          {t('offlineCenter.retryAll')}
        </Button>
        {!online && <p className="mt-2 text-sm text-muted">{t('offlineCenter.retryOffline')}</p>}
      </Block>

      <Block icon={<LuBookmark />} title={t('offlineCenter.savedAdvice')}>
        {!data?.advice.length ? (
          <p className="text-muted">{t('offlineCenter.noSavedAdvice')}</p>
        ) : (
          <ul className="space-y-2">
            {data.advice.map((a) => (
              <li key={a.id} className="rounded-xl bg-cream p-3">
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{l(a.title)}</summary>
                  <p className="mt-2 whitespace-pre-line">{l(a.body)}</p>
                </details>
                <div className="mt-1 flex items-center gap-2">
                  {a.conditionId && <Button variant="ghost" onClick={() => navigate(`/treatment/${a.conditionId}`)}>{t('common.open')}</Button>}
                  {a.kind === 'prevention' && a.cropId && <Button variant="ghost" onClick={() => navigate(`/prevention/${a.cropId}`)}>{t('common.open')}</Button>}
                  <Button variant="ghost" className="ms-auto text-danger" icon={<LuTrash2 />} aria-label={`${t('offlineCenter.removeAdvice')}: ${l(a.title)}`} onClick={() => deleteAdvice(a.id)}>
                    {t('common.delete')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block icon={<LuCloudSun />} title={t('offlineCenter.cachedWeather')}>
        {!data?.weather.length ? (
          <p className="text-muted">{t('offlineCenter.noCachedWeather')}</p>
        ) : (
          <ul className="space-y-1.5">
            {data.weather.map((w) => (
              <li key={w.weather.location}>
                <button type="button" onClick={() => navigate('/weather')} className="flex min-h-11 w-full items-center justify-between rounded-xl bg-cream px-3 text-start">
                  <span className="font-semibold">{t(`cities.${w.weather.location}`)} · <span className="num">{Math.round(w.weather.temperature)}°C</span></span>
                  <span className="num text-sm text-muted">{formatDate(w.fetchedAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block icon={<LuCalendarDays />} title={t('offlineCenter.calendarContent')}>
        <p>{t('offlineCenter.calendarAvailable')}</p>
      </Block>

      <Block icon={<LuAppWindow />} title={t('app.name')}>
        <p>{t('offlineCenter.appShell')}</p>
      </Block>
    </div>
  );
}
