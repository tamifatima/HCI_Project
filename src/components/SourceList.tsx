import { LuExternalLink } from 'react-icons/lu';
import type { SourceRef } from '../types';
import { useApp } from '../context/AppContext';

export function SourceList({ sources }: { sources: SourceRef[] }) {
  const { t } = useApp();
  if (!sources.length) return null;
  return (
    <section className="mt-4 rounded-2xl border border-line bg-white/60 p-3.5 text-sm">
      <h3 className="mb-1.5 font-semibold text-muted">{t('common.sources')}</h3>
      <ul className="space-y-1.5" dir="ltr">
        {sources.map((s) => (
          <li key={s.title} className="text-start">
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 text-brand-800 underline underline-offset-2">
                <span>{s.title}</span>
                <LuExternalLink aria-hidden="true" className="mt-1 shrink-0" />
                <span className="sr-only">{t('common.newTab')}</span>
              </a>
            ) : (
              <span className="text-muted">{s.title}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
