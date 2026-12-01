import { useState } from 'react';
import { LuCamera, LuChevronRight, LuImage, LuRefreshCw, LuShare2, LuTrash2 } from 'react-icons/lu';
import type { Assessment } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { getCrop } from '../data/crops';
import { getCondition } from '../data/conditions';
import { deleteAssessment, listAssessments, putAssessment } from '../services/db';
import { retryAssessment } from '../services/assessments';
import { useDbQuery } from '../hooks/useDbQuery';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { EmptyState, Loading, Notice } from '../components/ui/Feedback';
import { shareText } from '../utils/share';

function Row({ a, onDelete }: { a: Assessment; onDelete: (a: Assessment) => void }) {
  const { t, l, formatDate, online, showToast } = useApp();
  const { navigate } = useRouter();
  const thumb = useObjectUrl(a.thumbnail ?? a.image);
  const crop = getCrop(a.cropId)!;
  const cond = getCondition(a.possibleCondition);
  const [busy, setBusy] = useState(false);
  const canRetry = (a.status === 'pending' || a.status === 'failed') && !a.isDemo;
  const shareable = a.status === 'completed' || a.status === 'demo';

  const retry = async () => {
    setBusy(true);
    const r = await retryAssessment(a.id);
    setBusy(false);
    if (r?.status === 'pending') showToast(t('history.stillPending', { reason: r.pendingReason === 'offline' ? t('history.pendingOffline') : t('history.pendingNoService') }));
  };

  const share = () =>
    shareText(t('result.title'), [`${l(crop.localizedName)}${cond ? ` — ${l(cond.name)}` : ''}`, a.isDemo ? t('result.demoBanner') : '', t('common.educationalNotice')].filter(Boolean).join('\n')).then((o) => {
      if (o === 'copied') showToast(t('common.copied'));
      if (o === 'failed') showToast(t('common.shareFailed'));
    });

  const title = cond ? l(cond.name) : a.pendingReason === 'offline' ? t('history.pendingOffline') : a.pendingReason === 'no_service' ? t('history.pendingNoService') : t(`history.status.${a.status}`);

  return (
    <li className="card overflow-hidden">
      <button type="button" onClick={() => navigate(`/result/${a.id}`)} className="flex w-full items-center gap-3 p-3 text-start" aria-label={`${t('history.details')}: ${l(crop.localizedName)}, ${title}`}>
        {thumb ? (
          <img src={thumb} alt="" className="h-18 w-18 shrink-0 rounded-xl bg-brand-50 object-cover" />
        ) : (
          <span className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl text-muted"><LuImage aria-hidden="true" /></span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold">{l(crop.localizedName)}</span>
            <StatusBadge status={a.status} />
          </span>
          <span className="mt-0.5 block truncate">{title}</span>
          <span className="num block text-sm text-muted">{formatDate(a.createdAt)}</span>
        </span>
        <LuChevronRight aria-hidden="true" className="shrink-0 text-xl text-muted rtl:-scale-x-100" />
      </button>
      <div className="flex flex-wrap gap-2 border-t border-line px-3 py-2">
        {canRetry && (
          <Button variant="ghost" icon={<LuRefreshCw />} onClick={retry} disabled={busy || !online} aria-label={`${t('history.retry')}: ${l(crop.localizedName)}`}>
            {busy ? t('history.retrying') : t('history.retry')}
          </Button>
        )}
        {shareable && (
          <Button variant="ghost" icon={<LuShare2 />} onClick={share} aria-label={`${t('common.share')}: ${l(crop.localizedName)}`}>{t('common.share')}</Button>
        )}
        <Button variant="ghost" className="ms-auto text-danger hover:bg-danger-50" icon={<LuTrash2 />} onClick={() => onDelete(a)} aria-label={`${t('common.delete')}: ${l(crop.localizedName)}, ${formatDate(a.createdAt)}`}>
          {t('common.delete')}
        </Button>
      </div>
    </li>
  );
}

export function HistoryPage() {
  const { t, showToast } = useApp();
  const { navigate } = useRouter();
  const { data, loading, error } = useDbQuery(listAssessments, []);
  const [toDelete, setToDelete] = useState<Assessment | null>(null);

  const confirmDelete = async () => {
    const record = toDelete;
    setToDelete(null);
    if (!record) return;
    await deleteAssessment(record.id);
    // Undo restores the exact record, photo included.
    showToast(t('history.deleted'), { label: t('common.undo'), onAction: () => putAssessment(record) });
  };

  return (
    <div className="space-y-4">
      <header className="pt-3">
        <h1 className="text-2xl font-bold">{t('history.title')}</h1>
        <p className="text-muted">{t('history.subtitle')}</p>
      </header>
      {loading ? (
        <Loading label={t('app.loading')} />
      ) : error ? (
        <Notice tone="error" role="alert">{error.message}</Notice>
      ) : !data?.length ? (
        <EmptyState
          illustration={<LuCamera />}
          title={t('history.emptyTitle')}
          body={t('history.emptyBody')}
          action={<Button block icon={<LuCamera />} onClick={() => navigate('/crops')}>{t('history.emptyAction')}</Button>}
        />
      ) : (
        <ul className="grid gap-3">
          {data.map((a) => <Row key={a.id} a={a} onDelete={setToDelete} />)}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={t('history.deleteTitle')}
        body={t('history.deleteBody')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
