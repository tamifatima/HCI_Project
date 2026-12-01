import type { ReactNode } from 'react';
import { Link } from '../utils/router';

/** Home-screen tool tile: large icon + label. */
export function FeatureCard({ to, icon, label, tint }: { to: string; icon: ReactNode; label: string; tint: string }) {
  return (
    <Link to={to} className="card flex min-h-[7.25rem] flex-col justify-between p-4 hover:border-brand-500/50">
      <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${tint}`}>
        {icon}
      </span>
      <span className="mt-3 text-[1.05rem] font-semibold leading-tight ur-tight">{label}</span>
    </Link>
  );
}
