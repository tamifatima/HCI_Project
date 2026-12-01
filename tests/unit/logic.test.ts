import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectIntent, answerQuestion } from '../../src/services/intents.ts';
import { evaluatePrecautions, parseOpenMeteo, weatherCodeKey, THRESHOLDS } from '../../src/services/weather.ts';
import { filterPrices, SAMPLE_PRICES } from '../../src/data/market.ts';
import { validateImageFile, fitWithin } from '../../src/utils/image.ts';
import { matchPath, parseHash } from '../../src/utils/router.tsx';
import { calendarFor } from '../../src/data/calendar.ts';
import { CONDITIONS } from '../../src/data/conditions.ts';

test('intent detection: suggested English questions', () => {
  assert.deepEqual(detectIntent('When should I irrigate my wheat?'), { intent: 'irrigation', crop: 'wheat' });
  assert.deepEqual(detectIntent('How can I protect my cotton crop?'), { intent: 'disease', crop: 'cotton' });
  assert.equal(detectIntent("What is today's weather?").intent, 'weather');
  assert.deepEqual(detectIntent('What is the market price of rice?'), { intent: 'market', crop: 'rice' });
  assert.deepEqual(detectIntent('When should I sow wheat?'), { intent: 'calendar', crop: 'wheat' });
});

test('intent detection: Urdu script and Roman Urdu', () => {
  assert.deepEqual(detectIntent('گندم کو پانی کب دوں؟'), { intent: 'irrigation', crop: 'wheat' });
  assert.deepEqual(detectIntent('چاول کا منڈی میں کیا ریٹ ہے؟'), { intent: 'market', crop: 'rice' });
  assert.equal(detectIntent('آج موسم کیسا ہے؟').intent, 'weather');
  assert.deepEqual(detectIntent('کپاس کی فصل کو کیسے بچاؤں؟'), { intent: 'disease', crop: 'cotton' });
  assert.deepEqual(detectIntent('gandum ko pani kab dena hai'), { intent: 'irrigation', crop: 'wheat' });
  assert.equal(detectIntent('tell me a joke').intent, 'unknown');
});

test('irrigation answers acknowledge local conditions; market answers are marked sample', () => {
  const a = answerQuestion('When should I irrigate my wheat?');
  assert.match(a.text.en, /soil moisture/);
  assert.match(a.text.ur, /نمی/);
  const m = answerQuestion('rice price');
  assert.equal(m.isSample, true);
  assert.match(m.text.en, /SAMPLE/);
});

test('weather answer without data points to weather screen', () => {
  const a = answerQuestion('weather today');
  assert.equal(a.link?.to, '/weather');
});

const day = (o: Partial<Parameters<typeof evaluatePrecautions>[0][0]>) => ({ date: '2026-12-01', weatherCode: 0, tempMax: 25, tempMin: 10, precipitationSum: 0, rainProbability: 0, windMax: 10, gustMax: 20, ...o });

test('precaution thresholds', () => {
  assert.deepEqual(evaluatePrecautions([day({})]), []);
  const p = evaluatePrecautions([day({ precipitationSum: THRESHOLDS.heavyRainMm, gustMax: 55, tempMax: 41, tempMin: 1 })]);
  assert.deepEqual(p.map((x) => x.type).sort(), ['frost', 'heat', 'heavyRain', 'wind']);
  assert.deepEqual(evaluatePrecautions([day({ precipitationSum: 19.9, gustMax: 49, tempMax: 39.9, tempMin: 2.1 })]), []);
});

test('Open-Meteo parsing', () => {
  const w = parseOpenMeteo({
    current: { time: '2026-11-30T10:00', temperature_2m: 22.4, relative_humidity_2m: 55, weather_code: 2, wind_speed_10m: 8 },
    hourly: { time: ['2026-11-30T09:00', '2026-11-30T10:00'], precipitation_probability: [5, 10] },
    daily: { time: ['2026-11-30'], weather_code: [2], temperature_2m_max: [24], temperature_2m_min: [9], precipitation_sum: [0], precipitation_probability_max: [12], wind_speed_10m_max: [12], wind_gusts_10m_max: [25] },
  }, 'multan', 30.1, 71.5);
  assert.equal(w.rainProbability, 10);
  assert.equal(w.forecast.length, 1);
  assert.equal(weatherCodeKey(2), 'partlyCloudy');
  assert.equal(weatherCodeKey(95), 'thunder');
  assert.throws(() => parseOpenMeteo({}, 'x', 0, 0));
});

test('market filtering and sorting', () => {
  const wheat = filterPrices(SAMPLE_PRICES, { crop: 'wheat', sort: 'priceLow' });
  assert.ok(wheat.length > 0 && wheat.every((r) => r.cropId === 'wheat'));
  for (let i = 1; i < wheat.length; i++) assert.ok(wheat[i - 1].minPrice + wheat[i - 1].maxPrice <= wheat[i].minPrice + wheat[i].maxPrice);
  assert.equal(filterPrices(SAMPLE_PRICES, { crop: 'cotton', market: 'lahore' }).length, 0);
  assert.ok(SAMPLE_PRICES.every((r) => r.isDemo));
});

test('image validation', () => {
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 1000 }), null);
  assert.equal(validateImageFile({ type: 'text/plain', size: 1000, name: 'a.txt' }), 'invalidType');
  assert.equal(validateImageFile({ type: 'image/heic', size: 1000 }), 'invalidType');
  assert.equal(validateImageFile({ type: 'image/png', size: 16 * 1024 * 1024 }), 'tooLarge');
  assert.equal(validateImageFile({ type: '', size: 10, name: 'leaf.JPG' }), null);
  assert.deepEqual(fitWithin(4000, 3000, 1280), { width: 1280, height: 960 });
  assert.deepEqual(fitWithin(800, 600, 1280), { width: 800, height: 600 });
});

test('router matching', () => {
  assert.deepEqual(matchPath('/result/:id', '/result/abc'), { params: { id: 'abc' } });
  assert.equal(matchPath('/result/:id', '/result/demo/x'), null);
  assert.equal(parseHash('#/market?crop=rice').query.get('crop'), 'rice');
  assert.equal(parseHash('').path, '/');
});

test('content: every crop has six calendar stages with sources; no doses in advice', () => {
  for (const c of ['wheat', 'rice', 'cotton', 'sugarcane'] as const) {
    const acts = calendarFor(c);
    assert.equal(acts.length, 6);
    assert.ok(acts.every((a) => a.source.length > 0 && a.title.ur && a.description.ur));
  }
  const text = JSON.stringify(CONDITIONS);
  assert.doesNotMatch(text, /\b\d+\s?(ml|g|kg|L)\s?(per|\/)\s?(acre|ha)/i);
  assert.ok(CONDITIONS.every((c) => c.sources.length > 0));
});
