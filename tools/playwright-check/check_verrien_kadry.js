// Сколько кадров отрисовки занимает каждый переход Веррьена (WebKit, 390). BASE — адрес сайта.
const pw = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8977/';
(async () => {
  const b = await pw.webkit.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '?lang=ru#/verrien'); await p.waitForSelector('#vr-k button'); await p.waitForTimeout(2500);
  let bad = 0;
  const frames = async (name, sel, min) => {
    const n = await p.evaluate(sel => new Promise(done => {
      const sig = () => [...document.querySelectorAll('.ic-kl-pane, .ic-kl-row, .ic-kl-row img, #vr-vm, #vr-vm *, #vr-big, #vr-big *, .ic-kl h1')].slice(0, 320).map(e => {
        const r = e.getBoundingClientRect(), c = getComputedStyle(e);
        return [r.x, r.y, r.width].map(Math.round).join() + ':' + (+c.opacity).toFixed(2) + c.backgroundColor + c.color;
      }).join('|');
      let last = sig(), n = 0; const t0 = performance.now();
      const step = () => { const s = sig(); if (s !== last) n++; last = s; if (performance.now() - t0 < 1500) requestAnimationFrame(step); else done(n); };
      document.querySelector(sel).click(); requestAnimationFrame(step);
    }), sel);
    const ok = n >= (min || 2); if (!ok) bad++;
    console.log((ok ? 'ok  ' : 'МАЛО') + ' ' + name + ': ' + n + ' кадров');
    await p.waitForTimeout(600);
  };
  for (const c of ['A', 'S', 'M']) await frames('буква ' + c, `#vr-k [data-c="${c}"]`);
  await frames('круг: бумага', '#vr-th'); await frames('круг: тёмный', '#vr-th');
  await frames('вкладка Эмблемы', '.ic-booktabs a[href="#/verrien/e"]');
  await frames('Плиткой', '#iconologie .ic-kl-sw [data-v="grid"]', 15);
  await frames('Списком', '#iconologie .ic-kl-sw [data-v="list"]', 15);
  await frames('открыть', '#iconologie > .ic-kl .ic-kl-row');
  await frames('соседняя', '.ic-kl-menu [data-d="1"]');
  await frames('предыдущая', '.ic-kl-menu [data-d="-1"]');
  await frames('назад', '.ic-kl-menu .ic-kl-home');
  await frames('смена темы', '.ic-kl-gr .ic-kl-grs button[data-g="1"]');
  console.log('провалов:', bad, 'ошибок страницы:', errs.length, errs.join('; '));
  await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
