import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import type { Language } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { LanguageCards } from '../components/LanguageCards';
import { LogoMark } from '../components/Brand';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/PageHeader';

export function LanguagePage() {
  const { prefs, setPrefs, t } = useApp();
  const { navigate, back } = useRouter();
  const firstRun = !prefs.onboarded;
  const [choice, setChoice] = useState<Language | null>(firstRun ? null : prefs.language);

  const choose = (l: Language) => {
    setChoice(l);
    setPrefs({ language: l }); // apply immediately so the screen re-renders in the chosen language
  };

  const finish = () => {
    if (!choice) return;
    setPrefs({ language: choice, onboarded: true });
    if (firstRun) navigate('/home', { replace: true });
    else back('/settings');
  };

  return (
    <div className="flex min-h-[80dvh] flex-col">
      {firstRun ? (
        <div className="flex flex-col items-center pt-10 pb-6 text-center">
          <LogoMark size={64} />
          <h1 className="mt-5 text-2xl font-bold">
            {choice ? t('language.title') : <>Choose your language<span className="mt-1 block" lang="ur" dir="rtl" style={{ fontFamily: 'var(--font-urdu)' }}>اپنی زبان منتخب کریں</span></>}
          </h1>
          <p className="mt-2 text-muted">{t('language.subtitle')}</p>
        </div>
      ) : (
        <PageHeader title={t('language.title')} backTo="/settings" />
      )}

      <LanguageCards value={choice} onChange={choose} />
      <p className="mt-4 rounded-2xl bg-white/70 p-3 text-sm text-muted">{t('language.punjabiSoon')}</p>

      <div className="mt-auto pt-8">
        <Button block size="lg" disabled={!choice} onClick={finish} icon={<LuArrowRight className="rtl:-scale-x-100" />}>
          {t('common.continue')}
        </Button>
      </div>
    </div>
  );
}
