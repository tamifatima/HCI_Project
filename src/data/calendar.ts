// General seasonal crop calendar for Punjab and Sindh. Not district-specific.
import type { CalendarActivity, CalendarStage, CropId, Localized, SourceRef } from '../types';
import { SRC } from './sources';

type Row = [CalendarStage, Localized, Localized, Localized, Localized[], SourceRef[]];

const ROWS: Record<CropId, Row[]> = {
  wheat: [
    ['land', { en: 'October – early November', ur: 'اکتوبر – نومبر کا آغاز' }, { en: 'Prepare a level seedbed', ur: 'ہموار کھیت تیار کریں' },
      { en: 'Clear stubble, plough and level the field after the kharif crop.', ur: 'خریف کی فصل کے بعد مڈھ صاف کریں، ہل چلائیں اور کھیت ہموار کریں۔' },
      [{ en: 'A level field gives even irrigation and germination.', ur: 'ہموار کھیت میں پانی اور اگاؤ یکساں ہوتا ہے۔' }, { en: 'Sow when soil has the right moisture (wattar).', ur: 'زمین میں مناسب وتر ہونے پر کاشت کریں۔' }], [SRC.econSurvey]],
    ['sowing', { en: 'November (early varieties); up to late December for late varieties', ur: 'نومبر (اگیتی اقسام)؛ پچھیتی اقسام دسمبر کے آخر تک' }, { en: 'Sow wheat on time', ur: 'گندم بروقت کاشت کریں' },
      { en: 'Timely sowing helps yield; late sowing usually lowers it.', ur: 'بروقت کاشت پیداوار بڑھاتی ہے؛ پچھیتی کاشت سے عموماً پیداوار کم ہوتی ہے۔' },
      [{ en: 'Use certified seed of a variety recommended for your district.', ur: 'اپنے ضلع کے لیے تجویز کردہ قسم کا تصدیق شدہ بیج استعمال کریں۔' }, { en: 'Sindh example: 7 Nov – 30 Dec in northern districts.', ur: 'سندھ کی مثال: شمالی اضلاع میں ۷ نومبر تا ۳۰ دسمبر۔' }], [SRC.sindhSowing, SRC.econSurvey]],
    ['irrigation', { en: 'About 3–4 weeks after sowing, then at key growth stages', ur: 'کاشت کے تقریباً ۳–۴ ہفتے بعد، پھر اہم مراحل پر' }, { en: 'Irrigate at critical stages', ur: 'اہم مراحل پر آبپاشی کریں' },
      { en: 'Water needs depend on soil moisture, rain and crop stage — check the soil before irrigating.', ur: 'پانی کی ضرورت زمین کی نمی، بارش اور فصل کے مرحلے پر منحصر ہے — آبپاشی سے پہلے زمین چیک کریں۔' },
      [{ en: 'Key stages: crown-root/tillering, booting, flowering, grain filling.', ur: 'اہم مراحل: جڑیں اور شاخیں نکلنا، گوبھ، پھول، دانہ بننا۔' }, { en: 'Avoid irrigating before forecast heavy rain or strong wind.', ur: 'تیز بارش یا آندھی کی پیشگوئی سے پہلے پانی نہ دیں۔' }], [SRC.unverified]],
    ['fertilization', { en: 'At sowing and with early irrigations', ur: 'کاشت کے وقت اور ابتدائی آبپاشی کے ساتھ' }, { en: 'Apply fertilizer in splits', ur: 'کھاد قسطوں میں ڈالیں' },
      { en: 'Phosphorus is usually applied at sowing and nitrogen in parts. A soil test gives the right amount.', ur: 'فاسفورس عموماً کاشت کے وقت اور نائٹروجن قسطوں میں ڈالی جاتی ہے۔ مٹی کا تجزیہ درست مقدار بتاتا ہے۔' },
      [{ en: 'Ask the soil-testing lab or extension office for quantities.', ur: 'مقدار کے لیے مٹی کی لیبارٹری یا توسیعی دفتر سے پوچھیں۔' }], [SRC.unverified]],
    ['monitoring', { en: 'January – March', ur: 'جنوری – مارچ' }, { en: 'Watch for rust and aphids', ur: 'کنگی اور سست تیلے پر نظر رکھیں' },
      { en: 'Yellow rust often appears from mid-February to mid-March; check leaves weekly.', ur: 'زرد کنگی اکثر فروری کے وسط سے مارچ کے وسط تک ظاہر ہوتی ہے؛ ہفتہ وار پتے چیک کریں۔' },
      [{ en: 'Look for yellow powdery stripes on leaves.', ur: 'پتوں پر زرد سفوفی دھاریاں دیکھیں۔' }, { en: 'Report early signs to the extension office.', ur: 'ابتدائی علامات توسیعی دفتر کو بتائیں۔' }], [SRC.cimmytRust, SRC.dawnRust]],
    ['harvesting', { en: 'March (south Sindh) to May (north Sindh, Punjab)', ur: 'مارچ (جنوبی سندھ) تا مئی (شمالی سندھ، پنجاب)' }, { en: 'Harvest at full maturity', ur: 'مکمل پکنے پر کٹائی کریں' },
      { en: 'Harvest when grains are hard and straw is golden; avoid delays before rain.', ur: 'دانے سخت اور تنا سنہری ہونے پر کٹائی کریں؛ بارش سے پہلے تاخیر نہ کریں۔' },
      [{ en: 'Dry grain well before storage.', ur: 'ذخیرہ کرنے سے پہلے دانے اچھی طرح خشک کریں۔' }], [SRC.sindhSowing]],
  ],
  rice: [
    ['land', { en: 'May – June', ur: 'مئی – جون' }, { en: 'Prepare and puddle the field', ur: 'کھیت تیار کر کے کدو کریں' },
      { en: 'Level the field well so water stands evenly; repair bunds.', ur: 'کھیت اچھی طرح ہموار کریں تاکہ پانی یکساں کھڑا رہے؛ وٹیں مرمت کریں۔' },
      [{ en: 'Laser levelling saves water where available.', ur: 'جہاں دستیاب ہو، لیزر لیولنگ پانی بچاتی ہے۔' }], [SRC.unverified]],
    ['sowing', { en: 'Nursery: mid-May – June; transplant: late June – July', ur: 'پنیری: وسط مئی – جون؛ منتقلی: جون کے آخر – جولائی' }, { en: 'Raise nursery and transplant', ur: 'پنیری لگائیں اور منتقل کریں' },
      { en: 'Transplant healthy seedlings on time. Dates vary by district and variety.', ur: 'صحت مند پنیری بروقت منتقل کریں۔ تاریخیں ضلع اور قسم کے مطابق مختلف ہیں۔' },
      [{ en: 'Sindh example: Larkana sowing 15 June – 15 July.', ur: 'سندھ کی مثال: لاڑکانہ میں کاشت ۱۵ جون تا ۱۵ جولائی۔' }, { en: 'Keep nursery beds in shallow water.', ur: 'پنیری کی کیاریوں میں کم پانی رکھیں۔' }], [SRC.sindhSowing]],
    ['irrigation', { en: 'Transplanting to grain filling', ur: 'منتقلی سے دانہ بننے تک' }, { en: 'Keep shallow standing water', ur: 'کم گہرا کھڑا پانی رکھیں' },
      { en: 'Rice needs steady water; drain the field about 1–2 weeks before harvest.', ur: 'چاول کو مسلسل پانی چاہیے؛ کٹائی سے تقریباً ۱–۲ ہفتے پہلے پانی نکال دیں۔' },
      [{ en: 'Do not let water flow from diseased plots to healthy ones.', ur: 'بیمار کیاریوں کا پانی صحت مند کیاریوں میں نہ جانے دیں۔' }], [SRC.unverified, SRC.dawnBlb]],
    ['fertilization', { en: 'At transplanting and in splits after', ur: 'منتقلی کے وقت اور بعد میں قسطوں میں' }, { en: 'Balanced fertilizer in splits', ur: 'متوازن کھاد قسطوں میں' },
      { en: 'Avoid excess nitrogen, which can increase disease.', ur: 'زیادہ نائٹروجن سے بچیں، اس سے بیماری بڑھ سکتی ہے۔' },
      [{ en: 'Zinc deficiency is common in rice soils — ask for a soil test.', ur: 'چاول کی زمینوں میں زنک کی کمی عام ہے — مٹی کا تجزیہ کروائیں۔' }], [SRC.unverified]],
    ['monitoring', { en: 'August – October', ur: 'اگست – اکتوبر' }, { en: 'Watch for leaf blight and blast', ur: 'پتا جھلساؤ اور بلاسٹ پر نظر رکھیں' },
      { en: 'Bacterial leaf blight grows from tillering and peaks around flowering.', ur: 'بیکٹیریائی پتا جھلساؤ شاخیں نکلنے سے بڑھتا ہے اور پھول آنے پر عروج پر ہوتا ہے۔' },
      [{ en: 'Check leaf tips for yellow, wavy-edged stripes.', ur: 'پتوں کی نوک پر لہریا کناروں والی زرد دھاریاں دیکھیں۔' }], [SRC.dawnBlb, SRC.irriBlb]],
    ['harvesting', { en: 'October – November', ur: 'اکتوبر – نومبر' }, { en: 'Harvest when grains are mature', ur: 'دانے پکنے پر کٹائی کریں' },
      { en: 'Harvest when most grains are golden and firm; dry paddy before storage.', ur: 'زیادہ تر دانے سنہری اور سخت ہوں تو کٹائی کریں؛ ذخیرہ سے پہلے دھان خشک کریں۔' },
      [{ en: 'Avoid burning stubble; it harms soil and air.', ur: 'مڈھ نہ جلائیں؛ اس سے زمین اور ہوا کو نقصان ہوتا ہے۔' }], [SRC.pmdBulletin]],
  ],
  cotton: [
    ['land', { en: 'March – April', ur: 'مارچ – اپریل' }, { en: 'Prepare beds or ridges', ur: 'بیڈ یا وٹیں تیار کریں' },
      { en: 'Deep ploughing and levelling; bed or ridge sowing saves water.', ur: 'گہرا ہل اور ہمواری؛ بیڈ یا وٹوں پر کاشت پانی بچاتی ہے۔' },
      [{ en: 'Destroy previous crop residues that can hide pests.', ur: 'پچھلی فصل کی باقیات تلف کریں جن میں کیڑے چھپ سکتے ہیں۔' }], [SRC.unverified]],
    ['sowing', { en: 'April – May', ur: 'اپریل – مئی' }, { en: 'Sow at the recommended time', ur: 'تجویز کردہ وقت پر کاشت کریں' },
      { en: 'Cotton is a kharif crop sown from April; very late sowing increases risk.', ur: 'کپاس خریف کی فصل ہے جو اپریل سے کاشت ہوتی ہے؛ بہت پچھیتی کاشت سے خطرہ بڑھتا ہے۔' },
      [{ en: 'Use a variety approved for your area.', ur: 'اپنے علاقے کے لیے منظور شدہ قسم استعمال کریں۔' }], [SRC.econSurvey]],
    ['irrigation', { en: 'June – September', ur: 'جون – ستمبر' }, { en: 'Water during flowering and boll formation', ur: 'پھول اور ٹینڈے بننے کے وقت پانی دیں' },
      { en: 'Avoid water stress at flowering; also avoid waterlogging after rain.', ur: 'پھول کے وقت پانی کی کمی نہ ہونے دیں؛ بارش کے بعد پانی کھڑا بھی نہ رہنے دیں۔' },
      [{ en: 'Check soil moisture before each irrigation.', ur: 'ہر آبپاشی سے پہلے زمین کی نمی چیک کریں۔' }], [SRC.unverified]],
    ['fertilization', { en: 'At sowing and in splits until flowering', ur: 'کاشت کے وقت اور پھول آنے تک قسطوں میں' }, { en: 'Split nitrogen application', ur: 'نائٹروجن قسطوں میں' },
      { en: 'Base quantities on a soil test and extension advice.', ur: 'مقدار مٹی کے تجزیے اور توسیعی مشورے کے مطابق رکھیں۔' },
      [{ en: 'Too much nitrogen can attract sucking pests.', ur: 'زیادہ نائٹروجن رس چوسنے والے کیڑوں کو بڑھا سکتی ہے۔' }], [SRC.unverified]],
    ['monitoring', { en: 'May – September', ur: 'مئی – ستمبر' }, { en: 'Scout for whitefly and leaf curl', ur: 'سفید مکھی اور پتا مروڑ کی جانچ کریں' },
      { en: 'Check leaf undersides twice a week; whitefly spreads leaf curl virus.', ur: 'ہفتے میں دو بار پتوں کی نچلی سطح دیکھیں؛ سفید مکھی پتا مروڑ وائرس پھیلاتی ہے۔' },
      [{ en: 'Record pest counts before deciding on any spray.', ur: 'کسی سپرے کا فیصلہ کرنے سے پہلے کیڑوں کی تعداد لکھیں۔' }], [SRC.usdaClcud, SRC.pmcWhitefly]],
    ['harvesting', { en: 'September – November', ur: 'ستمبر – نومبر' }, { en: 'Pick cotton in rounds', ur: 'کپاس کی چنائی مرحلہ وار کریں' },
      { en: 'Pick fully opened bolls when dry; keep cotton clean and free of contamination.', ur: 'مکمل کھلے ٹینڈے خشک حالت میں چنیں؛ کپاس کو صاف اور ملاوٹ سے پاک رکھیں۔' },
      [{ en: 'Use cotton cloth, not plastic bags, for picking.', ur: 'چنائی کے لیے پلاسٹک کے بجائے سوتی کپڑا استعمال کریں۔' }], [SRC.pmdBulletin]],
  ],
  sugarcane: [
    ['land', { en: 'January – February (spring) or August – September (autumn)', ur: 'جنوری – فروری (بہاری) یا اگست – ستمبر (خزاں)' }, { en: 'Deep ploughing and furrows', ur: 'گہرا ہل اور کھیلیاں' },
      { en: 'Prepare deep furrows or trenches; ensure good drainage.', ur: 'گہری کھیلیاں یا کھائیاں بنائیں؛ پانی کا اچھا نکاس یقینی بنائیں۔' },
      [{ en: 'Waterlogging favours red rot.', ur: 'پانی کھڑا رہنا سرخ سڑن کو بڑھاتا ہے۔' }], [SRC.sindhSugarcane]],
    ['sowing', { en: 'Spring: February – March · Autumn: September – October', ur: 'بہاری: فروری – مارچ · خزاں: ستمبر – اکتوبر' }, { en: 'Plant healthy seed cane', ur: 'صحت مند بیج والا گنا لگائیں' },
      { en: 'Use disease-free setts of a recommended variety.', ur: 'تجویز کردہ قسم کی بیماری سے پاک گنڈیریاں استعمال کریں۔' },
      [{ en: 'Never take seed from a field with red rot.', ur: 'سرخ سڑن والے کھیت سے کبھی بیج نہ لیں۔' }], [SRC.sindhSugarcane, SRC.ziaSugarcane]],
    ['irrigation', { en: 'More often in April – June; less in winter', ur: 'اپریل – جون میں زیادہ؛ سردیوں میں کم' }, { en: 'Regular irrigation in hot months', ur: 'گرم مہینوں میں باقاعدہ آبپاشی' },
      { en: 'Sugarcane uses much water in summer; avoid standing water.', ur: 'گنا گرمیوں میں بہت پانی لیتا ہے؛ پانی کھڑا نہ رہنے دیں۔' },
      [{ en: 'Light irrigation can protect against frost in winter.', ur: 'سردیوں میں ہلکی آبپاشی کورے سے بچا سکتی ہے۔' }], [SRC.unverified]],
    ['fertilization', { en: 'In splits until earthing up', ur: 'مٹی چڑھانے تک قسطوں میں' }, { en: 'Apply fertilizer in splits', ur: 'کھاد قسطوں میں ڈالیں' },
      { en: 'Follow a soil test; complete nitrogen before the monsoon peak.', ur: 'مٹی کے تجزیے پر عمل کریں؛ مون سون کے عروج سے پہلے نائٹروجن مکمل کریں۔' },
      [{ en: 'Earth up the crop to support canes.', ur: 'گنے کو سہارا دینے کے لیے مٹی چڑھائیں۔' }], [SRC.unverified]],
    ['monitoring', { en: 'July – October', ur: 'جولائی – اکتوبر' }, { en: 'Watch for red rot and borers', ur: 'سرخ سڑن اور سنڈیوں پر نظر رکھیں' },
      { en: 'Check for drooping yellow top leaves and red midrib lesions.', ur: 'اوپر کے زرد لٹکتے پتے اور درمیانی رگ پر سرخ نشان دیکھیں۔' },
      [{ en: 'Split suspicious canes to check inside.', ur: 'مشکوک گنے چیر کر اندر سے دیکھیں۔' }], [SRC.sindhSugarcane]],
    ['harvesting', { en: 'November – April (crushing season)', ur: 'نومبر – اپریل (کرشنگ سیزن)' }, { en: 'Harvest mature cane', ur: 'پکا ہوا گنا کاٹیں' },
      { en: 'Cut close to the ground and send to the mill quickly to avoid weight loss.', ur: 'زمین کے قریب سے کاٹیں اور وزن کم ہونے سے بچانے کے لیے جلد مل بھیجیں۔' },
      [{ en: 'Remove and destroy diseased stools after harvest.', ur: 'کٹائی کے بعد بیمار مڈھ نکال کر تلف کریں۔' }], [SRC.unverified]],
  ],
};

export function calendarFor(cropId: CropId): CalendarActivity[] {
  return ROWS[cropId].map(([stage, season, title, description, details, source]) => ({
    id: `${cropId}-${stage}`,
    cropId,
    stage,
    season,
    title,
    description,
    details,
    completed: false,
    source,
  }));
}

// ---- local progress (lightweight, LocalStorage) ----
const KEY = 'fasaldoc.calendar.v1';

export function loadCalendarProgress(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

export function setActivityDone(id: string, done: boolean): Record<string, string> {
  const progress = loadCalendarProgress();
  if (done) progress[id] = new Date().toISOString();
  else delete progress[id];
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* ignore quota errors */
  }
  return progress;
}
