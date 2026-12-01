import { useEffect, type ReactNode } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { RouterProvider, matchPath, useRouter } from './utils/router';
import { AppLayout } from './layouts/AppLayout';
import { syncPending } from './services/assessments';
import { SplashPage } from './pages/SplashPage';
import { LanguagePage } from './pages/LanguagePage';
import { HomePage } from './pages/HomePage';
import { CropSelectPage } from './pages/CropSelectPage';
import { CapturePage } from './pages/CapturePage';
import { DemoCasesPage } from './pages/DemoCasesPage';
import { ResultPage } from './pages/ResultPage';
import { TreatmentPage } from './pages/TreatmentPage';
import { PreventionPage } from './pages/PreventionPage';
import { VoicePage } from './pages/VoicePage';
import { WeatherPage } from './pages/WeatherPage';
import { MarketPage } from './pages/MarketPage';
import { CalendarActivityPage, CalendarPage } from './pages/CalendarPage';
import { HistoryPage } from './pages/HistoryPage';
import { GuideCropPage, GuidePage } from './pages/GuidePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OfflineCenterPage } from './pages/OfflineCenterPage';
import { InfoPage, SettingsPage } from './pages/SettingsPage';

type Route = { path: string; render: (p: Record<string, string>) => ReactNode; chrome?: boolean };

// Order matters: more specific patterns first.
export const ROUTES: Route[] = [
  { path: '/', render: () => <SplashPage />, chrome: false },
  { path: '/language', render: () => <LanguagePage /> },
  { path: '/home', render: () => <HomePage /> },
  { path: '/crops', render: () => <CropSelectPage /> },
  { path: '/capture', render: () => <CapturePage /> },
  { path: '/demo', render: () => <DemoCasesPage /> },
  { path: '/result/demo/:condition', render: (p) => <ResultPage demoConditionId={p.condition} /> },
  { path: '/result/:id', render: (p) => <ResultPage id={p.id} /> },
  { path: '/treatment/:condition', render: (p) => <TreatmentPage conditionId={p.condition} /> },
  { path: '/prevention/:crop', render: (p) => <PreventionPage cropId={p.crop} /> },
  { path: '/voice', render: () => <VoicePage /> },
  { path: '/weather', render: () => <WeatherPage /> },
  { path: '/market', render: () => <MarketPage /> },
  { path: '/calendar', render: () => <CalendarPage /> },
  { path: '/calendar/:crop/:stage', render: (p) => <CalendarActivityPage cropId={p.crop} stage={p.stage} /> },
  { path: '/history', render: () => <HistoryPage /> },
  { path: '/guide', render: () => <GuidePage /> },
  { path: '/guide/:crop', render: (p) => <GuideCropPage cropId={p.crop} /> },
  { path: '/notifications', render: () => <NotificationsPage /> },
  { path: '/offline', render: () => <OfflineCenterPage /> },
  { path: '/settings', render: () => <SettingsPage /> },
  { path: '/info/:topic', render: (p) => <InfoPage topic={p.topic} /> },
];

function Routes() {
  const { path, navigate } = useRouter();
  const { prefs, online } = useApp();

  // First-time users must choose a language before using the app.
  useEffect(() => {
    if (!prefs.onboarded && path !== '/' && path !== '/language') navigate('/language', { replace: true });
  }, [prefs.onboarded, path, navigate]);

  // Retry queued photo requests whenever connectivity returns.
  useEffect(() => {
    if (online) syncPending().catch(() => {});
  }, [online]);

  for (const r of ROUTES) {
    const m = matchPath(r.path, path);
    if (m) {
      const showNav = r.chrome !== false && !(path === '/language' && !prefs.onboarded);
      return (
        <AppLayout showNav={showNav} key={path}>
          {r.render(m.params)}
        </AppLayout>
      );
    }
  }
  return (
    <AppLayout showNav>
      <HomePage />
    </AppLayout>
  );
}

export function App() {
  return (
    <AppProvider>
      <RouterProvider>
        <Routes />
      </RouterProvider>
    </AppProvider>
  );
}
