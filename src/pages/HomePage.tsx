import { LuBell, LuCalendarDays, LuCamera, LuChartLine, LuChevronRight, LuCircleCheck, LuCloudSun, LuLanguages, LuMic } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../utils/router';
import { Logo } from '../components/Brand';
import { IconButton } from '../components/ui/Button';
import { FeatureCard } from '../components/FeatureCard';
import { SunCloudArt } from '../components/WeatherIcon';
import { Spinner } from '../components/ui/Feedback';
import { useWeather } from '../hooks/useWeather';
import { useDbQuery } from '../hooks/useDbQuery';
import { listNotifications } from '../services/db';
import { evaluatePrecautions, weatherCodeKey } from '../services/weather';
import { tipForMonth } from '../data/guide';
import { translate } from '../locales';

function LanguageToggle() {
  const { lang, setPrefs, t, showToast } = useApp();
  const next = lang === 'en' ? 'ur' : 'en';
  return (
    <button
      type="button"
      onClick={() => {
        setPrefs({ language: next });
        // Message in the NEW language with an Undo, so a mistaken tap is easy to reverse.
        showToast(translate(next, 'language.changedTo'), { label: translate(next, 'common.undo'), onAction: () => setPrefs({ language: lang }) });
      }}
      aria-label={t('language.switchTo')}
      title={t('language.switchTo')}
      className="inline-flex h-11 items-center gap-1.5 rounded-xl px-2.5 font-semibold text-brand-800 hover:bg-brand-50"
    >
      <LuLanguages aria-hidden="true" className="text-[1.35rem]" />
      <span lang={next} style={next === 'ur' ? { fontFamily: 'var(--font-urdu)' } : undefined}>{next === 'ur' ? 'اردو' : 'English'}</span>
    </button>
  );
}

function WeatherPreview() {
  const { prefs, online, t } = useApp();
  const { state, weather, reload } = useWeather(prefs.location, online);
  const city = t(`cities.${prefs.location}`);
  const precautions = weather ? evaluatePrecautions(weather.forecast) : [];
  const busy = state === 'loading' && !weather;

  if (!weather) {
    return (
      <button type="button" onClick={() => (busy ? undefined : reload())} className="card flex min-h-28 w-full items-center gap-3 bg-brand-100/70 p-4 text-start">
        {busy ? <Spinner className="text-2xl text-brand-600" /> : <LuCloudSun aria-hidden="true" className="text-3xl text-brand-800" />}
        <span className="flex-1 font-medium">{busy ? t('home.weatherLoading') : t('home.weatherUnavailable')}</span>
      </button>
    );
  }
  return (
    <Link to="/weather" ariaLabel={`${t('home.weatherOpen')}: ${city}, ${Math.round(weather.temperature)}°C, ${t(`wcode.${weatherCodeKey(weather.weatherCode)}`)}`} className="card block border-brand-500/20 bg-brand-100/70 p-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-muted">{t('home.weatherTitle', { city })}</p>
          <p className="num mt-1 text-[2.4rem] leading-none font-bold text-brand-800" dir="ltr">{Math.round(weather.temperature)}°C</p>
          <p className="mt-1.5 text-lg">{t(`wcode.${weatherCodeKey(weather.weatherCode)}`)}</p>
        </div>
        <SunCloudArt code={weather.weatherCode} />
      </div>
      <div className="mt-2 flex items-center gap-3 text-[0.95rem] text-muted">
        <span>{t('home.rain')}: <span className="num">{weather.rainProbability ?? 0}%</span></span>
        <span aria-hidden="true">·</span>
        <span>{t('home.humidity')}: <span className="num">{weather.humidity}%</span></span>
        <LuChevronRight aria-hidden="true" className="ms-auto text-xl text-ink rtl:-scale-x-100" />
      </div>
      {precautions.length > 0 && (
        <p className="mt-2 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-900">
          ⚠ {t(`weather.${precautions[0].type}Title`)}
        </p>
      )}
    </Link>
  );
}

export function HomePage() {
  const { t, l } = useApp();
  const { navigate } = useRouter();
  const { data: notes } = useDbQuery(listNotifications, []);
  const unread = (notes ?? []).filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between pt-2">
        <Logo name={t('app.name')} />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <IconButton
            label={unread ? `${t('home.notifications')} (${t('home.unread', { count: unread })})` : t('home.notifications')}
            badge={unread}
            onClick={() => navigate('/notifications')}
          >
            <LuBell />
          </IconButton>
        </div>
      </header>

      <div>
        <h1 className="text-[1.6rem] font-bold leading-tight">{t('home.greeting')}</h1>
        <p className="mt-1 text-muted">{t('home.subGreeting')}</p>
      </div>

      <WeatherPreview />

      <section aria-labelledby="scan-title" className="overflow-hidden rounded-[22px] bg-brand-800 p-5 text-white shadow-[var(--shadow-card)]">
        <div className="flex items-stretch gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 id="scan-title" className="text-[1.45rem] font-bold leading-tight">{t('home.scanTitle')}</h2>
            <p className="mt-1.5 text-white/90">{t('home.scanBody')}</p>
            <button
              type="button"
              onClick={() => navigate('/crops')}
              className="mt-4 inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-semibold text-brand-800 hover:bg-brand-50"
            >
              <LuCamera aria-hidden="true" className="text-xl" />
              {t('home.scanButton')}
            </button>
          </div>
          <img src="./images/hero-leaf.svg" alt="" className="w-[38%] max-w-[150px] self-center rounded-2xl bg-white/95 p-2" />
        </div>
      </section>

      <section aria-labelledby="tools-title">
        <h2 id="tools-title" className="mb-3 text-xl font-bold">{t('home.toolsTitle')}</h2>
        <div className="grid grid-cols-2 gap-3">
          <FeatureCard to="/voice" icon={<LuMic />} label={t('home.askVoice')} tint="bg-brand-100 text-brand-800" />
          <FeatureCard to="/weather" icon={<LuCloudSun />} label={t('home.weather')} tint="bg-amber-50 text-[#B26A00]" />
          <FeatureCard to="/market" icon={<LuChartLine />} label={t('home.market')} tint="bg-brand-100 text-brand-800" />
          <FeatureCard to="/calendar" icon={<LuCalendarDays />} label={t('home.calendar')} tint="bg-[#EEF1EC] text-ink" />
        </div>
      </section>

      <aside className="flex gap-3 rounded-2xl border border-brand-500/25 bg-brand-100/70 p-4" aria-labelledby="tip-title">
        <LuCircleCheck aria-hidden="true" className="mt-0.5 shrink-0 text-xl text-brand-800" />
        <div>
          <h2 id="tip-title" className="font-bold text-brand-900">{t('home.tipTitle')}</h2>
          <p className="text-[0.95rem]">{l(tipForMonth(new Date().getMonth()))}</p>
        </div>
      </aside>
    </div>
  );
}
