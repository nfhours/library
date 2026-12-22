/* Снимки эталонов (Картари, Рипа 1677) до/после правок общего кода: кадр экрана + разметка страницы.
 * Запуск: BASE=http://localhost:8970/index.html OUT=/путь/к/папке node shots_refs.js   [ONLY=рег.выражение] [SETTLE=мс]
 * Пишет OUT/<vp>-<lang>-<страница>.png и .html (outerHTML корня приложения).
 * Сравнение двух папок — cmp_refs.py (рядом).
 */
const { webkit } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8970/index.html';
const OUT = process.env.OUT || path.join(__dirname, 'out', 'refs'); fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const SETTLE = +process.env.SETTLE || 0;   // доп. пауза перед кадром, мс (для живого сайта)
const W = ms => new Promise(r => setTimeout(r, ms));
const VPS = [
  { name: 'm390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: 'd1180', viewport: { width: 1180, height: 820 }, isMobile: false, hasTouch: false },
];
const Q = { ru: 'Сатурн', en: 'Saturn', fr: 'Saturne' };
const QR = { ru: 'венок', en: 'garland', fr: 'guirlande' };
// [имя, адрес, действие после загрузки]
const PAGES = [
  ['lib', '#/'],
  ['motifs', '#/motifs'],
  ['motifs-icon', '#/motifs/iconologie'],
  ['motifs-cart', '#/motifs/cartari'],
  ['icon-cover', '#/iconologie'],
  ['icon-list', '#/iconologie/list'],
  ['icon-plates', '#/iconologie/plates'],
  ['icon-card', '#/iconologie/p1-1'],
  ['icon-card-orig', '#/iconologie/p1-1', 'orig'],
  ['icon-card-noimg', '#/iconologie/p2-92'],
  ['icon-search', '#/iconologie/list', 'loupeR'],
  ['cart-cover', '#/cartari'],
  ['cart-text', '#/cartari/text'],
  ['cart-plates', '#/cartari/plates'],
  ['cart-plate', '#/cartari/plate/1'],
  ['cart-chapter', '#/cartari/ch/saturno'],
  ['cart-chapter-scan', '#/cartari/ch/saturno', 'scan'],
  ['cart-search', '#/cartari/text', 'loupeC'],
  ['cart-index', '#/cartari/index'],
  ['cart-names', '#/cartari/names'],
];

(async () => {
  const br = await webkit.launch();
  const errs = [];
  for (const vp of VPS) {
    const ctx = await br.newContext({ viewport: vp.viewport, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(vp.name + ' ' + page.url() + ' ' + e.message));
    for (const lang of ['ru', 'en', 'fr']) {
      for (const [name, hash, act] of PAGES) {
        const id = vp.name + '-' + lang + '-' + name;
        if (ONLY && !ONLY.test(id)) continue;
        await page.goto(BASE + '#/', { waitUntil: 'load' });
        await page.evaluate(l => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('ic-lang', l); }, lang);
        await page.goto('about:blank');
        await page.goto(BASE + hash, { waitUntil: 'load' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await W(1800);
        try {
          if (act === 'orig') {
            await page.evaluate(() => { const d = document.querySelector('.ic-original'); d.open = true; d.scrollIntoView(); });
            await W(1200); await page.waitForLoadState('networkidle').catch(() => {}); await W(600);
          } else if (act === 'scan') {
            await page.evaluate(() => { const b = document.querySelector('[data-rb="scan"]'); if (b) b.click(); });
            await W(1500); await page.waitForLoadState('networkidle').catch(() => {}); await W(800);
          } else if (act === 'loupeR' || act === 'loupeC') {
            await page.evaluate(() => { const b = document.querySelector('.ic-bt-search'); if (b) b.click(); });
            await W(700);
            const q = act === 'loupeR' ? QR[lang] : Q[lang];
            await page.evaluate(q => { const i = document.querySelector('#ic-rb-sheet input.ic-search, .ic-rb-sheet input.ic-search'); if (i) { i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); i.form && i.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } }, q);
            await W(1500);
          }
        } catch (e) { errs.push(id + ' action: ' + e.message); }
        if (SETTLE) await W(SETTLE);   // живой сайт: дать картинкам догрузиться и перерисоваться
        await page.screenshot({ path: path.join(OUT, id + '.png') });
        const html = await page.evaluate(() => { const r = document.getElementById('iconologie'); return (r ? r.outerHTML : '') + '\n<!--body-->' + document.body.className + '\n<!--y-->' + Math.round(window.scrollY) + '\n<!--hash-->' + location.hash; });
        fs.writeFileSync(path.join(OUT, id + '.html'), html);
        process.stdout.write('.');
      }
    }
    await ctx.close();
  }
  await br.close();
  fs.writeFileSync(path.join(OUT, '_errors.txt'), errs.join('\n'));
  console.log('\nshots done, page errors:', errs.length);
})();
