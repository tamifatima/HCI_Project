import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { BottomNav } from '../components/BottomNav';
import { OfflineBanner } from '../components/OfflineBanner';
import { ToastHost } from '../components/Toast';

/** Mobile-first shell: centred 480px column on larger screens, bottom navigation, offline banner and toasts. */
export function AppLayout({ children, showNav }: { children: ReactNode; showNav: boolean }) {
  const { t } = useApp();
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only-focusable fixed start-3 top-3 z-50 rounded-xl bg-brand-800 px-4 py-3 font-semibold text-white">
        {t('app.skipToContent')}
      </a>
      <main id="main" tabIndex={-1} className={`mx-auto w-full max-w-[480px] px-4 pt-2 outline-none ${showNav ? 'pb-28' : 'pb-8'}`}>
        <OfflineBanner />
        {children}
      </main>
      {showNav && <BottomNav />}
      <ToastHost />
    </div>
  );
}
