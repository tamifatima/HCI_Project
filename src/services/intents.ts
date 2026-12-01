// Structured intent-based answering for the voice assistant. Recognises a
// small set of farming intents in English, Urdu script and Roman Urdu.
// It is deliberately limited and never claims to be an unrestricted expert.
import type { CropId, Language, Localized, Weather } from '../types';
import { GUIDES, CROP_PREVENTION } from '../data/guide';
import { conditionsForCrop } from '../data/conditions';
import { calendarFor } from '../data/calendar';
import { SAMPLE_PRICES, filterPrices } from '../data/market';
import { getCrop } from '../data/crops';
import { pick, translate } from '../locales';
import { weatherCodeKey } from './weather';

export type Intent = 'irrigation' | 'weather' | 'market' | 'disease' | 'calendar' | 'greeting' | 'unknown';

const KEYWORDS: Record<Exclude<Intent, 'unknown'>, string[]> = {
  market: ['price', 'rate', 'market', 'mandi', 'sell', 'cost', 'ریٹ', 'قیمت', 'نرخ', 'منڈی', 'بھاؤ', 'qeemat', 'qimat', 'bhao', 'bhaav'],
  weather: ['weather', 'rain', 'temperature', 'forecast', 'hot', 'cold', 'wind', 'موسم', 'بارش', 'درجہ حرارت', 'گرمی', 'سردی', 'ہوا', 'mausam', 'barish', 'baarish'],
  irrigation: ['irrigat', 'water', 'watering', 'پانی', 'آبپاشی', 'سیراب', 'pani', 'paani', 'abpashi'],
  calendar: ['sow', 'sowing', 'plant', 'planting', 'harvest', 'calendar', 'transplant', 'کاشت', 'بوائی', 'کٹائی', 'کیلنڈر', 'لگاؤں', 'kasht', 'bijai', 'katai'],
  disease: ['protect', 'disease', 'pest', 'spot', 'sick', 'insect', 'rust', 'curl', 'spray', 'whitefly', 'blight', 'rot', 'بچاؤ', 'بچاؤں', 'بیماری', 'کیڑا', 'کیڑے', 'دھبے', 'سپرے', 'حفاظت', 'کنگی', 'bimari', 'keera', 'bachao'],
  greeting: ['hello', 'salam', 'assalam', 'hi', 'سلام', 'السلام'],
};

const CROP_WORDS: Record<CropId, string[]> = {
  wheat: ['wheat', 'گندم', 'کنک', 'gandum', 'kanak'],
  rice: ['rice', 'paddy', 'چاول', 'دھان', 'chawal', 'dhan'],
  cotton: ['cotton', 'کپاس', 'پھٹی', 'kapas', 'phutti'],
  sugarcane: ['sugarcane', 'cane', 'گنا', 'گنے', 'ganna', 'kamad'],
};

const PRIORITY: Exclude<Intent, 'unknown'>[] = ['market', 'weather', 'irrigation', 'calendar', 'disease', 'greeting'];

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '') // strip Arabic-script diacritics
    .replace(/[?.!,؟،۔]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hits(text: string, words: string[]): number {
  // Short Latin words (e.g. "hi") must match whole words; others match as substrings.
  return words.reduce((n, w) => {
    if (/^[a-z]{1,3}$/.test(w)) return n + (new RegExp(`\\b${w}\\b`).test(text) ? 1 : 0);
    return n + (text.includes(w) ? 1 : 0);
  }, 0);
}

export function detectIntent(raw: string): { intent: Intent; crop?: CropId } {
  const text = normalize(raw);
  let crop: CropId | undefined;
  for (const [id, words] of Object.entries(CROP_WORDS) as [CropId, string[]][]) {
    if (hits(text, words) > 0) {
      crop = id;
      break;
    }
  }
  let best: Intent = 'unknown';
  let bestScore = 0;
  for (const intent of PRIORITY) {
    const score = hits(text, KEYWORDS[intent]);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  // A crop on its own ("cotton?") is treated as a request for its guidance.
  if (best === 'unknown' && crop) best = 'disease';
  return { intent: best, crop };
}

export interface Answer {
  intent: Intent;
  crop?: CropId;
  text: Localized;
  link?: { to: string; screen: Localized };
  isSample?: boolean;
}

function both(fn: (lang: Language) => string): Localized {
  return { en: fn('en'), ur: fn('ur') };
}

const SCREEN = {
  weather: both((l) => translate(l, 'home.weather')),
  market: both((l) => translate(l, 'home.market')),
  calendar: both((l) => translate(l, 'home.calendar')),
  guide: both((l) => translate(l, 'guide.title')),
};

export interface AnswerContext {
  weather?: Weather | null;
  cityName?: Localized;
}

export function answerQuestion(raw: string, ctx: AnswerContext = {}): Answer {
  const { intent, crop } = detectIntent(raw);
  const cropName = (l: Language) => (crop ? pick(getCrop(crop)!.localizedName, l) : '');

  switch (intent) {
    case 'irrigation': {
      if (!crop) {
        return {
          intent,
          text: {
            en: 'Irrigation timing depends on the crop, its growth stage, soil moisture, weather and local conditions. Tell me the crop — for example “When should I irrigate wheat?” — and check the soil before watering.',
            ur: 'آبپاشی کا وقت فصل، اس کے مرحلے، زمین کی نمی، موسم اور مقامی حالات پر منحصر ہے۔ فصل کا نام بتائیں — مثلاً “گندم کو پانی کب دوں؟” — اور پانی دینے سے پہلے زمین چیک کریں۔',
          },
          link: { to: '/calendar', screen: SCREEN.calendar },
        };
      }
      const g = GUIDES[crop];
      return {
        intent,
        crop,
        text: both((l) =>
          [
            l === 'en' ? `${cropName(l)} irrigation:` : `${cropName(l)} کی آبپاشی:`,
            ...g.irrigation.map((x) => pick(x, l)),
            l === 'en'
              ? 'Before irrigating, check soil moisture and the weather forecast. Confirm local timing with your extension worker.'
              : 'پانی دینے سے پہلے زمین کی نمی اور موسم کی پیشگوئی دیکھیں۔ مقامی وقت کی تصدیق توسیعی کارکن سے کریں۔',
          ].join(' '),
        ),
        link: { to: `/calendar?crop=${crop}`, screen: SCREEN.calendar },
      };
    }
    case 'weather': {
      const w = ctx.weather;
      if (!w) {
        return {
          intent,
          text: {
            en: 'I do not have a saved forecast yet. Open the Weather screen to download today’s forecast.',
            ur: 'میرے پاس ابھی کوئی محفوظ پیشگوئی نہیں۔ آج کی پیشگوئی کے لیے موسم کی اسکرین کھولیں۔',
          },
          link: { to: '/weather', screen: SCREEN.weather },
        };
      }
      const key = weatherCodeKey(w.weatherCode);
      return {
        intent,
        text: both((l) => {
          const city = ctx.cityName ? pick(ctx.cityName, l) : w.location;
          const cond = translate(l, `wcode.${key}`);
          const rain = w.rainProbability ?? 0;
          return l === 'en'
            ? `${city}: ${Math.round(w.temperature)}°C, ${cond}. Rain chance ${rain}%, humidity ${w.humidity}%. Forecast from Open-Meteo.`
            : `${city}: ${Math.round(w.temperature)}°C، ${cond}۔ بارش کا امکان ${rain}%، نمی ${w.humidity}%۔ پیشگوئی: Open-Meteo۔`;
        }),
        link: { to: '/weather', screen: SCREEN.weather },
      };
    }
    case 'market': {
      const rows = filterPrices(SAMPLE_PRICES, { crop: crop ?? 'all', sort: 'priceHigh' }).slice(0, 3);
      return {
        intent,
        crop,
        isSample: true,
        text: both((l) => {
          const city = (id: string) => translate(l, `cities.${id}`);
          const lines = rows.map((r) => `${city(r.market)}: ${r.minPrice.toLocaleString('en')}–${r.maxPrice.toLocaleString('en')} PKR`);
          const unit = rows[0] ? pick(rows[0].unit, l) : '';
          return l === 'en'
            ? `SAMPLE data, not today’s prices. ${crop ? cropName(l) : 'Crops'} per ${unit} — ${lines.join('; ')}. Check AMIS Punjab or your mandi for current rates.`
            : `یہ نمونے کا ڈیٹا ہے، آج کے نرخ نہیں۔ ${crop ? cropName(l) : 'فصلیں'} فی ${unit} — ${lines.join('؛ ')}۔ موجودہ نرخ کے لیے AMIS پنجاب یا اپنی منڈی سے پوچھیں۔`;
        }),
        link: { to: crop ? `/market?crop=${crop}` : '/market', screen: SCREEN.market },
      };
    }
    case 'calendar': {
      if (!crop) {
        return {
          intent,
          text: {
            en: 'Tell me the crop — wheat, rice, cotton or sugarcane — and I will share its general sowing and harvest season.',
            ur: 'فصل کا نام بتائیں — گندم، چاول، کپاس یا گنا — میں اس کی کاشت اور کٹائی کا عمومی موسم بتاؤں گا۔',
          },
          link: { to: '/calendar', screen: SCREEN.calendar },
        };
      }
      const acts = calendarFor(crop);
      const sow = acts.find((a) => a.stage === 'sowing')!;
      const harvest = acts.find((a) => a.stage === 'harvesting')!;
      return {
        intent,
        crop,
        text: both((l) =>
          l === 'en'
            ? `${cropName(l)} sowing: ${pick(sow.season, l)}. ${pick(sow.description, l)} Harvest: ${pick(harvest.season, l)}. This is general guidance; confirm dates for your district.`
            : `${cropName(l)} کی کاشت: ${pick(sow.season, l)}۔ ${pick(sow.description, l)} کٹائی: ${pick(harvest.season, l)}۔ یہ عمومی رہنمائی ہے؛ اپنے ضلع کے لیے تاریخوں کی تصدیق کریں۔`,
        ),
        link: { to: `/calendar?crop=${crop}`, screen: SCREEN.calendar },
      };
    }
    case 'disease': {
      if (!crop) {
        return {
          intent,
          text: {
            en: 'Check your crop weekly, keep the field clean and show unusual spots to an extension worker. For a photo self-check, use “Scan your crop”. Which crop are you asking about?',
            ur: 'ہفتہ وار فصل چیک کریں، کھیت صاف رکھیں اور غیر معمولی دھبے توسیعی کارکن کو دکھائیں۔ تصویر سے خود جانچ کے لیے “اپنی فصل چیک کریں” استعمال کریں۔ آپ کس فصل کے بارے میں پوچھ رہے ہیں؟',
          },
          link: { to: '/guide', screen: SCREEN.guide },
        };
      }
      const names = conditionsForCrop(crop);
      return {
        intent,
        crop,
        text: both((l) =>
          [
            l === 'en' ? `To protect ${cropName(l)}:` : `${cropName(l)} کو بچانے کے لیے:`,
            ...CROP_PREVENTION[crop].map((x) => pick(x, l)),
            l === 'en'
              ? `Common problems to watch: ${names.map((c) => pick(c.name, l)).join(', ')}. Ask an extension worker before any spray.`
              : `عام مسائل جن پر نظر رکھیں: ${names.map((c) => pick(c.name, l)).join('، ')}۔ کسی بھی سپرے سے پہلے توسیعی کارکن سے پوچھیں۔`,
          ].join(' '),
        ),
        link: { to: `/guide/${crop}`, screen: SCREEN.guide },
      };
    }
    case 'greeting':
      return {
        intent,
        text: {
          en: 'Wa alaikum assalam! Ask me about irrigation, weather, market prices, crop problems or sowing time.',
          ur: 'وعلیکم السلام! مجھ سے آبپاشی، موسم، منڈی کے نرخ، فصل کے مسائل یا کاشت کے وقت کے بارے میں پوچھیں۔',
        },
      };
    default:
      return {
        intent: 'unknown',
        text: {
          en: 'Sorry, I can only answer about irrigation, weather, market prices, crop problems and the crop calendar for wheat, rice, cotton and sugarcane. Try one of the suggested questions, or ask an extension worker.',
          ur: 'معذرت، میں صرف گندم، چاول، کپاس اور گنے کی آبپاشی، موسم، منڈی کے نرخ، فصل کے مسائل اور فصلی کیلنڈر کے بارے میں جواب دے سکتا ہوں۔ تجویز کردہ سوالات میں سے کوئی پوچھیں، یا توسیعی کارکن سے رابطہ کریں۔',
        },
      };
  }
}
