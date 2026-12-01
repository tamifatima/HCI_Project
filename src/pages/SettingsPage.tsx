import { useEffect, useState } from 'react';
import { LuChevronRight, LuCircleHelp, LuDatabase, LuInfo, LuLanguages, LuLock, LuMapPin, LuTrash2, LuType, LuVolume2 } from 'react-icons/lu';
import type { ReactNode } from 'react';
import type { TextSize } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CITIES } from '../data/cities';
import { clearHistory, listAdvice, listAssessments } from '../services/db';
import { useDbQuery } from '../hooks/useDbQuery';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/PageHeader';
import { messages } from '../locales';

export const APP_VERSION = '1.0.0';

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3 p-4">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xl text-brand-800">{icon}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function NavRow({ icon, label, to }: { icon: ReactNode; label: string; to: string }) {
  const { navigate } = useRouter();
  return (
    <button type="button" onClick={() => navigate(to)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start hover:bg-brand-50">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xl text-brand-800">{icon}</span>
      <span className="flex-1 font-semibold">{label}</span>
      <LuChevronRight aria-hidden="true" className="text-xl text-muted rtl:-scale-x-100" />
    </button>
  );
}

export function SettingsPage() {
  const { t, prefs, setPrefs, lang, showToast } = useApp();
  const [confirm, setConfirm] = useState(false);
  const [usageMb, setUsageMb] = useState<string>('–');
  const { data: count } = useDbQuery(async () => (await listAssessments()).length + (await listAdvice()).length, []);

  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => setUsageMb(((e.usage ?? 0) / 1048576).toFixed(1))).catch(() => {});
  }, [count]);

  const sizes: { id: TextSize; key: string; sample: string }[] = [
    { id: 'normal', key: 'settings.sizeNormal', sample: 'text-base' },
    { id: 'large', key: 'settings.sizeLarge', sample: 'text-lg' },
    { id: 'xlarge', key: 'settings.sizeXLarge', sample: 'text-xl' },
  ];

  return (
    <div className="space-y-4">
      <header className="pt-3">
        <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
      </header>

      <div className="card divide-y divide-line">
        <Row icon={<LuLanguages />}>
          <p id="set-lang" className="mb-2 font-semibold">{t('settings.language')}</p>
          <div role="radiogroup" aria-labelledby="set-lang" className="grid grid-cols-2 gap-2">
            {(['en', 'ur'] as const).map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={lang === l}
                lang={l}
                onClick={() => setPrefs({ language: l })}
                className={`min-h-12 rounded-xl border-2 font-semibold ${lang === l ? 'border-brand-800 bg-brand-50 text-brand-900' : 'border-line bg-white'}`}
                style={l === 'ur' ? { fontFamily: 'var(--font-urdu)' } : undefined}
              >
                {l === 'en' ? 'English' : 'اردو'}
              </button>
            ))}
          </div>
        </Row>

        <Row icon={<LuVolume2 />}>
          <div className="flex items-center gap-3">
            <label htmlFor="set-audio" className="flex-1 font-semibold">{t('settings.audio')}</label>
            <button
              id="set-audio"
              type="button"
              role="switch"
              aria-checked={prefs.audioEnabled}
              onClick={() => setPrefs({ audioEnabled: !prefs.audioEnabled })}
              className={`relative inline-flex h-11 w-[4.5rem] shrink-0 items-center rounded-full border-2 px-1 ${prefs.audioEnabled ? 'border-brand-800 bg-brand-800' : 'border-line bg-line'}`}
            >
              <span className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-[0.65rem] font-bold text-ink shadow transition-transform ${prefs.audioEnabled ? 'translate-x-7 rtl:-translate-x-7' : ''}`}>
                {prefs.audioEnabled ? t('common.on') : t('common.off')}
              </span>
            </button>
          </div>
          <p className="mt-1 text-sm text-muted">{t('settings.audioHint')}</p>
        </Row>

        <Row icon={<LuType />}>
          <p id="set-size" className="mb-2 font-semibold">{t('settings.textSize')}</p>
          <div role="radiogroup" aria-labelledby="set-size" className="grid grid-cols-3 gap-2">
            {sizes.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={prefs.textSize === s.id}
                onClick={() => setPrefs({ textSize: s.id })}
                className={`min-h-12 rounded-xl border-2 px-1 font-semibold ${s.sample} ${prefs.textSize === s.id ? 'border-brand-800 bg-brand-50 text-brand-900' : 'border-line bg-white'}`}
              >
                {t(s.key)}
              </button>
            ))}
          </div>
        </Row>

        <Row icon={<LuMapPin />}>
          <label htmlFor="set-loc" className="mb-2 block font-semibold">{t('settings.location')}</label>
          <select id="set-loc" value={prefs.location === 'current' ? 'multan' : prefs.location} onChange={(e) => setPrefs({ location: e.target.value })} className="min-h-12 w-full rounded-xl border border-line bg-white px-3">
            {CITIES.map((c) => <option key={c.id} value={c.id}>{t(`cities.${c.id}`)}</option>)}
          </select>
        </Row>

        <Row icon={<LuDatabase />}>
          <p className="font-semibold">{t('settings.storage')}</p>
          <p className="num text-muted">{t('settings.storageUsed', { records: count ?? 0, mb: usageMb })}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <OfflineLink />
            <Button variant="outline" className="text-danger" icon={<LuTrash2 />} onClick={() => setConfirm(true)}>{t('settings.clearHistory')}</Button>
          </div>
        </Row>
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        <NavRow icon={<LuInfo />} label={t('settings.about')} to="/info/about" />
        <NavRow icon={<LuLock />} label={t('settings.privacy')} to="/info/privacy" />
        <NavRow icon={<LuCircleHelp />} label={t('settings.help')} to="/info/help" />
      </div>
      <p className="num text-center text-sm text-muted">{t('settings.version', { v: APP_VERSION })}</p>

      <ConfirmDialog
        open={confirm}
        title={t('settings.clearTitle')}
        body={t('settings.clearBody')}
        confirmLabel={t('settings.clearHistory')}
        cancelLabel={t('common.cancel')}
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          setConfirm(false);
          await clearHistory();
          showToast(t('settings.cleared'));
        }}
      />
    </div>
  );
}

function OfflineLink() {
  const { t } = useApp();
  const { navigate } = useRouter();
  return <Button variant="secondary" onClick={() => navigate('/offline')}>{t('settings.openOffline')}</Button>;
}

export function InfoPage({ topic }: { topic: string }) {
  const { t, lang } = useApp();
  const { navigate } = useRouter();
  const key: 'about' | 'privacy' | 'help' = topic === 'privacy' ? 'privacy' : topic === 'help' ? 'help' : 'about';
  const paras = messages[lang].info[`${key}Body`];
  return (
    <div className="space-y-4">
      <PageHeader title={t(`settings.${key}`)} backTo="/settings" />
      <div className="card space-y-3 p-5">
        {paras.map((p, i) => (
          <p key={i} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
            <span>{p}</span>
          </p>
        ))}
      </div>
      <Button variant="outline" block onClick={() => navigate('/home')}>{t('common.backHome')}</Button>
    </div>
  );
}
