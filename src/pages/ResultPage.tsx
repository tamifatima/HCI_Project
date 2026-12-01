import { useEffect, useState } from 'react';
import {
  LuBookmark, LuBookmarkCheck, LuBookOpen, LuHistory, LuHouse, LuListChecks, LuRefreshCw, LuShare2, LuShieldCheck, LuStethoscope, LuTriangleAlert, LuEye, LuCircleHelp,
} from 'react-icons/lu';
import type { Assessment } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { getCrop } from '../data/crops';
import { conditionsForCrop, getCondition } from '../data/conditions';
import { getAssessment, onDbChange, putAssessment } from '../services/db';
import { createDemoAssessment, retryAssessment } from '../services/assessments';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Loading, Notice } from '../components/ui/Feedback';
import { AudioButton } from '../components/AudioButton';
import { SourceList } from '../components/SourceList';
import { StatusBadge } from '../components/StatusBadge';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { shareText } from '../utils/share';

/** Self-check list shown when no automatic diagnosis exists for the user's photo. */
function CompareList({ cropId }: { cropId: Assessment['cropId'] }) {
  const { t, l } = useApp();
  const { navigate } = useRouter();
  const crop = getCrop(cropId)!;
  return (
    <section aria-labelledby="compare-title" className="space-y-3">
      <h2 id="compare-title" className="text-xl font-bold">{t('analysis.compareTitle', { crop: l(crop.localizedName) })}</h2>
      <p className="text-muted">{t('analysis.compareHint')}</p>
      {conditionsForCrop(cropId).map((c) => (
        <article key={c.id} className="card p-3.5">
          <div className="flex gap-3">
            <img src={c.referenceImage} alt={`${t('result.reference')}: ${l(c.name)}`} className="h-20 w-20 shrink-0 rounded-xl bg-brand-50 object-cover" />
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold leading-snug">{l(c.name)}</h3>
              <p className="text-sm text-muted">{l(c.kind)}</p>
            </div>
          </div>
          <ul className="mt-2.5 list-disc space-y-1 ps-5">
            {c.symptoms.map((s, i) => <li key={i}>{l(s)}</li>)}
          </ul>
          <Button variant="secondary" className="mt-3" icon={<LuStethoscope />} onClick={() => navigate(`/treatment/${c.id}`)}>
            {t('result.treatment')}
          </Button>
        </article>
      ))}
    </section>
  );
}

export function ResultPage({ id, demoConditionId }: { id?: string; demoConditionId?: string }) {
  const { t, l, online, showToast, formatDate } = useApp();
  const { navigate } = useRouter();
  const [record, setRecord] = useState<Assessment | null | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const imageUrl = useObjectUrl(record?.image);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (demoConditionId) {
        const demo = await createDemoAssessment(demoConditionId).catch(() => null);
        if (alive) setRecord((cur) => cur ?? demo);
      } else if (id) {
        const r = await getAssessment(id).catch(() => undefined);
        if (alive) {
          setRecord(r ?? null);
          setSaved(Boolean(r));
        }
      }
    };
    load();
    const off = id ? onDbChange(load) : () => {};
    return () => {
      alive = false;
      off();
    };
  }, [id, demoConditionId]);

  if (record === undefined) return <Loading label={t('app.loading')} />;
  if (record === null) {
    return (
      <div>
        <PageHeader title={t('result.title')} />
        <Notice tone="error" role="alert" action={<Button onClick={() => navigate('/history')}>{t('analysis.openHistory')}</Button>}>
          {t('result.notFound')}
        </Notice>
      </div>
    );
  }

  const crop = getCrop(record.cropId)!;
  const cond = getCondition(record.possibleCondition);

  const retry = async () => {
    setRetrying(true);
    const r = await retryAssessment(record.id);
    setRetrying(false);
    if (r?.status === 'pending') showToast(t('history.stillPending', { reason: r.pendingReason === 'offline' ? t('history.pendingOffline') : t('history.pendingNoService') }));
  };

  const saveResult = async () => {
    await putAssessment(record);
    setSaved(true);
    showToast(t('result.resultSaved'));
    if (demoConditionId) navigate(`/result/${record.id}`, { replace: true });
  };

  const shareSummary = () => {
    const lines = [
      `${t('app.name')} — ${l(crop.localizedName)}`,
      cond ? `${t('result.possible')}: ${l(cond.name)}` : '',
      record.isDemo ? t('result.demoBanner') : '',
      ...(record.symptoms ?? []).map((s) => `• ${l(s)}`),
      t('common.educationalNotice'),
    ].filter(Boolean);
    shareText(t('result.title'), lines.join('\n')).then((o) => {
      if (o === 'copied') showToast(t('common.copied'));
      if (o === 'failed') showToast(t('common.shareFailed'));
    });
  };

  const header = <PageHeader title={t('result.title')} backTo="/home" />;
  const photo = imageUrl && (
    <figure className="card overflow-hidden">
      <img src={imageUrl} alt={`${record.isDemo ? t('result.reference') : t('result.yourPhoto')}: ${l(crop.localizedName)}`} className="max-h-72 w-full bg-brand-50 object-contain" />
      <figcaption className="flex items-center justify-between gap-2 px-4 py-3">
        <span className="font-semibold">{l(crop.localizedName)} · <span className="num text-muted">{formatDate(record.createdAt)}</span></span>
        <StatusBadge status={record.status} />
      </figcaption>
    </figure>
  );

  // ---- states without an assessment outcome ----
  if (record.status === 'processing') {
    return <div className="space-y-4">{header}{photo}<Loading label={t('analysis.processingTitle')} /></div>;
  }

  if (record.status === 'pending' || record.status === 'failed') {
    const offlinePending = record.status === 'pending' && record.pendingReason === 'offline';
    return (
      <div className="space-y-4">
        {header}
        {offlinePending ? (
          <Notice tone="info" role="status" title={t('analysis.savedOfflineTitle')}>{t('analysis.savedOfflineBody')}</Notice>
        ) : record.status === 'failed' ? (
          <Notice tone="error" role="alert" title={t('analysis.failedTitle')}>{t('analysis.failedBody')}</Notice>
        ) : (
          <Notice tone="warning" role="status" title={t('analysis.noServiceTitle')}>{t('analysis.noServiceBody')}</Notice>
        )}
        {photo}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" icon={<LuHistory />} onClick={() => navigate('/history')}>{t('analysis.openHistory')}</Button>
          <Button variant="outline" icon={<LuRefreshCw />} onClick={retry} disabled={retrying || !online}>
            {retrying ? t('history.retrying') : t('common.retry')}
          </Button>
        </div>
        {!offlinePending && <CompareList cropId={record.cropId} />}
        <Notice tone="info" title={t('treatment.expert')}>{t('analysis.expertAdvice')}</Notice>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={<LuBookOpen />} onClick={() => navigate(`/guide/${record.cropId}`)}>{t('analysis.viewGuide')}</Button>
          <Button variant="secondary" icon={<LuHouse />} onClick={() => navigate('/home')}>{t('common.backHome')}</Button>
        </div>
      </div>
    );
  }

  // ---- completed or demonstration result ----
  const spoken = [
    record.isDemo ? t('result.demoBanner') : '',
    cond ? `${t('result.possible')}: ${l(cond.name)}.` : '',
    `${t('result.symptoms')}: ${(record.symptoms ?? []).map((s) => l(s)).join('. ')}.`,
    record.explanation ? `${t('result.why')}: ${l(record.explanation)}` : '',
    `${t('result.limitations')}: ${t('result.limitationsBody')}`,
  ].join(' ');

  return (
    <div className="space-y-4">
      {header}
      {record.isDemo && <Notice tone="demo" role="note" title={t('common.demoBadge')}>{t('result.demoBanner')}</Notice>}
      {photo}

      <section className="card p-4">
        <p className="text-sm font-semibold text-muted">{t('result.possible')}</p>
        <div className="mt-1 flex items-start gap-3">
          <h2 className="flex-1 text-2xl font-bold leading-tight text-brand-900">{cond ? l(cond.name) : '—'}</h2>
          <AudioButton text={spoken} />
        </div>
        {cond && <p className="mt-1 text-muted">{l(cond.kind)}</p>}
      </section>

      {record.symptoms?.length ? (
        <section className="card p-4">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><LuEye aria-hidden="true" className="text-brand-800" />{t('result.symptoms')}</h2>
          <ul className="list-disc space-y-1.5 ps-5">{record.symptoms.map((s, i) => <li key={i}>{l(s)}</li>)}</ul>
        </section>
      ) : null}

      {record.explanation && (
        <section className="card p-4">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><LuCircleHelp aria-hidden="true" className="text-brand-800" />{t('result.why')}</h2>
          <p>{l(record.explanation)}</p>
          {cond && <p className="mt-2 text-sm text-muted">{l(cond.favouredBy)}</p>}
        </section>
      )}

      {cond && !record.isDemo && (
        <figure className="card p-4">
          <figcaption className="mb-2 text-lg font-bold">{t('result.reference')}</figcaption>
          <img src={cond.referenceImage} alt={`${t('result.reference')}: ${l(cond.name)}`} className="h-40 w-full rounded-xl bg-brand-50 object-contain" />
        </figure>
      )}

      <Notice tone="warning" title={t('result.limitations')}>
        <p>{t('result.limitationsBody')}</p>
        <p className="mt-1.5">{t('analysis.expertAdvice')}</p>
      </Notice>

      {cond && (
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" icon={<LuListChecks />} onClick={() => navigate(`/treatment/${cond.id}`)}>{t('result.treatment')}</Button>
          <Button size="lg" variant="secondary" icon={<LuShieldCheck />} onClick={() => navigate(`/prevention/${cond.cropId}`)}>{t('result.prevention')}</Button>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" icon={saved ? <LuBookmarkCheck /> : <LuBookmark />} onClick={saveResult} disabled={saved}>
          {saved ? t('common.saved') : t('common.save')}
        </Button>
        <Button variant="outline" icon={<LuShare2 />} onClick={shareSummary}>{t('common.share')}</Button>
        <Button variant="outline" icon={<LuHouse />} onClick={() => navigate('/home')}>{t('nav.home')}</Button>
      </div>
      {cond && <SourceList sources={cond.sources} />}
      <p className="flex gap-2 text-sm text-muted"><LuTriangleAlert aria-hidden="true" className="mt-1 shrink-0" />{t('common.educationalNotice')}</p>
    </div>
  );
}
