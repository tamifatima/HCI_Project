import { test } from 'node:test';
import assert from 'node:assert/strict';
import en from '../../src/locales/en.ts';
import ur from '../../src/locales/ur.ts';
import { translate } from '../../src/locales/index.ts';

function keys(o: unknown, prefix = ''): string[] {
  if (typeof o === 'string' || Array.isArray(o)) return [prefix];
  return Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

test('Urdu has exactly the same keys as English', () => {
  assert.deepEqual(keys(ur).sort(), keys(en).sort());
});

test('no Urdu string is empty or left in English for core screens', () => {
  const pairs = keys(en).map((k) => [k, k.split('.').reduce((o: any, p) => o[p], en), k.split('.').reduce((o: any, p) => o[p], ur)]);
  for (const [k, e, u] of pairs) {
    if (Array.isArray(u)) { assert.equal(u.length, (e as string[]).length, k); continue; }
    assert.ok((u as string).trim().length > 0, `${k} empty`);
  }
  // Spot-check that core labels are actually translated (contain Arabic script)
  for (const k of ['nav.home', 'home.scanTitle', 'voice.idle', 'weather.title', 'history.emptyTitle', 'capture.cameraDenied']) {
    assert.match(translate('ur', k), /[؀-ۿ]/, k);
  }
});

test('placeholders are preserved in both languages', () => {
  for (const k of keys(en)) {
    const e = translate('en', k); const u = translate('ur', k);
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    if (typeof e === 'string' && !Array.isArray(k)) assert.equal(ph(u), ph(e), k);
  }
});

test('translate fills variables', () => {
  assert.equal(translate('en', 'capture.cropLabel', { crop: 'Wheat' }), 'Crop: Wheat');
  assert.equal(translate('ur', 'capture.cropLabel', { crop: 'گندم' }), 'فصل: گندم');
});
