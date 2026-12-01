import { useMemo, useState, type ReactNode } from 'react';
import { LuChartLine, LuCircleCheck, LuCircle, LuDroplets, LuEye, LuShovel, LuSprout, LuWheat, LuChevronRight } from 'react-icons/lu';
import type { CalendarStage, CropId } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CROPS, getCrop, isCropId } from '../data/crops';
import { calendarFor, loadCalendarProgress, setActivityDone } from '../data/calendar';
import { PageHeader } from '../components/PageHeader';
import { AudioButton } from '../components/AudioButton';
import { Notice } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { SourceList } from '../components/SourceList';

export const STAGE_ICON: Record<CalendarStage, ReactNode> = {
  land: <LuShovel />,
  sowing: <LuSprout />,
  irrigation: <LuDroplets />,
  fertilization: <LuChartLine />,
  monitoring: <LuEye />,
  harvesting: <LuWheat />,
};

const CAL_CROP_KEY = 'fasaldoc.calendarCrop';

export function CalendarPage() {
  const { t, l } = useApp();
  const { query, navigate } = useRouter();
  const [crop, setCrop] = useState<CropId>(() => {
    const q = query.get('crop') ?? localStorage.getItem(CAL_CROP_KEY);
    return isCropId(q) ? q : 'wheat';
  });
  const [progress, setProgress] = useState(loadCalendarProgress);
  const acts = useMemo(() => calendarFor(crop), [crop]);
  const done = acts.filter((a) => progress[a.id]).length;

  const choose = (id: CropId) => {
    setCrop(id);
    localStorage.setItem(CAL_CROP_KEY, id);
    navigate(`/calendar?crop=${id}`, { replace: true });
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('calendar.title')} backTo="/home" />

      <div role="radiogroup" aria-label={t('calendar.chooseCrop')} className="grid grid-cols-4 gap-2">
        {CROPS.map((c) => {
          const active = c.id === crop;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => choose(c.id)}
              className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border-2 p-1.5 ${active ? 'border-brand-800 bg-brand-50' : 'border-transparent bg-white shadow-[var(--shadow-card)]'}`}
            >
              <img src={c.image} alt="" className="h-12 w-12 object-contain" />
              <span className="mt-1 text-sm font-semibold">{l(c.localizedName)}</span>
            </button>
          );
        })}
      </div>

      <Notice tone="info">{t('calendar.general')}</Notice>

      <div>
        <div className="mb-1 flex justify-between text-sm font-semibold">
          <span>{l(getCrop(crop)!.localizedName)}</span>
          <span className="num" role="status">{t('calendar.progress', { done, total: acts.length })}</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-brand-600" style={{ width: `${(done / acts.length) * 100}%` }} />
        </div>
      </div>

      <ol className="relative space-y-3 ps-7">
        <span aria-hidden="true" className="absolute start-3 top-3 bottom-3 w-0.5 bg-brand-500/30" />
        {acts.map((a) => {
          const isDone = Boolean(progress[a.id]);
          return (
            <li key={a.id} className="relative">
              <span aria-hidden="true" className={`absolute -start-7 top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white text-sm ${isDone ? 'border-brand-800 text-brand-800' : 'border-brand-500/50 text-transparent'}`}>
                {isDone ? <LuCircleCheck /> : <LuCircle />}
              </span>
              <article className={`card p-3.5 ${isDone ? 'bg-brand-50' : ''}`}>
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl text-brand-800">{STAGE_ICON[a.stage]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-brand-600">{t(`calendar.stage.${a.stage}`)}</p>
                    <h2 className="text-lg font-bold leading-snug">{l(a.title)}</h2>
                    <p className="text-sm text-muted">{l(a.season)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant={isDone ? 'secondary' : 'outline'}
                    icon={isDone ? <LuCircleCheck /> : <LuCircle />}
                    aria-pressed={isDone}
                    onClick={() => setProgress(setActivityDone(a.id, !isDone))}
                  >
                    {isDone ? t('calendar.done') : t('calendar.markDone')}
                  </Button>
                  <Button variant="ghost" onClick={() => navigate(`/calendar/${crop}/${a.stage}`)} aria-label={`${t('calendar.details')}: ${l(a.title)}`}>
                    {t('calendar.details')} <LuChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                  </Button>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function CalendarActivityPage({ cropId, stage }: { cropId: string; stage: string }) {
  const { t, l } = useApp();
  const [progress, setProgress] = useState(loadCalendarProgress);
  const act = isCropId(cropId) ? calendarFor(cropId).find((a) => a.stage === stage) : undefined;
  if (!act) {
    return (
      <div>
        <PageHeader title={t('calendar.title')} backTo="/calendar" />
        <Notice tone="error" role="alert">{t('result.notFound')}</Notice>
      </div>
    );
  }
  const isDone = Boolean(progress[act.id]);
  const crop = getCrop(act.cropId)!;
  const spoken = `${l(act.title)}. ${t('calendar.season')}: ${l(act.season)}. ${l(act.description)} ${act.details.map((d) => l(d)).join('. ')}`;
  return (
    <div className="space-y-4">
      <PageHeader title={t(`calendar.stage.${act.stage}`)} backTo={`/calendar?crop=${act.cropId}`} />
      <section className="card p-5">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-3xl text-brand-800">{STAGE_ICON[act.stage]}</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-muted">{l(crop.localizedName)}</p>
            <h2 className="text-2xl font-bold leading-tight">{l(act.title)}</h2>
          </div>
        </div>
        <dl className="mt-4">
          <dt className="text-sm font-semibold text-muted">{t('calendar.season')}</dt>
          <dd className="text-lg font-semibold">{l(act.season)}</dd>
        </dl>
        <p className="mt-3 text-[1.05rem]">{l(act.description)}</p>
        <ul className="mt-3 list-disc space-y-1.5 ps-5">
          {act.details.map((d, i) => <li key={i}>{l(d)}</li>)}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            size="lg"
            variant={isDone ? 'secondary' : 'primary'}
            icon={isDone ? <LuCircleCheck /> : <LuCircle />}
            aria-pressed={isDone}
            onClick={() => setProgress(setActivityDone(act.id, !isDone))}
          >
            {isDone ? t('calendar.done') : t('calendar.markDone')}
          </Button>
          <AudioButton text={spoken} />
        </div>
        {isDone && (
          <button type="button" onClick={() => setProgress(setActivityDone(act.id, false))} className="mt-2 min-h-11 text-sm text-brand-800 underline underline-offset-2">
            {t('calendar.markUndone')}
          </button>
        )}
      </section>
      <Notice tone="info">{t('calendar.general')}</Notice>
      <SourceList sources={act.source} />
    </div>
  );
}
