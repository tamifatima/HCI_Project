import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';

/** Consistent top bar for internal screens with a back button. */
export function PageHeader({ title, backTo, right, onBack }: { title: string; backTo?: string; right?: ReactNode; onBack?: () => void }) {
  const { t } = useApp();
  const { back } = useRouter();
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-4 flex min-h-16 items-center gap-2 border-b border-line/70 bg-cream/95 px-2 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => (onBack ? onBack() : back(backTo))}
        aria-label={t('common.back')}
        title={t('common.back')}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl text-ink hover:bg-brand-50"
      >
        <LuArrowLeft aria-hidden="true" className="rtl:-scale-x-100" />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-xl font-bold ur-tight">{title}</h1>
      {right}
    </header>
  );
}
