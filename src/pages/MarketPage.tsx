import { useEffect, useMemo, useState } from 'react';
import { LuRefreshCw, LuSearchX, LuStore, LuWifiOff } from 'react-icons/lu';
import type { CropId, MarketPrice } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CROPS, getCrop, isCropId } from '../data/crops';
import { filterPrices, loadMarketPrices, MARKET_DATASET_DATE, MARKET_IDS, type MarketSort } from '../data/market';
import { SRC } from '../data/sources';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Loading, Notice } from '../components/ui/Feedback';
import { SourceList } from '../components/SourceList';

type MarketState = 'loading' | 'results' | 'empty' | 'error';

export function MarketPage() {
  const { t, l, online, formatDate } = useApp();
  const { query } = useRouter();
  const initialCrop = query.get('crop');
  const [crop, setCrop] = useState<CropId | 'all'>(isCropId(initialCrop) ? initialCrop : 'all');
  const [market, setMarket] = useState<string>('all');
  const [sort, setSort] = useState<MarketSort>('priceHigh');
  const [rows, setRows] = useState<MarketPrice[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    setFailed(false);
    setRows(null);
    loadMarketPrices().then(setRows).catch(() => setFailed(true));
  };
  useEffect(load, []);

  const filtered = useMemo(
    () => (rows ? filterPrices(rows, { crop, market, sort, marketName: (id) => t(`cities.${id}`) }) : []),
    [rows, crop, market, sort, t],
  );
  const state: MarketState = failed ? 'error' : !rows ? 'loading' : filtered.length ? 'results' : 'empty';
  const fmt = (n: number) => n.toLocaleString('en-PK');

  return (
    <div className="space-y-4">
      <PageHeader title={t('market.title')} backTo="/home" />

      {/* Sample-data mode is always announced: these are not real prices. */}
      <Notice tone="warning" role="note" title={t('common.sampleBadge')}>{t('market.sampleBanner')}</Notice>
      {!online && <Notice tone="info" role="status"><span className="flex items-center gap-1.5"><LuWifiOff aria-hidden="true" />{t('market.offline')}</span></Notice>}

      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-1 font-semibold">{t('market.crop')}</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {(['all', ...CROPS.map((c) => c.id)] as const).map((id) => {
            const active = crop === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setCrop(id)}
                className={`min-h-11 shrink-0 rounded-full border px-4 font-semibold ${active ? 'border-brand-800 bg-brand-800 text-white' : 'border-line bg-white text-ink hover:bg-brand-50'}`}
              >
                {id === 'all' ? t('market.allCrops') : l(getCrop(id)!.localizedName)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="mk-market" className="mb-1 block font-semibold">{t('market.market')}</label>
          <select id="mk-market" value={market} onChange={(e) => setMarket(e.target.value)} className="min-h-12 w-full rounded-xl border border-line bg-white px-3">
            <option value="all">{t('market.allMarkets')}</option>
            {MARKET_IDS.map((id) => <option key={id} value={id}>{t(`cities.${id}`)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="mk-sort" className="mb-1 block font-semibold">{t('market.sort')}</label>
          <select id="mk-sort" value={sort} onChange={(e) => setSort(e.target.value as MarketSort)} className="min-h-12 w-full rounded-xl border border-line bg-white px-3">
            <option value="priceHigh">{t('market.sortPriceHigh')}</option>
            <option value="priceLow">{t('market.sortPriceLow')}</option>
            <option value="market">{t('market.sortMarket')}</option>
          </select>
        </div>
      </div>

      {state === 'loading' && <Loading label={t('market.loading')} />}
      {state === 'error' && (
        <Notice tone="error" role="alert" action={<Button variant="outline" icon={<LuRefreshCw />} onClick={load}>{t('common.retry')}</Button>}>{t('market.error')}</Notice>
      )}
      {state === 'empty' && (
        <div className="card flex flex-col items-center p-6 text-center" role="status">
          <LuSearchX aria-hidden="true" className="text-4xl text-muted" />
          <p className="mt-2 font-semibold">{t('market.noResults')}</p>
          <Button variant="secondary" className="mt-3" onClick={() => { setCrop('all'); setMarket('all'); }}>{t('market.clearFilters')}</Button>
        </div>
      )}
      {state === 'results' && (
        <section aria-label={t('market.title')}>
          <p className="mb-2 text-sm text-muted" role="status">{t('market.count', { count: filtered.length })}</p>
          <ul className="grid gap-3">
            {filtered.map((r) => {
              const c = getCrop(r.cropId)!;
              return (
                <li key={r.id} className="card flex items-center gap-3 p-3.5">
                  <img src={c.image} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-brand-50 object-contain p-1" />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold leading-snug">{l(c.localizedName)}</p>
                    <p className="text-sm text-muted">{l(r.variety)}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-sm"><LuStore aria-hidden="true" className="text-brand-800" />{t(`cities.${r.market}`)}</p>
                  </div>
                  <div className="text-end">
                    <p className="text-xs text-muted">{t('market.range')}</p>
                    <p className="num font-bold text-brand-900" dir="ltr">Rs {fmt(r.minPrice)}–{fmt(r.maxPrice)}</p>
                    <p className="text-xs text-muted">{t('market.per', { unit: l(r.unit) })}</p>
                    <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('common.sampleBadge')}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="text-sm text-muted">
        {t('common.source')}: {t('market.datasetName')} · {t('common.lastUpdated')}: <span className="num">{formatDate(MARKET_DATASET_DATE + 'T00:00:00', { dateStyle: 'medium' })}</span>
      </p>
      <SourceList sources={[SRC.amis]} />
    </div>
  );
}
