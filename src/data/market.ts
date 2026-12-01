// DEMONSTRATION market-price dataset. Values are illustrative only and are
// NOT current or verified prices. Real rates: AMIS Punjab (see sources).
import type { CropId, Localized, MarketPrice } from '../types';

export const MARKET_DATASET_DATE = '2026-11-30';
export const MARKET_SOURCE = 'FasalDoc sample dataset (illustrative, not live)';

const PER_40KG: Localized = { en: '40 kg (maund)', ur: '۴۰ کلو (من)' };

const V: Record<CropId, Localized> = {
  wheat: { en: 'Wheat grain', ur: 'گندم کا دانہ' },
  rice: { en: 'Paddy, Basmati', ur: 'دھان، باسمتی' },
  cotton: { en: 'Seed cotton (phutti)', ur: 'پھٹی' },
  sugarcane: { en: 'Sugarcane', ur: 'گنا' },
};

// [crop, market, min, max]
const ROWS: [CropId, string, number, number][] = [
  ['wheat', 'lahore', 2950, 3150], ['wheat', 'multan', 2850, 3050], ['wheat', 'faisalabad', 2900, 3100],
  ['wheat', 'sahiwal', 2880, 3080], ['wheat', 'bahawalpur', 2820, 3000], ['wheat', 'larkana', 2780, 2980],
  ['rice', 'lahore', 4300, 4900], ['rice', 'faisalabad', 4150, 4700], ['rice', 'sahiwal', 4100, 4600], ['rice', 'larkana', 3600, 4100],
  ['cotton', 'multan', 7600, 8400], ['cotton', 'bahawalpur', 7450, 8250], ['cotton', 'sahiwal', 7500, 8300], ['cotton', 'larkana', 7300, 8100],
  ['sugarcane', 'faisalabad', 415, 450], ['sugarcane', 'sahiwal', 410, 445], ['sugarcane', 'multan', 405, 440],
  ['sugarcane', 'larkana', 390, 425], ['sugarcane', 'bahawalpur', 400, 435],
];

export const SAMPLE_PRICES: MarketPrice[] = ROWS.map(([cropId, market, minPrice, maxPrice]) => ({
  id: `${cropId}-${market}`,
  cropId,
  market,
  variety: V[cropId],
  minPrice,
  maxPrice,
  currency: 'PKR',
  unit: PER_40KG,
  updatedAt: MARKET_DATASET_DATE,
  source: MARKET_SOURCE,
  isDemo: true,
}));

export type MarketSort = 'priceHigh' | 'priceLow' | 'market';

/** Pure filter + sort used by the screen and unit tests. */
export function filterPrices(
  rows: MarketPrice[],
  opts: { crop?: CropId | 'all'; market?: string | 'all'; sort?: MarketSort; marketName?: (id: string) => string },
): MarketPrice[] {
  const name = opts.marketName ?? ((id: string) => id);
  const out = rows.filter(
    (r) => (!opts.crop || opts.crop === 'all' || r.cropId === opts.crop) && (!opts.market || opts.market === 'all' || r.market === opts.market),
  );
  const mid = (r: MarketPrice) => (r.minPrice + r.maxPrice) / 2;
  switch (opts.sort ?? 'priceHigh') {
    case 'priceHigh':
      return out.sort((a, b) => mid(b) - mid(a));
    case 'priceLow':
      return out.sort((a, b) => mid(a) - mid(b));
    case 'market':
      return out.sort((a, b) => name(a.market).localeCompare(name(b.market)));
  }
}

export const MARKET_IDS = Array.from(new Set(ROWS.map((r) => r[1])));

/** Simulates an async source so loading/error states are real UI states. */
export async function loadMarketPrices(): Promise<MarketPrice[]> {
  await new Promise((r) => setTimeout(r, 350));
  return SAMPLE_PRICES;
}
