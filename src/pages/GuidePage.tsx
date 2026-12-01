import { LuBug, LuChevronRight, LuDroplets, LuEye, LuPhone, LuShieldCheck, LuCamera } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CROPS, getCrop, isCropId } from '../data/crops';
import { conditionsForCrop } from '../data/conditions';
import { CROP_PREVENTION, GUIDES } from '../data/guide';
import { PageHeader } from '../components/PageHeader';
import { SectionList } from '../components/SectionList';
import { SourceList } from '../components/SourceList';
import { AudioButton } from '../components/AudioButton';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Feedback';

export function GuidePage() {
  const { t, l } = useApp();
  const { navigate } = useRouter();
  return (
    <div className="space-y-4">
      <header className="pt-3">
        <h1 className="text-2xl font-bold">{t('guide.title')}</h1>
        <p className="text-muted">{t('guide.subtitle')}</p>
      </header>
      <ul className="grid grid-cols-1 gap-3">
        {CROPS.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => navigate(`/guide/${c.id}`)} className="card flex w-full items-center gap-4 p-3.5 text-start">
              <img src={c.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl bg-brand-50 object-contain p-1.5" />
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-bold">{l(c.localizedName)}</span>
                <span className="block text-sm text-muted">{l(c.description)}</span>
                <span className="mt-1 block text-sm">{conditionsForCrop(c.id).map((x) => l(x.name)).join(' · ')}</span>
              </span>
              <span className="sr-only">{t('guide.open')}</span>
              <LuChevronRight aria-hidden="true" className="text-2xl text-muted rtl:-scale-x-100" />
            </button>
          </li>
        ))}
      </ul>
      <Notice tone="warning">{t('common.educationalNotice')}</Notice>
    </div>
  );
}

export function GuideCropPage({ cropId }: { cropId: string }) {
  const { t, l } = useApp();
  const { navigate } = useRouter();
  if (!isCropId(cropId)) {
    return (
      <div>
        <PageHeader title={t('guide.title')} backTo="/guide" />
        <Notice tone="error" role="alert">{t('result.notFound')}</Notice>
      </div>
    );
  }
  const crop = getCrop(cropId)!;
  const guide = GUIDES[cropId];
  const conds = conditionsForCrop(cropId);
  const allSources = [...new Map([...guide.sources, ...conds.flatMap((c) => c.sources)].map((s) => [s.title, s])).values()];

  return (
    <div className="space-y-4">
      <PageHeader title={l(crop.localizedName)} backTo="/guide" />
      <div className="card flex items-center gap-4 p-4">
        <img src={crop.image} alt="" className="h-20 w-20 shrink-0 object-contain" />
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{l(crop.localizedName)}</h2>
          <p className="text-muted">{l(crop.description)}</p>
        </div>
      </div>

      <section aria-labelledby="g-dis" className="space-y-3">
        <h2 id="g-dis" className="flex items-center gap-2 text-xl font-bold"><LuBug aria-hidden="true" className="text-brand-800" />{t('guide.diseases')}</h2>
        {conds.map((c) => (
          <article key={c.id} className="card p-4">
            <div className="flex gap-3">
              <img src={c.referenceImage} alt={`${t('result.reference')}: ${l(c.name)}`} className="h-20 w-20 shrink-0 rounded-xl bg-brand-50 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <h3 className="flex-1 text-lg font-bold leading-snug">{l(c.name)}</h3>
                  <AudioButton compact text={`${l(c.name)}. ${t('guide.symptoms')}: ${c.symptoms.map((s) => l(s)).join('. ')}. ${l(c.favouredBy)}`} />
                </div>
                <p className="text-sm text-muted">{l(c.kind)}</p>
              </div>
            </div>
            <h4 className="mt-3 flex items-center gap-1.5 font-semibold"><LuEye aria-hidden="true" className="text-brand-800" />{t('guide.symptoms')}</h4>
            <ul className="mt-1 list-disc space-y-1 ps-5">{c.symptoms.map((s, i) => <li key={i}>{l(s)}</li>)}</ul>
            <p className="mt-2 text-sm text-muted">{l(c.favouredBy)}</p>
            <Button variant="secondary" className="mt-3" onClick={() => navigate(`/treatment/${c.id}`)}>{t('result.treatment')}</Button>
          </article>
        ))}
      </section>

      <SectionList title={t('guide.prevention')} icon={<LuShieldCheck />} items={CROP_PREVENTION[cropId]} />
      <SectionList title={t('guide.irrigation')} icon={<LuDroplets />} items={guide.irrigation} />
      <SectionList title={t('guide.expert')} icon={<LuPhone />} items={guide.expert} tint="bg-danger-50 text-danger" />

      <Button block size="lg" icon={<LuCamera />} onClick={() => navigate('/crops')}>{t('home.scanTitle')}</Button>
      <Notice tone="warning">{t('common.educationalNotice')}</Notice>
      <SourceList sources={allSources} />
    </div>
  );
}
