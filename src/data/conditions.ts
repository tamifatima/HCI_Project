// Crop condition knowledge base (educational, pending expert review).
// No pesticide names or doses are given on purpose.
import type { CropId, Localized, SourceRef } from '../types';
import { SRC } from './sources';

export interface Condition {
  id: string;
  cropId: CropId;
  name: Localized;
  /** Short label for the kind of problem. */
  kind: Localized;
  symptoms: Localized[];
  favouredBy: Localized;
  precautions: Localized[];
  steps: Localized[];
  expert: Localized[];
  referenceImage: string;
  sources: SourceRef[];
  /** Present when the condition has a demonstration case. */
  demo?: { image: string; explanation: Localized };
}

const EXPERT_COMMON: Localized = {
  en: 'If the problem spreads quickly or you are unsure, contact the Agriculture Extension office in your district before using any chemical.',
  ur: 'اگر مسئلہ تیزی سے پھیلے یا آپ کو یقین نہ ہو تو کوئی بھی کیمیکل استعمال کرنے سے پہلے اپنے ضلع کے محکمہ زراعت (توسیع) کے دفتر سے رابطہ کریں۔',
};

export const CONDITIONS: Condition[] = [
  {
    id: 'wheat-yellow-rust',
    cropId: 'wheat',
    name: { en: 'Yellow (stripe) rust', ur: 'زرد کنگی (پیلی دھاری والی کنگی)' },
    kind: { en: 'Fungal disease', ur: 'پھپھوندی کی بیماری' },
    symptoms: [
      { en: 'Small yellow-orange powdery spots in long lines (stripes) along the leaf', ur: 'پتے پر لمبی قطاروں (دھاریوں) میں چھوٹے زرد نارنجی سفوفی دھبے' },
      { en: 'Yellow powder rubs off on your finger or cloth', ur: 'زرد سفوف انگلی یا کپڑے پر لگ جاتا ہے' },
      { en: 'Leaves turn yellow and dry; plants look weak', ur: 'پتے زرد ہو کر سوکھ جاتے ہیں؛ پودے کمزور نظر آتے ہیں' },
    ],
    favouredBy: {
      en: 'Cool nights, mild days and long periods of dew or wet leaves. Often seen from late winter (February–March).',
      ur: 'ٹھنڈی راتیں، معتدل دن اور پتوں پر دیر تک اوس یا نمی۔ عموماً سردیوں کے آخر (فروری تا مارچ) میں نظر آتی ہے۔',
    },
    precautions: [
      { en: 'Walk the field and check several spots, especially low-lying moist areas', ur: 'کھیت میں چل کر کئی جگہوں، خاص طور پر نشیبی اور نم حصوں کو چیک کریں' },
      { en: 'Do not move from infected to healthy fields with wet clothes after touching leaves', ur: 'متاثرہ پتوں کو چھونے کے بعد گیلے کپڑوں کے ساتھ صحت مند کھیت میں نہ جائیں' },
      { en: 'Take a clear photo and show it to an extension worker quickly — early action matters', ur: 'صاف تصویر لے کر جلد از جلد توسیعی کارکن کو دکھائیں — بروقت اقدام ضروری ہے' },
    ],
    steps: [
      { en: 'Note how much of the field is affected and how fast it is spreading', ur: 'دیکھیں کہ کھیت کا کتنا حصہ متاثر ہے اور بیماری کتنی تیزی سے پھیل رہی ہے' },
      { en: 'Susceptible varieties may need a fungicide spray when rust is found early — ask the extension office which product is approved', ur: 'حساس اقسام میں ابتدائی مرحلے پر کنگی ملنے پر پھپھوندی کش سپرے کی ضرورت ہو سکتی ہے — منظور شدہ دوا کے لیے توسیعی دفتر سے پوچھیں' },
      { en: 'Avoid extra nitrogen fertilizer on badly affected fields until advised', ur: 'شدید متاثرہ کھیت میں مشورے کے بغیر اضافی نائٹروجن کھاد نہ ڈالیں' },
      { en: 'Next season, choose a rust-resistant variety recommended for your area', ur: 'اگلے موسم میں اپنے علاقے کے لیے تجویز کردہ کنگی کے خلاف مزاحمتی قسم کاشت کریں' },
    ],
    expert: [
      { en: 'Yellow stripes appear on many plants or on the upper (flag) leaves', ur: 'بہت سے پودوں یا اوپر والے (جھنڈا) پتوں پر زرد دھاریاں نظر آئیں' },
      EXPERT_COMMON,
    ],
    referenceImage: './images/cases/wheat-yellow-rust.svg',
    sources: [SRC.dawnRust, SRC.cimmytRust, SRC.plantwiseRust],
    demo: {
      image: './images/cases/wheat-yellow-rust.svg',
      explanation: {
        en: 'The example leaf shows yellow-orange powdery spots arranged in straight stripes along the veins. This stripe pattern is the typical sign of yellow (stripe) rust, unlike leaf rust which forms scattered round brown spots.',
        ur: 'مثالی پتے پر رگوں کے ساتھ سیدھی دھاریوں میں زرد نارنجی سفوفی دھبے ہیں۔ دھاری دار یہ ترتیب زرد کنگی کی عام نشانی ہے، جبکہ بھوری کنگی میں بکھرے ہوئے گول بھورے دھبے ہوتے ہیں۔',
      },
    },
  },
  {
    id: 'wheat-leaf-rust',
    cropId: 'wheat',
    name: { en: 'Leaf (brown) rust', ur: 'بھوری کنگی' },
    kind: { en: 'Fungal disease', ur: 'پھپھوندی کی بیماری' },
    symptoms: [
      { en: 'Small round orange-brown powdery spots scattered on the leaf', ur: 'پتے پر بکھرے ہوئے چھوٹے گول نارنجی بھورے سفوفی دھبے' },
      { en: 'Spots are mostly on the upper side of the leaf', ur: 'دھبے زیادہ تر پتے کی اوپری سطح پر ہوتے ہیں' },
    ],
    favouredBy: {
      en: 'Warm days with dew at night. Common in the plains of northern Pakistan.',
      ur: 'گرم دن اور رات کو اوس۔ شمالی پاکستان کے میدانی علاقوں میں عام ہے۔',
    },
    precautions: [
      { en: 'Check upper leaves regularly from tillering onwards', ur: 'شاخیں نکلنے کے بعد سے اوپر والے پتوں کو باقاعدگی سے چیک کریں' },
      { en: 'Show a sample to an extension worker before any spray', ur: 'کسی بھی سپرے سے پہلے نمونہ توسیعی کارکن کو دکھائیں' },
    ],
    steps: [
      { en: 'Grow varieties resistant or moderately resistant to rust', ur: 'کنگی کے خلاف مزاحمتی یا درمیانی مزاحمت والی اقسام کاشت کریں' },
      { en: 'Treatment, if needed, should follow extension advice for your variety', ur: 'اگر علاج ضروری ہو تو اپنی قسم کے لیے توسیعی مشورے کے مطابق کریں' },
    ],
    expert: [EXPERT_COMMON],
    referenceImage: './images/cases/wheat-leaf-rust.svg',
    sources: [SRC.dawnRust],
  },
  {
    id: 'rice-blb',
    cropId: 'rice',
    name: { en: 'Bacterial leaf blight', ur: 'بیکٹیریائی پتا جھلساؤ' },
    kind: { en: 'Bacterial disease', ur: 'بیکٹیریا کی بیماری' },
    symptoms: [
      { en: 'Water-soaked to yellow stripes starting at the leaf tip or edges', ur: 'پتے کی نوک یا کناروں سے شروع ہونے والی پانی جیسی سے زرد دھاریاں' },
      { en: 'Stripes grow longer and wider with a wavy edge, then turn straw-coloured', ur: 'دھاریاں لہریا کنارے کے ساتھ لمبی اور چوڑی ہوتی ہیں، پھر بھوسے جیسی رنگت اختیار کر لیتی ہیں' },
      { en: 'Usually starts at tillering and is worst around flowering', ur: 'عموماً شاخیں نکلنے پر شروع ہو کر پھول آنے کے وقت سب سے زیادہ ہوتی ہے' },
    ],
    favouredBy: {
      en: 'Warm, humid weather (around 30°C), heavy rain or flooding, and wounds on leaves.',
      ur: 'گرم مرطوب موسم (تقریباً ۳۰ ڈگری)، تیز بارش یا سیلاب، اور پتوں پر زخم۔',
    },
    precautions: [
      { en: 'Avoid moving water from affected plots into healthy plots', ur: 'متاثرہ کیاریوں کا پانی صحت مند کیاریوں میں نہ جانے دیں' },
      { en: 'Keep good drainage; avoid deep standing water where advised', ur: 'پانی کا اچھا نکاس رکھیں؛ جہاں مشورہ ہو وہاں زیادہ گہرا کھڑا پانی نہ رکھیں' },
      { en: 'Do not add extra nitrogen fertilizer while the disease is active', ur: 'بیماری کے دوران اضافی نائٹروجن کھاد نہ ڈالیں' },
    ],
    steps: [
      { en: 'Remove weeds and stubble that can carry the bacteria', ur: 'جڑی بوٹیاں اور مڈھ تلف کریں جو بیکٹیریا رکھ سکتے ہیں' },
      { en: 'Keep nursery beds in shallow water and use clean, healthy seed', ur: 'پنیری کی کیاریوں میں کم پانی رکھیں اور صاف، صحت مند بیج استعمال کریں' },
      { en: 'Ask the extension office about resistant varieties for next season', ur: 'اگلے موسم کے لیے مزاحمتی اقسام کے بارے میں توسیعی دفتر سے پوچھیں' },
    ],
    expert: [
      { en: 'Many leaves dry from the tips in patches across the field', ur: 'کھیت میں کئی جگہوں پر بہت سے پتے نوک سے سوکھ رہے ہوں' },
      EXPERT_COMMON,
    ],
    referenceImage: './images/cases/rice-blb.svg',
    sources: [SRC.dawnBlb, SRC.irriBlb, SRC.pjbRice],
    demo: {
      image: './images/cases/rice-blb.svg',
      explanation: {
        en: 'The example leaf is yellow and straw-coloured from the tip downwards, with a wavy boundary between healthy green and affected tissue. This tip-and-edge pattern is typical of bacterial leaf blight.',
        ur: 'مثالی پتا نوک سے نیچے کی طرف زرد اور بھوسے جیسا ہے، اور صحت مند سبز اور متاثرہ حصے کے درمیان لہریا حد ہے۔ نوک اور کناروں سے شروع ہونے والی یہ ترتیب بیکٹیریائی پتا جھلساؤ کی عام نشانی ہے۔',
      },
    },
  },
  {
    id: 'rice-blast',
    cropId: 'rice',
    name: { en: 'Rice blast', ur: 'چاول کا بلاسٹ' },
    kind: { en: 'Fungal disease', ur: 'پھپھوندی کی بیماری' },
    symptoms: [
      { en: 'Diamond or eye-shaped spots with grey centres and brown edges', ur: 'سرمئی درمیان اور بھورے کناروں والے ہیرا نما یا آنکھ نما دھبے' },
      { en: 'Neck of the panicle may turn dark and break', ur: 'سٹے کی گردن سیاہ ہو کر ٹوٹ سکتی ہے' },
    ],
    favouredBy: { en: 'Long periods of leaf wetness and high humidity.', ur: 'پتوں پر دیر تک نمی اور زیادہ رطوبت۔' },
    precautions: [
      { en: 'Check leaves and panicle necks regularly in humid weather', ur: 'مرطوب موسم میں پتوں اور سٹے کی گردن کو باقاعدگی سے چیک کریں' },
      { en: 'Get the spots confirmed by an extension worker', ur: 'دھبوں کی تصدیق توسیعی کارکن سے کروائیں' },
    ],
    steps: [
      { en: 'Use balanced fertilizer; avoid excess nitrogen', ur: 'متوازن کھاد استعمال کریں؛ نائٹروجن زیادہ نہ ڈالیں' },
      { en: 'Follow extension advice on approved treatment', ur: 'منظور شدہ علاج کے لیے توسیعی مشورے پر عمل کریں' },
    ],
    expert: [EXPERT_COMMON],
    referenceImage: './images/cases/rice-blast.svg',
    sources: [SRC.pjbRice],
  },
  {
    id: 'cotton-clcud',
    cropId: 'cotton',
    name: { en: 'Cotton leaf curl disease', ur: 'کپاس کا پتا مروڑ وائرس' },
    kind: { en: 'Virus spread by whitefly', ur: 'سفید مکھی سے پھیلنے والا وائرس' },
    symptoms: [
      { en: 'Leaves curl upward or downward and become cup-shaped', ur: 'پتے اوپر یا نیچے کی طرف مڑ کر پیالے کی شکل اختیار کر لیتے ہیں' },
      { en: 'Veins on the underside become thick and dark', ur: 'پتے کی نچلی سطح کی رگیں موٹی اور گہری ہو جاتی ہیں' },
      { en: 'Small leaf-like growths (enations) under the leaf; plants stay stunted', ur: 'پتے کے نیچے چھوٹی پتا نما بڑھوتری؛ پودے چھوٹے رہ جاتے ہیں' },
    ],
    favouredBy: {
      en: 'High whitefly numbers, especially in hot, dry spells. The virus is spread only by whitefly, not by touch.',
      ur: 'سفید مکھی کی زیادہ تعداد، خاص طور پر گرم اور خشک موسم میں۔ وائرس صرف سفید مکھی سے پھیلتا ہے، چھونے سے نہیں۔',
    },
    precautions: [
      { en: 'Check the underside of leaves for whitefly every few days', ur: 'ہر چند دن بعد پتوں کی نچلی سطح پر سفید مکھی چیک کریں' },
      { en: 'Remove weeds around the field that host whitefly', ur: 'کھیت کے اردگرد سفید مکھی کی پناہ گاہ بننے والی جڑی بوٹیاں تلف کریں' },
      { en: 'Pull out and destroy badly affected young plants early in the season', ur: 'موسم کے شروع میں شدید متاثرہ چھوٹے پودے اکھاڑ کر تلف کریں' },
    ],
    steps: [
      { en: 'There is no cure for an infected plant — focus on protecting healthy plants', ur: 'متاثرہ پودے کا کوئی علاج نہیں — صحت مند پودوں کو بچانے پر توجہ دیں' },
      { en: 'Control whitefly using the economic threshold advised by the extension office', ur: 'توسیعی دفتر کی بتائی گئی معاشی حد کے مطابق سفید مکھی کا تدارک کریں' },
      { en: 'Avoid repeated sprays of the same insecticide group — whitefly can become resistant', ur: 'ایک ہی گروپ کی زرعی دوا بار بار سپرے نہ کریں — سفید مکھی میں مزاحمت پیدا ہو سکتی ہے' },
      { en: 'Grow varieties recommended as more tolerant for your area', ur: 'اپنے علاقے کے لیے زیادہ برداشت والی تجویز کردہ اقسام کاشت کریں' },
    ],
    expert: [
      { en: 'Curling appears on many young plants or whitefly numbers are high', ur: 'بہت سے چھوٹے پودوں پر مروڑ نظر آئے یا سفید مکھی کی تعداد زیادہ ہو' },
      EXPERT_COMMON,
    ],
    referenceImage: './images/cases/cotton-clcud.svg',
    sources: [SRC.usdaClcud, SRC.frontiersClcud, SRC.pmcWhitefly],
    demo: {
      image: './images/cases/cotton-clcud.svg',
      explanation: {
        en: 'The example leaf is curled into a cup shape with thickened, dark veins. Curling together with vein thickening is the typical sign of cotton leaf curl disease, which is carried by whitefly.',
        ur: 'مثالی پتا پیالے کی شکل میں مڑا ہوا ہے اور اس کی رگیں موٹی اور گہری ہیں۔ پتے کا مڑنا اور رگوں کا موٹا ہونا کپاس کے پتا مروڑ وائرس کی عام نشانی ہے، جو سفید مکھی سے پھیلتا ہے۔',
      },
    },
  },
  {
    id: 'cotton-whitefly',
    cropId: 'cotton',
    name: { en: 'Whitefly attack', ur: 'سفید مکھی کا حملہ' },
    kind: { en: 'Sucking pest', ur: 'رس چوسنے والا کیڑا' },
    symptoms: [
      { en: 'Tiny white insects fly up when leaves are shaken', ur: 'پتے ہلانے پر چھوٹے سفید کیڑے اڑتے ہیں' },
      { en: 'Sticky honeydew and black sooty mould on leaves', ur: 'پتوں پر چپچپا مادہ اور کالی پھپھوندی' },
    ],
    favouredBy: { en: 'Hot, dry weather and repeated use of the same insecticides.', ur: 'گرم خشک موسم اور ایک ہی زرعی دوا کا بار بار استعمال۔' },
    precautions: [
      { en: 'Count whitefly on the underside of leaves on several plants', ur: 'کئی پودوں کے پتوں کی نچلی سطح پر سفید مکھی گنیں' },
      { en: 'Keep field borders free of weeds', ur: 'کھیت کے کنارے جڑی بوٹیوں سے پاک رکھیں' },
    ],
    steps: [
      { en: 'Act only when numbers pass the threshold advised by extension staff', ur: 'صرف اس وقت کارروائی کریں جب تعداد توسیعی عملے کی بتائی حد سے بڑھ جائے' },
      { en: 'Protect natural enemies such as ladybird beetles by avoiding unnecessary sprays', ur: 'غیر ضروری سپرے سے بچ کر لیڈی برڈ جیسے دوست کیڑوں کو محفوظ رکھیں' },
    ],
    expert: [EXPERT_COMMON],
    referenceImage: './images/cases/cotton-whitefly.svg',
    sources: [SRC.pmcWhitefly, SRC.usdaClcud],
  },
  {
    id: 'sugarcane-red-rot',
    cropId: 'sugarcane',
    name: { en: 'Red rot', ur: 'سرخ سڑن (رَیڈ روٹ)' },
    kind: { en: 'Fungal disease', ur: 'پھپھوندی کی بیماری' },
    symptoms: [
      { en: 'Bright red lesions on the leaf midrib, later with ash-grey centres', ur: 'پتے کی درمیانی رگ پر چمکدار سرخ نشان، بعد میں درمیان سے راکھ جیسے سرمئی' },
      { en: 'Third or fourth leaf from the top turns yellow and droops; drying moves downward', ur: 'اوپر سے تیسرا یا چوتھا پتا زرد ہو کر لٹک جاتا ہے؛ سوکھنا نیچے کی طرف بڑھتا ہے' },
      { en: 'Split cane shows red inside with white cross-wise patches and a sour smell', ur: 'گنا چیرنے پر اندر سے سرخ، آڑی سفید دھاریوں کے ساتھ اور کھٹی بو' },
    ],
    favouredBy: {
      en: 'Infected seed cane, waterlogging and susceptible varieties. Spreads through infected setts and water.',
      ur: 'متاثرہ بیج والا گنا، کھیت میں پانی کھڑا رہنا اور حساس اقسام۔ متاثرہ گنڈیریوں اور پانی سے پھیلتی ہے۔',
    },
    precautions: [
      { en: 'Split a few suspected canes lengthwise to check for red colour inside', ur: 'چند مشکوک گنوں کو لمبائی میں چیر کر اندر کی سرخی چیک کریں' },
      { en: 'Do not use canes from this field as seed', ur: 'اس کھیت کا گنا بیج کے طور پر استعمال نہ کریں' },
      { en: 'Avoid letting irrigation water flow from affected to healthy areas', ur: 'آبپاشی کا پانی متاثرہ حصے سے صحت مند حصے میں نہ جانے دیں' },
    ],
    steps: [
      { en: 'Uproot and destroy affected clumps away from the field', ur: 'متاثرہ جھنڈ اکھاڑ کر کھیت سے دور تلف کریں' },
      { en: 'Improve drainage; avoid waterlogging', ur: 'پانی کا نکاس بہتر بنائیں؛ پانی کھڑا نہ ہونے دیں' },
      { en: 'Plant healthy seed cane of a resistant variety next time; avoid ratooning badly affected fields', ur: 'اگلی بار مزاحمتی قسم کا صحت مند بیج لگائیں؛ شدید متاثرہ کھیت کی مونڈھی فصل نہ رکھیں' },
      { en: 'Rotate with another crop where possible', ur: 'جہاں ممکن ہو فصل کا ہیر پھیر کریں' },
    ],
    expert: [
      { en: 'Many clumps are drying or canes are red inside', ur: 'بہت سے جھنڈ سوکھ رہے ہوں یا گنے اندر سے سرخ ہوں' },
      EXPERT_COMMON,
    ],
    referenceImage: './images/cases/sugarcane-red-rot.svg',
    sources: [SRC.sindhSugarcane, SRC.ziaSugarcane],
    demo: {
      image: './images/cases/sugarcane-red-rot.svg',
      explanation: {
        en: 'The example leaf shows a long red lesion on the midrib with a greyish centre. Red midrib lesions are an early, visible sign of red rot; confirming it needs a split cane showing red tissue with white patches.',
        ur: 'مثالی پتے کی درمیانی رگ پر سرمئی درمیان والا لمبا سرخ نشان ہے۔ درمیانی رگ پر سرخ نشان سرخ سڑن کی ابتدائی ظاہری علامت ہے؛ تصدیق کے لیے گنا چیر کر اندر سفید دھاریوں والی سرخی دیکھنا ضروری ہے۔',
      },
    },
  },
  {
    id: 'sugarcane-rust',
    cropId: 'sugarcane',
    name: { en: 'Sugarcane rust', ur: 'گنے کی کنگی' },
    kind: { en: 'Fungal disease', ur: 'پھپھوندی کی بیماری' },
    symptoms: [
      { en: 'Small elongated yellowish spots that turn orange-brown', ur: 'چھوٹے لمبوترے زردی مائل دھبے جو نارنجی بھورے ہو جاتے ہیں' },
      { en: 'Powdery spores on the underside of leaves', ur: 'پتوں کی نچلی سطح پر سفوفی بیضے' },
    ],
    favouredBy: { en: 'Humid weather and susceptible varieties.', ur: 'مرطوب موسم اور حساس اقسام۔' },
    precautions: [{ en: 'Check leaves of young crop in humid weeks', ur: 'مرطوب ہفتوں میں نئی فصل کے پتے چیک کریں' }],
    steps: [{ en: 'Prefer resistant varieties recommended locally', ur: 'مقامی طور پر تجویز کردہ مزاحمتی اقسام کو ترجیح دیں' }],
    expert: [EXPERT_COMMON],
    referenceImage: './images/cases/sugarcane-rust.svg',
    sources: [SRC.ziaSugarcane],
  },
];

export function getCondition(id: string | undefined): Condition | undefined {
  return CONDITIONS.find((c) => c.id === id);
}

export function conditionsForCrop(cropId: CropId): Condition[] {
  return CONDITIONS.filter((c) => c.cropId === cropId);
}

export const DEMO_CONDITIONS = CONDITIONS.filter((c) => c.demo);
