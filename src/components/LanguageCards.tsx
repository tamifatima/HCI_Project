import { LuCircleCheck } from 'react-icons/lu';
import type { Language } from '../types';

const OPTIONS: { id: Language; native: string; latin: string; sample: string }[] = [
  { id: 'en', native: 'English', latin: 'English', sample: 'Aa' },
  { id: 'ur', native: 'اردو', latin: 'Urdu', sample: 'اب' },
];

/** Large language choice cards. Each name is shown in its own script so it is recognisable to any reader. */
export function LanguageCards({ value, onChange }: { value: Language | null; onChange: (l: Language) => void }) {
  return (
    <div role="radiogroup" aria-label="Language / زبان" className="grid gap-3">
      {OPTIONS.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            lang={o.id}
            dir={o.id === 'ur' ? 'rtl' : 'ltr'}
            onClick={() => onChange(o.id)}
            className={`card flex min-h-20 items-center gap-4 px-5 text-start ${selected ? 'border-2 border-brand-800 bg-brand-50' : 'border-2 border-transparent'}`}
          >
            <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-800" style={o.id === 'ur' ? { fontFamily: 'var(--font-urdu)' } : undefined}>
              {o.sample}
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-bold" style={o.id === 'ur' ? { fontFamily: 'var(--font-urdu)' } : undefined}>{o.native}</span>
              {o.id === 'ur' && <span className="block text-sm text-muted" lang="en" dir="ltr">{o.latin}</span>}
            </span>
            {selected && <LuCircleCheck aria-hidden="true" className="text-3xl text-brand-800" />}
          </button>
        );
      })}
    </div>
  );
}
