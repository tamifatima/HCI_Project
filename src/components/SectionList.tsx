import type { ReactNode } from 'react';
import type { Localized } from '../types';
import { useApp } from '../context/AppContext';
import { AudioButton } from './AudioButton';

/** Titled card with a numbered or bulleted list and audio playback for the whole section. */
export function SectionList({
  title,
  icon,
  items,
  numbered = false,
  tint = 'bg-brand-100 text-brand-800',
}: {
  title: string;
  icon: ReactNode;
  items: Localized[];
  numbered?: boolean;
  tint?: string;
}) {
  const { l } = useApp();
  const spoken = `${title}. ${items.map((i) => l(i)).join('. ')}`;
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center gap-3">
        <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${tint}`}>{icon}</span>
        <h2 className="flex-1 text-lg font-bold ur-tight">{title}</h2>
        <AudioButton text={spoken} compact />
      </div>
      <ol className="space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3">
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${numbered ? 'bg-brand-800 text-white' : 'bg-brand-100 text-brand-800'}`}
            >
              {numbered ? i + 1 : '•'}
            </span>
            <span className="flex-1">{l(item)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
