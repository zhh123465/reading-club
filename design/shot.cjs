const { chromium } = require(process.env.TEMP.replace(/\\/g, '/') + '/opencode/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');

const CHROMES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const exe = CHROMES.find(p => fs.existsSync(p));
if (!exe) { console.error('no browser found'); process.exit(1); }

(async () => {
  const outDir = path.join(__dirname, 'shots');
  fs.mkdirSync(outDir, { recursive: true });
  // 只清理顶层的原型截图，保留 app/、cloud/ 等子目录
  fs.readdirSync(outDir)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .forEach((f) => fs.unlinkSync(path.join(outDir, f)));

  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto('file:///D:/develop/reading-club/design/prototype.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);

  await page.screenshot({ path: path.join(outDir, '_full.png'), fullPage: true });

  const names = ['01-home','02-library','03-book','04-reader','05-write','06-notes','07-note-detail','08-campaign','09-checkin','10-rank','11-me','12-admin'];
  const frames = await page.$$('.phone, .desk');
  for (let i = 0; i < frames.length && i < names.length; i++) {
    await frames[i].screenshot({ path: path.join(outDir, names[i] + '.png') });
  }
  console.log('shots:', frames.length, 'browser:', exe);
  await browser.close();
})();
