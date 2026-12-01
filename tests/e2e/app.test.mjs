// End-to-end tests for FasalDoc. Run after `npm run build`.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, newContext, startServer, testImagePath, shot, ROOT, PREFS_KEY } from './helpers.mjs';

const PORT = 4321;
let server;
let browser;
before(async () => {
  server = await startServer(PORT);
  browser = await launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

const tab = (page, name) => page.getByRole('navigation').getByRole('link', { name });

describe('onboarding and language', () => {
  test('first launch shows language choice, then Home; choice persists', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT, onboarded: false });
    await page.goto('/');
    await page.waitForURL(/#\/language/);
    await shot(page, '01-language-selection');
    const cont = page.getByRole('button', { name: /Continue/ });
    assert.equal(await cont.isDisabled(), true);
    await page.getByRole('radio', { name: /English/ }).click();
    await cont.click();
    await page.waitForURL(/#\/home/);
    await page.getByRole('heading', { name: 'Assalam-o-Alaikum!' }).waitFor();
    await page.reload();
    await page.waitForURL(/#\/home/);
    const prefs = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), PREFS_KEY);
    assert.equal(prefs.onboarded, true);
    assert.equal(prefs.language, 'en');
    await ctx.close();
  });

  test('choosing Urdu on first launch applies RTL immediately', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT, onboarded: false });
    await page.goto('/#/language');
    await page.getByRole('radio', { name: /اردو/ }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dir), 'rtl');
    await page.getByRole('button', { name: 'آگے بڑھیں' }).click();
    await page.waitForURL(/#\/home/);
    await page.getByRole('heading', { name: 'السلام علیکم!' }).waitFor();
    await ctx.close();
  });

  test('header language button switches to Urdu (RTL, translated nav), supports Undo and persists', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.getByRole('button', { name: 'Switch to Urdu' }).click();
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'ur');
    assert.equal(await page.evaluate(() => document.documentElement.dir), 'rtl');
    await tab(page, /ہوم/).waitFor();
    await tab(page, /ریکارڈ/).waitFor();
    await shot(page, '02-home-urdu');
    // Undo returns to English
    await page.getByRole('button', { name: 'واپس لیں' }).click();
    await page.getByRole('heading', { name: 'Assalam-o-Alaikum!' }).waitFor();
    // Switch again and reload: persisted
    await page.getByRole('button', { name: 'Switch to Urdu' }).click();
    await page.reload();
    await page.getByRole('heading', { name: 'السلام علیکم!' }).waitFor();
    // The English UI words should not leak into the Urdu home screen
    const text = await page.locator('main').innerText();
    for (const w of ['Scan your crop', 'Farming tools', 'Weather', 'Market Prices']) assert.ok(!text.includes(w), `leaked: ${w}`);
    await ctx.close();
  });
});

describe('navigation', () => {
  test('bottom tabs and back buttons work', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await shot(page, '03-home-english');
    for (const [name, heading] of [['History', 'History'], ['Guide', 'Crop Guide'], ['Settings', 'Settings'], ['Home', 'Assalam-o-Alaikum!']]) {
      await tab(page, new RegExp(name)).click();
      await page.getByRole('heading', { level: 1, name: heading }).waitFor();
    }
    await page.getByRole('link', { name: /Market Prices/ }).click();
    await page.getByRole('heading', { name: 'Market Prices' }).waitFor();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.waitForURL(/#\/home/);
    // Back with no in-app history falls back to Home instead of leaving the app
    await page.goto('/#/weather');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.waitForURL(/#\/home/);
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
});

describe('UC02 photo assessment', () => {
  test('crop selection → gallery upload → preview → honest no-service result → history', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.getByRole('button', { name: 'Take a photo' }).click();
    await page.waitForURL(/#\/crops/);
    const cont = page.getByRole('button', { name: /Continue/ });
    assert.equal(await cont.isDisabled(), true);
    await page.locator('label', { hasText: 'Cotton' }).click();
    await shot(page, '04-crop-selection');
    await cont.click();
    await page.waitForURL(/#\/capture\?crop=cotton/);
    await page.getByText('Crop: Cotton').waitFor();
    await shot(page, '05-capture');
    await page.getByTestId('gallery-input').setInputFiles(testImagePath());
    await page.getByRole('img', { name: 'Photo preview' }).waitFor();
    await shot(page, '06-preview');
    await page.getByRole('button', { name: 'Continue to assessment' }).click();
    await page.waitForURL(/#\/result\/scan-/);
    await page.getByText('Photo saved — no automatic diagnosis').waitFor();
    await page.getByRole('heading', { name: /Compare with common Cotton problems/ }).waitFor();
    // No fabricated diagnosis or confidence percentage
    const body = await page.locator('main').innerText();
    assert.ok(!/confidence|\d+\s?% (match|sure)/i.test(body));
    await shot(page, '07-result-no-service');
    await tab(page, /History/).click();
    await page.getByText('Not analysed — no diagnosis service').waitFor();
    await page.getByText('Pending').first().waitFor();
    await shot(page, '08-history');
    await ctx.close();
  });

  test('invalid file type shows a clear error', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/capture?crop=wheat');
    await page.getByTestId('gallery-input').setInputFiles(path.join(ROOT, 'tests/e2e/fixtures/notes.txt'));
    await page.getByRole('alert').filter({ hasText: 'This file type is not supported' }).waitFor();
    await ctx.close();
  });

  test('camera permission denied offers gallery upload', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await ctx.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
    });
    await page.goto('/#/capture?crop=rice');
    await page.getByRole('button', { name: /Take Photo/ }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'Camera permission was denied' });
    await alert.waitFor();
    await alert.getByRole('button', { name: 'Upload from Gallery' }).waitFor();
    await shot(page, '09-camera-denied');
    await ctx.close();
  });

  test('offline: photo is queued in IndexedDB, then retried when back online', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/capture?crop=wheat');
    await page.getByTestId('gallery-input').setInputFiles(testImagePath());
    await page.getByRole('img', { name: 'Photo preview' }).waitFor();
    await ctx.setOffline(true);
    await page.getByText('You are offline. Saved information is still available.').first().waitFor();
    await page.getByRole('button', { name: 'Continue to assessment' }).click();
    await page.getByText('Saved — will continue when online').waitFor();
    await shot(page, '10-saved-offline');
    const stored = await page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open('fasaldoc');
      r.onsuccess = () => {
        const q = r.result.transaction('assessments').objectStore('assessments').getAll();
        q.onsuccess = () => res(q.result.map((a) => ({ status: a.status, reason: a.pendingReason, hasBlob: a.image instanceof Blob })));
      };
    }));
    assert.deepEqual(stored, [{ status: 'pending', reason: 'offline', hasBlob: true }]);
    await page.goto('/#/history');
    await page.getByText('Waiting for internet').waitFor();
    // Reconnect: automatic retry runs. With no diagnosis service configured the record honestly becomes "no service".
    await ctx.setOffline(false);
    await page.getByText('Not analysed — no diagnosis service').waitFor();
    await page.goto('/#/notifications');
    await page.getByText('Pending photos checked').waitFor();
    await page.getByText('Photo saved offline').waitFor();
    await ctx.close();
  });

  test('demonstration case → result → treatment (save) → prevention; saved advice in offline center', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/capture?crop=wheat');
    await page.getByRole('button', { name: 'Open demonstration cases' }).click();
    await page.getByRole('button', { name: /Yellow \(stripe\) rust/ }).click();
    await page.waitForURL(/#\/result\/demo\/wheat-yellow-rust/);
    await page.getByText('Demonstration case — example content, not an analysis of your photo.').first().waitFor();
    await page.getByRole('heading', { name: 'Yellow (stripe) rust' }).waitFor();
    await shot(page, '11-demo-result');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForURL(/#\/result\/demo-/);
    await page.getByRole('button', { name: 'Treatment guidance' }).click();
    await page.getByRole('heading', { name: 'Immediate precautions' }).waitFor();
    await page.getByText('does not give pesticide names or doses').waitFor();
    await shot(page, '12-treatment');
    await page.getByRole('button', { name: 'Save advice' }).click();
    await page.getByText('Advice saved for offline use').waitFor();
    await page.getByRole('button', { name: 'Prevention guidance' }).click();
    await page.getByRole('heading', { name: 'Keep the field clean' }).waitFor();
    await shot(page, '13-prevention');
    await page.goto('/#/history');
    await page.getByText('Demonstration').first().waitFor();
    await page.goto('/#/offline');
    await page.getByText('Yellow (stripe) rust').waitFor();
    await shot(page, '14-offline-center');
    await ctx.close();
  });
});

describe('UC01 voice assistant', () => {
  test('unsupported speech recognition falls back to typed questions', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await ctx.addInitScript(() => {
      delete window.SpeechRecognition;
      delete window.webkitSpeechRecognition;
    });
    await page.goto('/#/home');
    await page.getByRole('link', { name: /Ask by Voice/ }).click();
    await page.getByRole('alert').filter({ hasText: 'Voice input is not supported' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Start voice question' }).isDisabled(), true);
    await page.getByRole('textbox', { name: 'Your question' }).fill('When should I irrigate my wheat?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await page.getByText(/depends on crop stage, soil moisture, weather and local conditions/).waitFor();
    await page.getByRole('button', { name: 'Replay' }).waitFor();
    await shot(page, '15-voice-answer');
    await page.getByRole('button', { name: 'Back to Home' }).click();
    await page.waitForURL(/#\/home/);
    await ctx.close();
  });

  test('speech recognition result is answered; permission denial is explained', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await ctx.addInitScript(() => {
      class FakeRec {
        start() {
          setTimeout(() => {
            if (window.__denyMic) { this.onerror?.({ error: 'not-allowed' }); this.onend?.(); return; }
            const res = [[{ transcript: 'What is the market price of rice?' }]];
            res[0].isFinal = true;
            this.onresult?.({ results: res });
            this.onend?.();
          }, 150);
        }
        stop() {}
        abort() { this.onerror?.({ error: 'aborted' }); this.onend?.(); }
      }
      window.webkitSpeechRecognition = FakeRec;
      window.SpeechRecognition = FakeRec;
    });
    await page.goto('/#/voice');
    await page.getByRole('button', { name: 'Start voice question' }).click();
    await page.getByText(/SAMPLE data, not today’s prices/).waitFor();
    await page.getByText('Sample data').first().waitFor();
    await page.evaluate(() => (window.__denyMic = true));
    await page.getByRole('button', { name: 'Ask another question' }).click();
    await page.getByRole('button', { name: 'Start voice question' }).click();
    await page.getByRole('alert').filter({ hasText: 'Microphone permission was denied' }).waitFor();
    await ctx.close();
  });

  test('Urdu typed question gets an Urdu answer', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT, lang: 'ur' });
    await page.goto('/#/voice');
    await page.getByRole('button', { name: 'گندم کب کاشت کروں؟' }).click();
    await page.getByText(/گندم کی کاشت:/).waitFor();
    await shot(page, '16-voice-urdu');
    await ctx.close();
  });
});

describe('UC04 weather', () => {
  test('forecast loads, precaution evaluated and recorded as notification', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT, heavyRain: true });
    await page.goto('/#/home');
    await page.getByText('24°C').first().waitFor().catch(() => {});
    await page.getByText(/Today's weather · Multan/).waitFor();
    await page.getByText('Heavy rain possible').first().waitFor();
    await shot(page, '17-home-weather');
    await page.getByRole('link', { name: /Open full weather/ }).click();
    await page.getByRole('heading', { name: 'Farming precautions' }).waitFor();
    await page.getByText(/about 30 mm of rain forecast/).waitFor();
    await page.getByText('They are not official government warnings.', { exact: false }).waitFor();
    await page.getByRole('heading', { name: '5-day outlook' }).waitFor();
    await shot(page, '18-weather');
    await page.goto('/#/notifications');
    await page.getByRole('heading', { name: 'Heavy rain possible' }).waitFor();
    await page.getByRole('button', { name: 'Mark as read' }).first().click();
    await page.getByText('Read', { exact: true }).first().waitFor();
    await shot(page, '19-notifications');
    // Offline afterwards: cached forecast shown with stale warning
    await ctx.setOffline(true);
    await page.goto('/#/weather');
    await page.getByText('Showing saved forecast').waitFor();
    await page.getByText('23°C').or(page.getByText('24°C')).first().waitFor();
    await ctx.close();
  });

  test('API failure without cache shows error with retry; offline without cache shows unavailable', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT, weather: 'fail' });
    await page.goto('/#/weather');
    await page.getByRole('alert').filter({ hasText: 'Could not load the forecast' }).getByRole('button', { name: 'Try again' }).waitFor();
    await ctx.setOffline(true);
    await page.getByLabel('Location').selectOption('lahore');
    await page.getByRole('alert').filter({ hasText: 'Weather not available' }).waitFor();
    await ctx.close();
  });
});

describe('UC03 market prices', () => {
  test('filter by crop and market, empty state, sample labelling', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/market');
    await page.getByText('These are NOT current market prices', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'Cotton' }).click();
    await page.getByText('4 records').waitFor();
    const items = await page.locator('main li.card').allInnerTexts();
    assert.ok(items.every((t) => t.includes('Cotton') && t.includes('Sample data')));
    await shot(page, '20-market');
    await page.getByLabel('Market', { exact: true }).selectOption('lahore');
    await page.getByText('No prices match these filters.').waitFor();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await page.getByText('19 records').waitFor();
    await page.getByText(/Last updated/).waitFor();
    await ctx.close();
  });
});

describe('UC05 crop calendar', () => {
  test('select crop, open activity, mark complete, persists after reload', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.getByRole('link', { name: /Crop Calendar/ }).click();
    await page.getByRole('radio', { name: /Rice/ }).click();
    await page.getByText('0 of 6 activities done').waitFor();
    await page.getByRole('button', { name: /Details: Raise nursery and transplant/ }).click();
    await page.getByRole('heading', { name: 'Raise nursery and transplant' }).waitFor();
    await page.getByRole('button', { name: 'Mark as done' }).click();
    await page.getByRole('button', { name: 'Done', exact: true }).waitFor();
    await shot(page, '21-calendar-activity');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByText('1 of 6 activities done').waitFor();
    await page.reload();
    await page.getByText('1 of 6 activities done').waitFor();
    await shot(page, '22-calendar');
    await ctx.close();
  });
});

describe('history deletion', () => {
  test('cancel keeps record; confirm deletes; undo restores', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/history');
    await page.getByText('No saved scans yet').waitFor();
    await shot(page, '23-history-empty');
    await page.goto('/#/result/demo/rice-blb');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForURL(/#\/result\/demo-/);
    await page.goto('/#/history');
    await page.getByRole('button', { name: /^Delete: Rice/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
    assert.equal(await page.getByRole('button', { name: /^Open details: Rice/ }).count(), 1);
    await page.getByRole('button', { name: /^Delete: Rice/ }).click();
    await shot(page, '24-delete-confirm');
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('alertdialog').count(), 0);
    await page.getByRole('button', { name: /^Delete: Rice/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await page.getByText('No saved scans yet').waitFor();
    await page.getByRole('button', { name: 'Undo' }).click();
    await page.getByRole('button', { name: /^Open details: Rice/ }).waitFor();
    await ctx.close();
  });
});

describe('settings', () => {
  test('preferences persist across reloads', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/settings');
    await page.getByRole('radio', { name: 'Extra large' }).click();
    await page.getByRole('switch', { name: /Read answers aloud/ }).click();
    await page.getByLabel('Default farming location').selectOption('larkana');
    await shot(page, '25-settings');
    await page.reload();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.textSize), 'xlarge');
    assert.equal(await page.getByRole('switch', { name: /Read answers aloud/ }).getAttribute('aria-checked'), 'true');
    assert.equal(await page.getByLabel('Default farming location').inputValue(), 'larkana');
    await page.getByRole('radio', { name: 'اردو' }).click();
    await page.reload();
    await page.getByRole('heading', { name: 'ترتیبات' }).waitFor();
    await ctx.close();
  });

  test('clear history requires confirmation', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/result/demo/sugarcane-red-rot');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForURL(/#\/result\/demo-/);
    await page.goto('/#/settings');
    await page.getByRole('button', { name: 'Clear history' }).click();
    await page.getByRole('alertdialog').getByText('This cannot be undone').waitFor();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Clear history' }).click();
    await page.goto('/#/history');
    await page.getByText('No saved scans yet').waitFor();
    await ctx.close();
  });
});

describe('accessibility basics', () => {
  test('keyboard: skip link first, visible focus, Enter activates', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.getByRole('heading', { name: 'Assalam-o-Alaikum!' }).waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to main content');
    let found = false;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const label = await page.evaluate(() => document.activeElement?.textContent?.trim());
      if (label === 'Take a photo') { found = true; break; }
    }
    assert.ok(found, 'Scan button reachable by keyboard');
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    assert.notEqual(outline, 'none');
    await page.keyboard.press('Enter');
    await page.waitForURL(/#\/crops/);
    // Crop radios work with arrow keys
    await page.locator('input[type=radio]').first().focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('input[type=radio]:checked').getAttribute('value'), 'rice');
    await ctx.close();
  });

  test('touch targets on Home are at least 44×44 px and images have alt text', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.getByRole('heading', { name: 'Assalam-o-Alaikum!' }).waitFor();
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('button, a')].filter((el) => {
        if (el.classList.contains('sr-only-focusable')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.width < 44 || r.height < 44);
      }).map((el) => el.outerHTML.slice(0, 80)),
    );
    assert.deepEqual(small, []);
    assert.equal(await page.locator('img:not([alt])').count(), 0);
    await ctx.close();
  });
});

describe('responsive layout and offline shell', () => {
  test('no horizontal overflow at 360px in English and Urdu; centred column on desktop', async () => {
    for (const lang of ['en', 'ur']) {
      const { ctx, page } = await newContext(browser, { port: PORT, lang, viewport: { width: 360, height: 740 } });
      for (const route of ['/home', '/crops', '/capture?crop=wheat', '/voice', '/weather', '/market', '/calendar', '/history', '/guide', '/guide/cotton', '/settings', '/offline', '/notifications', '/result/demo/cotton-clcud', '/treatment/rice-blb', '/prevention/wheat']) {
        await page.goto('/#' + route);
        await page.waitForTimeout(250);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${lang} ${route} overflows by ${overflow}px`);
      }
      assert.deepEqual(page.errors, []);
      await ctx.close();
    }
    const { ctx, page } = await newContext(browser, { port: PORT, viewport: { width: 1280, height: 900 } });
    await page.goto('/#/home');
    const box = await page.locator('main').boundingBox();
    assert.ok(box.width <= 480 && box.x > 300, 'main column is centred and not stretched');
    await shot(page, '26-desktop');
    await ctx.close();
  });

  test('app opens offline after first online visit (service worker)', async () => {
    const { ctx, page } = await newContext(browser, { port: PORT });
    await page.goto('/#/home');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload(); // now controlled by the service worker
    await page.evaluate(() => navigator.serviceWorker.ready);
    await ctx.setOffline(true);
    await page.goto('/#/guide');
    await page.getByRole('heading', { name: 'Crop Guide' }).waitFor();
    await page.getByText('You are offline').waitFor();
    await shot(page, '27-offline-guide');
    await ctx.close();
  });
});
