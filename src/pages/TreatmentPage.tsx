import { useState } from 'react';
import { LuBookmark, LuBookmarkCheck, LuHouse, LuListChecks, LuPhone, LuShieldAlert, LuShieldCheck } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { getCondition } from '../data/conditions';
import { getCrop } from '../data/crops';
import { putAdvice } from '../services/db';
import { PageHeader } from '../components/PageHeader';
import { SectionList } from '../components/SectionList';
import { SourceList } from '../components/SourceList';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Feedback';
import { AudioButton } from '../components/AudioButton';
import { pick } from '../locales';

export function TreatmentPage({ conditionId }: { conditionId: string }) {
  const { t, l, showToast } = useApp();
  const { navigate } = useRouter();
  const [saved, setSaved] = useState(false);
  const cond = getCondition(conditionId);

  if (!cond) {
    return (
      <div>
        <PageHeader title={t('treatment.title')} />
        <Notice tone="error" role="alert">{t('result.notFound')}</Notice>
      </div>
    );
  }
  const crop = getCrop(cond.cropId)!;

  const save = async () => {
    const body = (lang: 'en' | 'ur') =>
      [
        `${pick({ en: 'Immediate precautions', ur: 'فوری احتیاط' }, lang)}:`,
        ...cond.precautions.map((p) => `• ${pick(p, lang)}`),
        `${pick({ en: 'Steps', ur: 'اقدامات' }, lang)}:`,
        ...cond.steps.map((s, i) => `${i + 1}. ${pick(s, lang)}`),
      ].join('\n');
    await putAdvice({
      id: `treatment-${cond.id}`,
      kind: 'treatment',
      conditionId: cond.id,
      cropId: cond.cropId,
      title: cond.name,
      body: { en: body('en'), ur: body('ur') },
      savedAt: new Date().toISOString(),
    });
    setSaved(true);
    showToast(t('treatment.adviceSaved'));
  };

  const summary = `${l(cond.name)}. ${t('treatment.precautions')}: ${cond.precautions.map(l).join('. ')}. ${t('treatment.steps')}: ${cond.steps.map(l).join('. ')}.`;

  return (
    <div className="space-y-4">
      <PageHeader title={t('treatment.title')} />
      <section className="card flex items-center gap-3 p-4">
        <img src={cond.referenceImage} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-brand-50 object-cover" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-muted">{l(crop.localizedName)} · {l(cond.kind)}</p>
          <h2 className="text-xl font-bold leading-snug">{l(cond.name)}</h2>
        </div>
        <AudioButton text={summary} compact />
      </section>

      <Notice tone="warning">{t('common.educationalNotice')}</Notice>

      <SectionList title={t('treatment.precautions')} icon={<LuShieldAlert />} items={cond.precautions} tint="bg-amber-50 text-[#B26A00]" />
      <SectionList title={t('treatment.steps')} icon={<LuListChecks />} items={cond.steps} numbered />
      <SectionList title={t('treatment.expert')} icon={<LuPhone />} items={cond.expert} tint="bg-danger-50 text-danger" />

      <Notice tone="info">{t('treatment.noDosage')}</Notice>

      <div className="grid grid-cols-2 gap-3">
        <Button variant={saved ? 'secondary' : 'primary'} icon={saved ? <LuBookmarkCheck /> : <LuBookmark />} onClick={save} disabled={saved}>
          {saved ? t('common.saved') : t('treatment.saveAdvice')}
        </Button>
        <Button variant="secondary" icon={<LuShieldCheck />} onClick={() => navigate(`/prevention/${cond.cropId}`)}>{t('result.prevention')}</Button>
      </div>
      <Button block variant="outline" icon={<LuHouse />} onClick={() => navigate('/home')}>{t('common.backHome')}</Button>
      <SourceList sources={cond.sources} />
    </div>
  );
}
