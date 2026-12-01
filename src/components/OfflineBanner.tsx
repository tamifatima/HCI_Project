import { useEffect, useRef, useState } from 'react';
import { LuWifi, LuWifiOff } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { Link } from '../utils/router';

/** Persistent offline banner plus a brief "back online" confirmation. */
export function OfflineBanner() {
  const { online, t } = useApp();
  const [showBack, setShowBack] = useState(false);
  const wasOffline = useRef(!online);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setShowBack(false);
      return;
    }
    if (wasOffline.current) {
      wasOffline.current = false;
      setShowBack(true);
      const id = window.setTimeout(() => setShowBack(false), 3000);
      return () => window.clearTimeout(id);
    }
  }, [online]);

  if (online && !showBack) return null;
  return (
    <div role="status" aria-live="polite" className={`mb-3 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[0.95rem] ${online ? 'bg-brand-100 text-brand-900' : 'bg-ink text-white'}`}>
      <span aria-hidden="true" className="text-xl">{online ? <LuWifi /> : <LuWifiOff />}</span>
      <span className="flex-1">{online ? t('offline.backOnline') : t('offline.banner')}</span>
      {!online && (
        <Link to="/offline" className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold underline underline-offset-2">
          {t('offline.viewCenter')}
        </Link>
      )}
    </div>
  );
}
