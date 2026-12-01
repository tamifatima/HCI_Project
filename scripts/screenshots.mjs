// Capture HCI-report screenshots of key screens in English and Urdu (390×844).
// Usage: npm run build && node scripts/screenshots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { launch, newContext, startServer, ROOT } from '../tests/e2e/helpers.mjs';

const PORT = 4340;
const ROUTES = [
  ['home', '/home'], ['crops', '/crops'], ['capture', '/capture?crop=wheat'], ['demo-result', '/result/demo/wheat-yellow-rust'],
  ['treatment', '/treatment/wheat-yellow-rust'], ['prevention', '/prevention/wheat'], ['voice', '/voice'], ['weather', '/weather'],
  ['market', '/market'], ['calendar', '/calendar?crop=wheat'], ['history', '/history'], ['guide', '/guide/cotton'],
  ['notifications', '/notifications'], ['offline-center', '/offline'], ['settings', '/settings'], ['privacy', '/info/privacy'],
];
const server = await startServer(PORT);
const browser = await launch();
const out = path.join(ROOT, 'docs/screenshots/screens');
fs.mkdirSync(out, { recursive: true });
for (const lang of ['en', 'ur']) {
  const { ctx, page } = await newContext(browser, { port: PORT, lang, heavyRain: true });
  for (const [name, route] of ROUTES) {
    await page.goto('/#' + route);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(out, `${lang}-${name}.png`) });
  }
  if (lang === 'en') {
    await page.goto('/#/voice');
    await page.getByRole('button', { name: 'When should I irrigate my wheat?' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, 'en-voice-answer.png'), fullPage: true });
  } else {
    await page.goto('/#/voice');
    await page.getByRole('button', { name: 'گندم کو پانی کب دوں؟' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, 'ur-voice-answer.png'), fullPage: true });
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log('screenshots written to docs/screenshots/screens');
