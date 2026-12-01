// Loading, notice, empty and error states.
import type { ReactNode } from 'react';
import { LuCircleAlert, LuInfo, LuLoaderCircle, LuTriangleAlert, LuFlaskConical } from 'react-icons/lu';

export function Spinner({ className = '' }: { className?: string }) {
  return <LuLoaderCircle aria-hidden="true" className={`animate-spin-slow ${className}`} />;
}

export function Loading({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex items-center justify-center gap-3 py-10 text-muted ${className}`}>
      <Spinner className="text-2xl text-brand-600" />
      <span className="font-medium">{label}</span>
    </div>
  );
}

type Tone = 'info' | 'warning' | 'error' | 'demo';

const TONES: Record<Tone, { box: string; icon: ReactNode }> = {
  info: { box: 'bg-brand-100 text-brand-900 border-brand-500/30', icon: <LuInfo /> },
  warning: { box: 'bg-amber-50 text-amber-900 border-amber-500/50', icon: <LuTriangleAlert /> },
  error: { box: 'bg-danger-50 text-danger border-danger/30', icon: <LuCircleAlert /> },
  demo: { box: 'bg-[#EEF2FF] text-[#2F3A8F] border-[#2F3A8F]/25', icon: <LuFlaskConical /> },
};

/** A text + icon notice. Tone is never conveyed by colour alone: an icon and wording are always present. */
export function Notice({
  tone = 'info',
  title,
  children,
  action,
  role,
  className = '',
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  role?: 'status' | 'alert';
  className?: string;
}) {
  const t = TONES[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-2xl border p-3.5 ${t.box} ${className}`}>
      <span aria-hidden="true" className="mt-0.5 shrink-0 text-xl">{t.icon}</span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-[0.95rem]">{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ illustration, title, body, action }: { illustration: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div aria-hidden="true" className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-5xl text-brand-800">
        {illustration}
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1.5 max-w-xs text-muted">{body}</p>
      {action && <div className="mt-5 w-full max-w-xs">{action}</div>}
    </div>
  );
}
