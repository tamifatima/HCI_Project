import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { LogoMark } from '../components/Brand';

export function SplashPage() {
  const { prefs, t } = useApp();
  const { navigate } = useRouter();

  useEffect(() => {
    const id = window.setTimeout(() => navigate(prefs.onboarded ? '/home' : '/language', { replace: true }), 1100);
    return () => window.clearTimeout(id);
  }, [navigate, prefs.onboarded]);

  return (
    <div className="flex min-h-[85dvh] flex-col items-center justify-center text-center">
      <div className="animate-in flex flex-col items-center">
        <div className="mb-5 rounded-[32px] bg-brand-100 p-5">
          <LogoMark size={88} />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-brand-800">{t('app.name')}</h1>
        <p className="mt-2 text-lg text-muted">{t('app.tagline')}</p>
        <p role="status" className="sr-only">{t('app.loading')}</p>
      </div>
    </div>
  );
}
