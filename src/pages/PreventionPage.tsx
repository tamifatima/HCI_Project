import { useState } from 'react';
import { LuBookmark, LuBookmarkCheck, LuDroplets, LuEye, LuHouse, LuMessageCircleQuestion, LuRecycle, LuSearch, LuSparkles, LuSprout } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CROP_PREVENTION, PREVENTION_CARDS, type PreventionIcon } from '../data/guide';
import { getCrop, isCropId } from '../data/crops';
import { putAdvice } from '../services/db';
import { PageHeader } from '../components/PageHeader';
import { AudioButton } from '../components/AudioButton';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Feedback';
import { SectionList } from '../components/SectionList';
import { pick } from '../locales';

const ICONS: Record<PreventionIcon, ReactNode> = {
  monitor: <LuEye />,
  hygiene: <LuSparkles />,
  water: <LuDroplets />,
  rotation: <LuRecycle />,
  early: <LuSearch />,
  advice: <LuMessageCircleQuestion />,
};

export function PreventionPage({ cropId }: { cropId: string }) {
  const { t, l, showToast } = useApp();
  const { navigate } = useRouter();
  const [saved, setSaved] = useState(false);
  const crop = isCropId(cropId) ? getCrop(cropId) : undefined;

  const save = async () => {
    const body = (lang: 'en' | 'ur') =>
      [...PREVENTION_CARDS.map((c) => `• ${pick(c.title, lang)}: ${pick(c.body, lang)}`), ...(crop ? CROP_PREVENTION[crop.id].map((x) => `• ${pick(x, lang)}`) : [])].join('\n');
    await putAdvice({
      id: `prevention-${crop?.id ?? 'general'}`,
      kind: 'prevention',
      cropId: crop?.id,
      title: { en: `Prevention${crop ? ` — ${crop.localizedName.en}` : ''}`, ur: `بچاؤ${crop ? ` — ${crop.localizedName.ur}` : ''}` },
      body: { en: body('en'), ur: body('ur') },
      savedAt: new Date().toISOString(),
    });
    setSaved(true);
    showToast(t('treatment.adviceSaved'));
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('prevention.title')} />
      <p className="text-muted">{t('prevention.intro')}</p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PREVENTION_CARDS.map((c) => (
          <li key={c.id} className="card flex gap-3 p-4">
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-2xl text-brand-800">{ICONS[c.id]}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <h2 className="flex-1 text-lg font-bold leading-snug">{l(c.title)}</h2>
                <AudioButton text={`${l(c.title)}. ${l(c.body)}`} compact />
              </div>
              <p className="mt-1">{l(c.body)}</p>
            </div>
          </li>
        ))}
      </ul>
      {crop && <SectionList title={t('prevention.cropSpecific', { crop: l(crop.localizedName) })} icon={<LuSprout />} items={CROP_PREVENTION[crop.id]} />}
      <Notice tone="warning">{t('common.educationalNotice')}</Notice>
      <div className="grid grid-cols-2 gap-3">
        <Button variant={saved ? 'secondary' : 'primary'} icon={saved ? <LuBookmarkCheck /> : <LuBookmark />} onClick={save} disabled={saved}>
          {saved ? t('common.saved') : t('treatment.saveAdvice')}
        </Button>
        <Button variant="outline" icon={<LuHouse />} onClick={() => navigate('/home')}>{t('common.backHome')}</Button>
      </div>
    </div>
  );
}
