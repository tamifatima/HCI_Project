// Shared Playwright helpers for FasalDoc end-to-end tests (node:test + playwright).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../../scripts/serve.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PREFS_KEY = 'fasaldoc.prefs.v1';

export async function startServer(port) {
  const server = createServer(path.join(ROOT, 'dist'));
  await new Promise((r) => server.listen(port, r));
  return server;
}

export async function launch() {
  const executablePath = process.env.CHROME_PATH || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
  return chromium.launch({ executablePath, args: ['--no-sandbox'] });
}

/** Mock Open-Meteo forecast. opts.heavyRain adds a 30 mm day; opts.fail aborts the request. */
export function forecastBody({ heavyRain = false } = {}) {
  const days = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'];
  return {
    current: { time: '2026-11-30T10:00', temperature_2m: 23.6, relative_humidity_2m: 55, weather_code: 2, wind_speed_10m: 9 },
    hourly: { time: ['2026-11-30T10:00'], precipitation_probability: [10] },
    daily: {
      time: days,
      weather_code: [2, 3, heavyRain ? 65 : 1, 0, 0, 1],
      temperature_2m_max: [26, 25, 22, 24, 25, 26],
      temperature_2m_min: [11, 10, 9, 8, 9, 10],
      precipitation_sum: [0, 0, heavyRain ? 30 : 0, 0, 0, 0],
      precipitation_probability_max: [10, 20, heavyRain ? 90 : 5, 0, 0, 5],
      wind_speed_10m_max: [10, 12, 18, 9, 8, 10],
      wind_gusts_10m_max: [20, 22, 30, 18, 16, 20],
    },
  };
}

export async function newContext(browser, { port, lang = 'en', onboarded = true, viewport = { width: 390, height: 844 }, weather = 'ok', heavyRain = false } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, baseURL: `http://localhost:${port}` });
  // External fonts are unreachable in CI; fail fast so tests are deterministic.
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await ctx.route(/api\.open-meteo\.com/, (r) =>
    weather === 'ok' ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(forecastBody({ heavyRain })) }) : r.abort(),
  );
  if (onboarded) {
    await ctx.addInitScript(([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    }, [PREFS_KEY, JSON.stringify({ language: lang, location: 'multan', audioEnabled: false, textSize: 'normal', onboarded: true })]);
  }
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  return { ctx, page };
}

/** Write a real PNG test image (a green leaf-ish block) for upload tests. */
export function testImagePath() {
  const p = path.join(ROOT, 'tests/e2e/fixtures/leaf.png');
  return p;
}

export async function shot(page, name) {
  if (!process.env.SCREENSHOTS) return;
  const dir = path.join(ROOT, 'docs/screenshots');
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${name}.png`) });
}
