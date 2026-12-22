/* Снимки Рипы 1603 для просмотра (сайт — tools/serve_local.py --ripa1603 ~/Projects/ripa-1603).
 * BASE=http://localhost:8976/index.html OUT=/путь node shots_ripa1603.js   [ONLY=рег.выражение по имени кадра]
 * 390×844 и 1180×820 (WebKit, 2x). Кадры: OUT/<vp>-<lang>-<имя>.png
 */
const { webkit } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8976/index.html';
const OUT = process.env.OUT || path.join(__dirname, 'out', 'ripa1603'); fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const W = ms => new Promise(r => setTimeout(r, ms));
const VPS = [
  { name: '390x844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: '1180x820', viewport: { width: 1180, height: 820 }, isMobile: false, hasTouch: false },
];
// [имя, язык, адрес, действие]
const SHOTS = [
  ['01-library', 'ru', '#/', 'ripaRow'],
  ['02-cover', 'ru', '#/ripa1603'],
  ['03-about', 'ru', '#/ripa1603', 'about'],
  ['04-list', 'ru', '#/ripa1603/list'],
  ['05-plates', 'ru', '#/ripa1603/plates'],
  ['06-card-r184', 'ru', '#/ripa1603/r184'],
  ['07-card-noimg-r3', 'ru', '#/ripa1603/r3'],
  ['08-card-qm-see-r406', 'ru', '#/ripa1603/r406', 'qm'],
  ['09-original-text-r184', 'ru', '#/ripa1603/r184', 'origText'],
  ['10-scan-r184', 'ru', '#/ripa1603/r184', 'scan'],
  ['11-search', 'ru', '#/ripa1603/list', 'loupe'],
  ['12-card-r184-en', 'en', '#/ripa1603/r184'],
  ['13-card-r184-fr', 'fr', '#/ripa1603/r184'],
];

(async () => {
  const br = await webkit.launch();
  const errs = [];
  for (const vp of VPS) {
    const ctx = await br.newContext({ viewport: vp.viewport, deviceScaleFactor: 2, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(vp.name + ' ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(vp.name + ' console ' + m.text()); });
    for (const [name, lang, hash, act] of SHOTS) {
      const id = vp.name + '-' + name;
      if (ONLY && !ONLY.test(id)) continue;
      await page.goto(BASE + '#/', { waitUntil: 'load' });
      await page.evaluate(l => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('ic-lang', l); }, lang);
      await page.goto('about:blank');
      await page.goto(BASE + hash, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle').catch(() => {});
      await W(1500);
      if (act === 'ripaRow') {
        await page.evaluate(() => { const r = document.querySelector('.ic-lib-row[data-slug="ripa1603"]'); if (r) r.scrollIntoView({ block: 'center' }); });
        await W(600);
      } else if (act === 'about') {
        await page.evaluate(() => { const r = document.querySelector('.ic-home-about'); if (r) window.scrollTo(0, r.getBoundingClientRect().top + window.scrollY - 140); });
        await W(800);
      } else if (act === 'qm') {
        await page.evaluate(() => { const b = document.querySelector('.ic-rp .ic-text a.ic-see') || document.querySelector('.ic-rp .ic-text .ic-qm'); if (b) { window.scrollTo(0, b.getBoundingClientRect().top + window.scrollY - 240); } });
        await W(600);
        await page.evaluate(() => { const b = document.querySelector('.ic-rp .ic-text .ic-qm'); if (b) b.click(); });
        await W(600);
      } else if (act === 'origText' || act === 'scan') {
        await page.evaluate(() => { const d = document.querySelector('.ic-original'); d.open = true; });
        await W(500);
        if (act === 'origText') await page.evaluate(() => { const b = document.querySelector('.ic-ov-b[data-view="text"]'); if (b) b.click(); });
        await page.evaluate(() => { const d = document.querySelector('.ic-original'); window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY - 150); });
        await W(1500); await page.waitForLoadState('networkidle').catch(() => {}); await W(500);
      } else if (act === 'loupe') {
        await page.evaluate(() => { const b = document.querySelector('.ic-bt-search'); if (b) b.click(); });
        await W(700);
        await page.evaluate(() => { const i = document.querySelector('#ic-rb-sheet input.ic-search'); i.value = 'cornucopia'; i.dispatchEvent(new Event('input', { bubbles: true })); });
        await W(1200);
      }
      await page.screenshot({ path: path.join(OUT, id + '.png') });
      process.stdout.write('.');
    }
    await ctx.close();
  }
  await br.close();
  console.log('\nerrors:', errs.length, errs.slice(0, 5).join(' | '));
})();
