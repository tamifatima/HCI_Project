import { LuBell, LuCheck, LuCheckCheck, LuChevronRight, LuRefreshCw, LuTriangleAlert, LuInfo } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { listNotifications, markNotificationsRead } from '../services/db';
import { useDbQuery } from '../hooks/useDbQuery';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { EmptyState, Loading } from '../components/ui/Feedback';

export function NotificationsPage() {
  const { t, l, formatDate } = useApp();
  const { navigate } = useRouter();
  const { data, loading } = useDbQuery(listNotifications, []);
  const unread = (data ?? []).filter((n) => !n.read);

  return (
    <div className="space-y-4">
      <PageHeader
        title={t('notifications.title')}
        backTo="/home"
      />
      {unread.length > 0 && (
        <Button variant="outline" icon={<LuCheckCheck />} onClick={() => markNotificationsRead(unread.map((n) => n.id))}>
          {t('notifications.markAllRead')}
        </Button>
      )}
      {loading ? (
        <Loading label={t('app.loading')} />
      ) : !data?.length ? (
        <EmptyState illustration={<LuBell />} title={t('notifications.title')} body={t('notifications.empty')} />
      ) : (
        <ul className="grid gap-3">
          {data.map((n) => (
            <li key={n.id} className={`card p-4 ${n.read ? '' : 'border-s-4 border-s-brand-800'}`}>
              <div className="flex gap-3">
                <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${n.kind === 'weather' ? 'bg-amber-50 text-[#B26A00]' : 'bg-brand-100 text-brand-800'}`}>
                  {n.kind === 'weather' ? <LuTriangleAlert /> : n.kind === 'sync' ? <LuRefreshCw /> : <LuInfo />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold">{l(n.title)}</h2>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${n.read ? 'bg-line text-muted' : 'bg-brand-800 text-white'}`}>
                      {n.read ? t('notifications.read') : t('notifications.unread')}
                    </span>
                  </div>
                  <p className="mt-1">{l(n.description)}</p>
                  <p className="num mt-1 text-sm text-muted">{formatDate(n.createdAt)}</p>
                  {n.kind === 'weather' && <p className="mt-1 text-xs text-muted">{t('notifications.appGenerated')}</p>}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {!n.read && (
                  <Button variant="ghost" icon={<LuCheck />} onClick={() => markNotificationsRead([n.id])}>{t('notifications.markRead')}</Button>
                )}
                {n.link && (
                  <Button variant="ghost" onClick={() => { markNotificationsRead([n.id]); navigate(n.link!); }}>
                    {t('common.open')} <LuChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
