import { useState } from 'react';
import { LuChevronRight } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { DEMO_CONDITIONS } from '../data/conditions';
import { getCrop } from '../data/crops';
import { PageHeader } from '../components/PageHeader';
import { Loading, Notice } from '../components/ui/Feedback';

export function DemoCasesPage() {
  const { t, l } = useApp();
  const { navigate } = useRouter();
  const [opening, setOpening] = useState(false);

  const open = (id: string) => {
    setOpening(true);
    // A short, honest "opening" state: nothing is being analysed.
    window.setTimeout(() => navigate(`/result/demo/${id}`, { replace: false }), 600);
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t('demo.title')} />
      <Notice tone="demo">{t('demo.intro')}</Notice>
      {opening ? (
        <Loading label={t('demo.running')} />
      ) : (
        <ul className="grid gap-3">
          {DEMO_CONDITIONS.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => open(c.id)} className="card flex w-full items-center gap-3 p-3 text-start">
                <img src={c.demo!.image} alt="" className="h-20 w-20 shrink-0 rounded-xl bg-brand-50 object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-muted">{l(getCrop(c.cropId)!.localizedName)}</span>
                  <span className="block text-lg font-bold leading-snug">{l(c.name)}</span>
                  <span className="block text-sm text-muted">{l(c.kind)}</span>
                </span>
                <span className="sr-only">{t('demo.open')}</span>
                <LuChevronRight aria-hidden="true" className="text-2xl text-muted rtl:-scale-x-100" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
