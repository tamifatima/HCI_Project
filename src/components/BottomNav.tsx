import { LuBookOpen, LuHistory, LuHouse, LuSettings } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../utils/router';

const TABS = [
  { to: '/home', key: 'nav.home', icon: LuHouse, match: ['/home', '/crops', '/capture', '/demo', '/result', '/treatment', '/prevention', '/voice', '/weather', '/market', '/calendar', '/notifications'] },
  { to: '/history', key: 'nav.history', icon: LuHistory, match: ['/history'] },
  { to: '/guide', key: 'nav.guide', icon: LuBookOpen, match: ['/guide'] },
  { to: '/settings', key: 'nav.settings', icon: LuSettings, match: ['/settings', '/info', '/offline', '/language'] },
];

export function BottomNav() {
  const { t } = useApp();
  const { path } = useRouter();
  return (
    <nav aria-label={t('nav.label')} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {TABS.map((tab) => {
          const active = tab.match.some((m) => path === m || path.startsWith(m + '/'));
          const Icon = tab.icon;
          return (
            <li key={tab.to}>
              <Link
                to={tab.to}
                replace={false}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.8rem] font-medium ${active ? 'text-brand-800' : 'text-muted hover:text-ink'}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-14 items-center justify-center rounded-full text-[1.35rem] ${active ? 'bg-brand-100' : ''}`}
                >
                  <Icon />
                </span>
                <span className={active ? 'font-semibold' : ''}>{t(tab.key)}</span>
                {active && <span className="sr-only">({t('common.selected')})</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
