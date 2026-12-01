import { LuCircleCheck, LuCircleX, LuFlaskConical, LuHourglass, LuLoaderCircle } from 'react-icons/lu';
import type { AssessmentStatus } from '../types';
import { useApp } from '../context/AppContext';

const STYLE: Record<AssessmentStatus, { cls: string; icon: typeof LuHourglass }> = {
  pending: { cls: 'bg-amber-50 text-amber-900 border-amber-500/50', icon: LuHourglass },
  processing: { cls: 'bg-brand-100 text-brand-900 border-brand-500/40', icon: LuLoaderCircle },
  completed: { cls: 'bg-brand-100 text-brand-900 border-brand-500/40', icon: LuCircleCheck },
  failed: { cls: 'bg-danger-50 text-danger border-danger/30', icon: LuCircleX },
  demo: { cls: 'bg-[#EEF2FF] text-[#2F3A8F] border-[#2F3A8F]/25', icon: LuFlaskConical },
};

/** Status is shown with an icon and a word, never by colour alone. */
export function StatusBadge({ status }: { status: AssessmentStatus }) {
  const { t } = useApp();
  const s = STYLE[status];
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-sm font-semibold ${s.cls}`}>
      <Icon aria-hidden="true" />
      {t(`history.status.${status}`)}
    </span>
  );
}
