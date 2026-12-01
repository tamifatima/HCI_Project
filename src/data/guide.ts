// Crop guide content + prevention cards + seasonal tips (educational).
import type { CropId, Localized, SourceRef } from '../types';
import { SRC } from './sources';

export interface CropGuide {
  cropId: CropId;
  irrigation: Localized[];
  expert: Localized[];
  sources: SourceRef[];
}

export const GUIDES: Record<CropId, CropGuide> = {
  wheat: {
    cropId: 'wheat',
    irrigation: [
      { en: 'Exact timing depends on crop stage, soil moisture, weather and local conditions.', ur: 'درست وقت فصل کے مرحلے، زمین کی نمی، موسم اور مقامی حالات پر منحصر ہے۔' },
      { en: 'The first irrigation is commonly given about 3–4 weeks after sowing.', ur: 'پہلا پانی عموماً کاشت کے تقریباً ۳–۴ ہفتے بعد دیا جاتا ہے۔' },
      { en: 'Water stress at booting, flowering and grain filling can cut yield.', ur: 'گوبھ، پھول اور دانہ بننے کے وقت پانی کی کمی پیداوار کم کر سکتی ہے۔' },
    ],
    expert: [
      { en: 'Yellow or brown powdery spots spreading across the field', ur: 'کھیت میں پھیلتے ہوئے زرد یا بھورے سفوفی دھبے' },
      { en: 'Large yellow patches that do not improve after irrigation', ur: 'بڑے زرد حصے جو آبپاشی کے بعد بھی ٹھیک نہ ہوں' },
    ],
    sources: [SRC.dawnRust, SRC.cimmytRust, SRC.unverified],
  },
  rice: {
    cropId: 'rice',
    irrigation: [
      { en: 'Keep shallow standing water after transplanting; avoid deep flooding of nurseries.', ur: 'منتقلی کے بعد کم گہرا کھڑا پانی رکھیں؛ پنیری میں زیادہ پانی نہ بھریں۔' },
      { en: 'Drain the field about 1–2 weeks before harvest.', ur: 'کٹائی سے تقریباً ۱–۲ ہفتے پہلے کھیت سے پانی نکال دیں۔' },
      { en: 'Water from diseased plots can spread bacterial blight.', ur: 'بیمار کیاریوں کا پانی بیکٹیریائی جھلساؤ پھیلا سکتا ہے۔' },
    ],
    expert: [
      { en: 'Leaves drying from tips in many patches', ur: 'کئی جگہوں پر پتے نوک سے سوکھ رہے ہوں' },
      { en: 'Dark broken panicle necks', ur: 'سٹے کی گردن سیاہ ہو کر ٹوٹ رہی ہو' },
    ],
    sources: [SRC.dawnBlb, SRC.irriBlb, SRC.unverified],
  },
  cotton: {
    cropId: 'cotton',
    irrigation: [
      { en: 'Avoid water stress during flowering and boll formation.', ur: 'پھول اور ٹینڈے بننے کے دوران پانی کی کمی نہ ہونے دیں۔' },
      { en: 'Do not leave water standing after rain; cotton roots need air.', ur: 'بارش کے بعد پانی کھڑا نہ رہنے دیں؛ کپاس کی جڑوں کو ہوا چاہیے۔' },
    ],
    expert: [
      { en: 'Leaf curling on many young plants', ur: 'بہت سے چھوٹے پودوں پر پتا مروڑ' },
      { en: 'Whitefly numbers rising quickly', ur: 'سفید مکھی کی تعداد تیزی سے بڑھ رہی ہو' },
    ],
    sources: [SRC.usdaClcud, SRC.pmcWhitefly, SRC.unverified],
  },
  sugarcane: {
    cropId: 'sugarcane',
    irrigation: [
      { en: 'Irrigate more often in hot months (April–June), less in winter.', ur: 'گرم مہینوں (اپریل تا جون) میں زیادہ، سردیوں میں کم پانی دیں۔' },
      { en: 'Avoid waterlogging — it favours red rot.', ur: 'پانی کھڑا نہ ہونے دیں — اس سے سرخ سڑن بڑھتی ہے۔' },
    ],
    expert: [
      { en: 'Top leaves yellowing and drooping in clumps', ur: 'جھنڈوں میں اوپر کے پتے زرد ہو کر لٹک رہے ہوں' },
      { en: 'Canes red inside with a sour smell', ur: 'گنے اندر سے سرخ اور کھٹی بو والے ہوں' },
    ],
    sources: [SRC.sindhSugarcane, SRC.ziaSugarcane, SRC.unverified],
  },
};

export type PreventionIcon = 'monitor' | 'hygiene' | 'water' | 'rotation' | 'early' | 'advice';

export interface PreventionCard {
  id: PreventionIcon;
  title: Localized;
  body: Localized;
}

export const PREVENTION_CARDS: PreventionCard[] = [
  { id: 'monitor', title: { en: 'Check your crop often', ur: 'فصل اکثر چیک کریں' }, body: { en: 'Walk through the field at least once a week. Look at both sides of the leaves.', ur: 'ہفتے میں کم از کم ایک بار کھیت میں چلیں۔ پتوں کے دونوں طرف دیکھیں۔' } },
  { id: 'hygiene', title: { en: 'Keep the field clean', ur: 'کھیت صاف رکھیں' }, body: { en: 'Remove weeds, diseased plants and crop residues that can hide pests and disease.', ur: 'جڑی بوٹیاں، بیمار پودے اور فصل کی باقیات ہٹائیں جن میں کیڑے اور بیماریاں چھپتی ہیں۔' } },
  { id: 'water', title: { en: 'Manage water well', ur: 'پانی کا درست انتظام' }, body: { en: 'Avoid standing water where it is not needed. Do not let water flow from sick plots to healthy ones.', ur: 'جہاں ضرورت نہ ہو وہاں پانی کھڑا نہ رہنے دیں۔ بیمار کیاریوں کا پانی صحت مند حصے میں نہ جانے دیں۔' } },
  { id: 'rotation', title: { en: 'Rotate crops', ur: 'فصلوں کا ہیر پھیر' }, body: { en: 'Growing a different crop next season can break the cycle of some diseases.', ur: 'اگلے موسم میں مختلف فصل اگانے سے کچھ بیماریوں کا سلسلہ ٹوٹ سکتا ہے۔' } },
  { id: 'early', title: { en: 'Notice signs early', ur: 'علامات جلد پہچانیں' }, body: { en: 'Spots, curling, yellowing or wilting caught early are easier to manage.', ur: 'دھبے، مروڑ، زردی یا مرجھانا جلد پکڑے جائیں تو سنبھالنا آسان ہوتا ہے۔' } },
  { id: 'advice', title: { en: 'Get advice on time', ur: 'بروقت مشورہ لیں' }, body: { en: 'Show a clear photo or sample to an agriculture extension worker before buying any spray.', ur: 'کوئی بھی سپرے خریدنے سے پہلے زرعی توسیعی کارکن کو صاف تصویر یا نمونہ دکھائیں۔' } },
];

export const CROP_PREVENTION: Record<CropId, Localized[]> = {
  wheat: [
    { en: 'Sow a rust-resistant variety recommended for your district.', ur: 'اپنے ضلع کے لیے تجویز کردہ کنگی کے خلاف مزاحمتی قسم کاشت کریں۔' },
    { en: 'Scout weekly for rust from January to March.', ur: 'جنوری سے مارچ تک ہفتہ وار کنگی کی جانچ کریں۔' },
  ],
  rice: [
    { en: 'Use clean seed and keep nursery water shallow.', ur: 'صاف بیج استعمال کریں اور پنیری میں پانی کم رکھیں۔' },
    { en: 'Avoid excess nitrogen fertilizer.', ur: 'نائٹروجن کھاد زیادہ نہ ڈالیں۔' },
  ],
  cotton: [
    { en: 'Keep field borders free of whitefly host weeds.', ur: 'کھیت کے کنارے سفید مکھی کی پناہ گاہ جڑی بوٹیوں سے پاک رکھیں۔' },
    { en: 'Avoid unnecessary sprays to protect friendly insects.', ur: 'دوست کیڑوں کو بچانے کے لیے غیر ضروری سپرے نہ کریں۔' },
  ],
  sugarcane: [
    { en: 'Plant only healthy seed cane; never from a red-rot field.', ur: 'صرف صحت مند بیج والا گنا لگائیں؛ سرخ سڑن والے کھیت سے کبھی نہیں۔' },
    { en: 'Keep good drainage in the monsoon.', ur: 'مون سون میں پانی کا اچھا نکاس رکھیں۔' },
  ],
};

/** Seasonal tips keyed by month (0 = January). */
export const SEASONAL_TIPS: { months: number[]; tip: Localized }[] = [
  { months: [10, 11], tip: { en: 'Wheat sowing season: use certified seed and sow on time.', ur: 'گندم کی کاشت کا موسم: تصدیق شدہ بیج استعمال کریں اور بروقت کاشت کریں۔' } },
  { months: [0, 1, 2], tip: { en: 'Check wheat leaves weekly for yellow powdery stripes (rust).', ur: 'گندم کے پتوں پر زرد سفوفی دھاریوں (کنگی) کو ہفتہ وار چیک کریں۔' } },
  { months: [3, 4], tip: { en: 'Harvest wheat on time and dry grain well before storage.', ur: 'گندم بروقت کاٹیں اور ذخیرہ سے پہلے دانے اچھی طرح خشک کریں۔' } },
  { months: [5, 6], tip: { en: 'Check cotton leaf undersides for whitefly twice a week.', ur: 'کپاس کے پتوں کی نچلی سطح پر ہفتے میں دو بار سفید مکھی دیکھیں۔' } },
  { months: [7, 8, 9], tip: { en: 'Watch rice leaf tips for yellow stripes and drain standing water after heavy rain.', ur: 'چاول کے پتوں کی نوک پر زرد دھاریاں دیکھیں اور تیز بارش کے بعد کھڑا پانی نکالیں۔' } },
];

export function tipForMonth(month: number): Localized {
  return (SEASONAL_TIPS.find((t) => t.months.includes(month)) ?? SEASONAL_TIPS[0]).tip;
}
