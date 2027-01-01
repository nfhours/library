// Сколько кадров отрисовки занимает каждый переход Веррьена (WebKit, 390), и нет ли при переходах к монограммам и обратно кадра,
// где вместо экрана монограмм пустая бумага или пустой круг. BASE — адрес сайта.
const pw = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8977/';
(async () => {
  const b = await pw.webkit.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '?lang=ru#/verrien/m'); await p.waitForSelector('#vr-k button'); await p.waitForTimeout(2500);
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
  // ---------- монограммы и обратно: каждый кадр ----------
  // Поверхность с монограммами (страница или лист над ней), которая видна, обязана нести экран с нарисованным знаком или подсказкой в круге
  const empty = async (name, act) => {
    const r = await p.evaluate(act => new Promise(done => {
      const out = {n:0, seen:0, bad:[]}, t0 = performance.now(), W = innerWidth;
      const look = () => {
        out.n++;
        // хоть одна страница книги непрозрачна и закрывает середину экрана (между едущими листами зазор 24 точки) — иначе видна голая бумага
        const solid = [...document.querySelectorAll('.ic-kl')].some(e => { const r = e.getBoundingClientRect(); if(Math.min(r.right, W) - Math.max(r.left, 0) < W*.4) return false; let o = 1; for(let x = e; x && x.nodeType === 1; x = x.parentNode) o *= +getComputedStyle(x).opacity; return o > .5; });
        if(!solid) out.bad.push(Math.round(performance.now()-t0)+' мс: страницы не видно');
        document.querySelectorAll('.ic-kl.vr-m').forEach(e => {
          const r = e.getBoundingClientRect(); if(Math.min(r.right, W) - Math.max(r.left, 0) < W*.1) return;
          let o = 1; for(let x = e; x && x.nodeType === 1; x = x.parentNode) o *= +getComputedStyle(x).opacity; if(o < .3) return;
          out.seen++;
          const v = e.querySelector('.vr-mg > #vr-vm'), at = Math.round(performance.now()-t0), where = e.closest('.ic-kl-pane') ? 'лист' : 'страница';
          if(!v || v.getBoundingClientRect().height < 200) return out.bad.push(at+' мс, '+where+': пустая бумага');
          const h = [...v.querySelectorAll('#vr-hs > div')], full = h.some(d => { const i = d.querySelector('img'); return d.querySelector('#vr-hint') || (i ? i.complete && i.naturalWidth : d.querySelector('.s')); });
          if(!full) out.bad.push(at+' мс, '+where+': пустой круг');
        });
        if(performance.now()-t0 < 1300) requestAnimationFrame(look); else done(out);
      };
      if(act === 'back') history.back(); else document.querySelector(act).click();
      look();
    }), act);
    const ok = !r.bad.length && r.seen > 0; if(!ok) bad++;
    console.log((ok ? 'ok  ' : 'ПУСТО') + ' ' + name + ': кадров ' + r.n + ', с монограммами ' + r.seen + ', пустых ' + r.bad.length + (r.bad.length ? ' (' + r.bad[0] + ' … ' + r.bad[r.bad.length-1] + ')' : ''));
    await p.waitForTimeout(250);
  };
  const T = x => `.ic-booktabs a[href="#/verrien${x}"]`;
  await p.click(T('/m')); await p.waitForTimeout(1200);
  if(!await p.evaluate(() => document.querySelector('#vr-k .on'))) await p.click('#vr-k [data-c="A"]');
  await p.waitForTimeout(700);
  for (const [n, x] of [['книга', ''], ['эмблемы', '/e'], ['аллегории', '/a'], ['гербы', '/g']]) {
    await empty('монограммы -> ' + n, T(x)); await empty(n + ' -> монограммы', T('/m'));
  }
  await p.click(T('/e')); await p.waitForTimeout(1000); await p.click('#iconologie > .ic-kl .ic-kl-row'); await p.waitForTimeout(1200);
  await empty('статья -> монограммы', T('/m'));
  await empty('монограммы -> эмблемы', T('/e')); await empty('«назад» к монограммам', 'back');
  await p.click(T('')); await p.waitForTimeout(1000); await empty('книга: «назад» к монограммам', 'back'); await p.click(T('')); await p.waitForTimeout(900); await p.click('#iconologie > .ic-kl a.vr-k1'); await p.waitForTimeout(1100); await empty('монограммы: «назад» к книге', 'back'); await p.click(T('/m')); await p.waitForTimeout(1100);
  // «Стереть»: круг с подсказкой, возврат к нему
  await p.evaluate(() => { while (document.querySelector('#vr-k .on')) document.querySelector('#vr-er').click(); }); await p.waitForTimeout(600);
  await empty('монограммы без букв -> гербы', T('/g')); await empty('гербы -> монограммы без букв', T('/m'));
  // барабаны и место в списке похожих живут при переходе
  await p.click('#vr-k [data-c="M"]'); await p.click('.u [data-t="2"]'); await p.waitForTimeout(700);
  await empty('барабаны -> эмблемы', T('/e')); await empty('эмблемы -> барабаны', T('/m'));
  const d = await p.evaluate(() => [...document.querySelectorAll('#iconologie .d')].map(e => Math.round(e.scrollTop/58)).join());
  if (d !== '12,0,0') { bad++; console.log('БАРАБАНЫ сбились', d); } else console.log('ok   барабаны на месте');
  // первое нажатие сразу после посадки листа не теряется
  await p.click('.u [data-t="1"]'); await p.click(T('/g')); await p.waitForTimeout(1200);
  const lost = await p.evaluate(sel => new Promise(done => { document.querySelector(sel).click(); (function w(){
    const v = document.querySelector('#iconologie > .ic-kl.vr-m #vr-vm'); if (!v) return requestAnimationFrame(w);
    const b = v.querySelector('#vr-k [data-c="S"]'), r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left+r.width/2, r.top+r.height/2);
    if (t) t.dispatchEvent(new MouseEvent('click', {bubbles:true})); setTimeout(() => done(b.classList.contains('on') ? '' : 'попало в ' + (t && (t.id || t.className))), 500); })(); }), T('/m'));
  if (lost) { bad++; console.log('НАЖАТИЕ потеряно:', lost); } else console.log('ok   нажатие сразу после посадки листа принято');
  console.log('провалов:', bad, 'ошибок страницы:', errs.length, errs.join('; '));
  await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
