/* Камерарий: node tools/playwright-check/check_camerarius.js [адрес] [vse|vid] [chromium|webkit]
   vse — 400 эмблем на трёх языках: открываются, гравюра загружена, объяснение есть, текст посимвольно равен entries.json папки книги (без деления на абзацы).
   vid — вид и поведение: ширины 390/768/1280, меню, листание, «К списку», «назад», смена языка, консоль, сдвиг вбок, места под картинки.
   Сервер: python3 tools/serve_local.py --port 8977 --ripa1603 ~/Projects/ripa-1603 --camerarius ~/Projects/camerarius */
const pw = require('playwright'), fs = require('fs'), os = require('os');
const BASE = process.argv[2] || 'http://localhost:8977/', MODE = process.argv[3] || '', ENG = process.argv[4] ? [process.argv[4]] : ['chromium', 'webkit'];
let bad = 0, n = 0; const ok = (name, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', name, x === undefined ? '' : String(x).slice(0, 400)); } };
const W = ms => new Promise(r => setTimeout(r, ms));
async function page(b, w, lang, still){
  const c = await b.newContext({viewport:{width:w, height:w < 700 ? 800 : 900}, hasTouch:w < 1000, reducedMotion:still ? 'reduce' : 'no-preference'}), p = await c.newPage();
  p.errs = []; p.on('console', m => { if(m.type() === 'error' || m.type() === 'warning') p.errs.push(m.text()); }); p.on('pageerror', e => p.errs.push('ERR '+e.message));
  await c.addInitScript(l => { if(!localStorage.getItem('ic-lang')) localStorage.setItem('ic-lang', l); }, lang); return p;
}
async function vse(b){
  const src = {}; JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/camerarius/entries.json', 'utf8')).forEach(e => src[e.id.slice(4)] = e);
  await Promise.all(['ru','en','fr'].flatMap(L => [1,2,3,4].map(async P => {
    const p = await page(b, 390, L, true), first = P+'-001'; await p.goto(BASE+'?v'+L+P+'#/camerarius/'+first); await p.waitForSelector('.ic-cam-txt:not(.ic-cam-wait)');
    let cnt = 0;
    for(let i = 1; i <= 100; i++){
      const id = P+'-'+String(i).padStart(3, '0');
      const r = await p.evaluate(async id => {
        if(!location.hash.endsWith(id)) location.replace('#/camerarius/'+id);
        const t0 = Date.now(), q = s => document.querySelector(s), good = () => { const h = q('.ic-cam-hero'); return h && h.src.endsWith('/'+id+'.webp') && h.complete && q('.ic-cam-txt:not(.ic-cam-wait)'); };
        while(!good() && Date.now()-t0 < 15000) await new Promise(r => setTimeout(r, 15));
        const h = q('.ic-cam-hero'), x = q('.ic-cam-txt');
        return {img:h && h.naturalWidth, h1:q('.ic-cam h1').textContent, g:q('.ic-cam-g').textContent, big:q('.ic-cam-big').textContent, motto:q('.ic-cam-motto p').textContent, la:q('.ic-cam-motto [lang]').textContent,
          num:q('.ic-cam-num').textContent, sheets:document.querySelectorAll('.ic-cam-sheet h2').length, txt:[...x.children].map(c => c.innerHTML.split('<br>').map(s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent; }).join('\n')).join('\n')};
      }, id);
      const e = src[id][L], want = [...e.distich, ...e.text.flatMap(t => t.s)].join('\n'), one = s => s.replace(/[ \n]/g, ' ');
      ok(L+' '+id+' гравюра', r.img > 700, r.img); ok(L+' '+id+' подпись, смысл, объяснение', r.h1 && r.g && r.big.length > 20);
      ok(L+' '+id+' девиз', r.motto.includes(e.motto) && r.la === src[id].motto, r.motto); ok(L+' '+id+' текст', one(r.txt) === one(want), one(r.txt).slice(0, 80)); ok(L+' '+id+' номер', r.num.startsWith(i+' ') && r.num.endsWith(' 100'), r.num); cnt++;
    }
    ok(L+P+' консоль', !p.errs.length, p.errs); ok(L+P+' все 100', cnt === 100); await p.context().close();
  })));
}
async function vid(b, eng, w){
  const p = await page(b, w, 'ru'), T = eng+' '+w+' '; const st = () => p.evaluate(() => ({h:location.hash, y:Math.round(scrollY), sw:document.documentElement.scrollWidth-innerWidth, tab:(document.querySelector('.ic-cam-nav a.on')||{}).textContent, h1:(document.querySelector('.ic-cam h1')||{}).textContent, fl:!!document.querySelector('.ic-cam-fl:not(.ic-cam-flout)')}));
  const see = s => p.waitForSelector(s, {timeout:20000});
  // мелкий текст, вкладки в экране
  const small = () => p.evaluate(() => { const bad = []; const tw = document.createTreeWalker(document.querySelector('.ic-cam'), 4); while(tw.nextNode()){ const e = tw.currentNode.parentElement; if(tw.currentNode.nodeValue.trim() && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 18) bad.push(e.className+':'+tw.currentNode.nodeValue.slice(0, 20)); } return bad; });
  await p.goto(BASE+'?a'+w+'#/camerarius'); await see('.ic-cam-covers'); await W(900);
  for(const L of ['fr','en','ru']){
    await p.evaluate(l => document.querySelector('#back-bar-lang [data-lang="'+l+'"], .ic-lang-b[data-lang="'+l+'"]').click(), L); await W(700);
    const m = await p.evaluate(() => [...document.querySelectorAll('.ic-cam-nav a')].map(a => { const r = a.getBoundingClientRect(), l = a.querySelector('span'); return [r.left >= 0 && r.right <= innerWidth, l.scrollWidth <= l.clientWidth+1, parseFloat(getComputedStyle(a).fontSize)]; }));
    ok(T+L+' пять вкладок видны целиком', m.length === 5 && m.every(x => x[0] && x[1] && x[2] >= 18), JSON.stringify(m));
    for(const h of ['', '/plants', '/animals', '/birds', '/fish', '/1-083', '/3-041']){
      await p.evaluate(x => { location.hash = '#/camerarius'+x; }, h); await W(650);
      const s = await st(); ok(T+L+h+' открыта, вбок не едет', s.h === '#/camerarius'+h && s.sw <= 0 && s.h1, JSON.stringify(s)); if(w === 390){ const q = await small(); ok(T+L+h+' не мельче 18', !q.length, q); }
    }
    await p.evaluate(() => { location.hash = '#/camerarius'; }); await W(600);
  }
  // места под картинки заняты заранее: страница не меняет высоту, пока они грузятся
  for(const h of ['', '/birds', '/2-057']){
    const q = await page(b, w, 'ru'); await q.route(/\.webp/, async r => { await W(1500); r.continue(); }); await q.goto(BASE+'?s'+w+'#/camerarius'+h); await q.waitForSelector('.ic-cam h1'); await q.evaluate(() => document.fonts.ready); await W(500);
    const a = await q.evaluate(() => document.querySelector('.ic-cam').offsetHeight); await W(2600); const c = await q.evaluate(() => document.querySelector('.ic-cam').offsetHeight); ok(T+h+' без скачков при загрузке', a === c, a+' → '+c); await q.context().close();
  }
  // часть → эмблема → назад той же строкой
  await p.evaluate(() => { location.hash = '#/camerarius/birds'; }); await see('.ic-cam-row'); await W(2600);   // первые секунды страница держит своё место
  await p.evaluate(() => { window.dispatchEvent(new Event('wheel')); const r = document.querySelector('[data-id="3-041"]').getBoundingClientRect(); scrollTo(0, scrollY+r.top-300); }); await W(400); const y0 = (await st()).y;
  const tap = s => w < 1000 ? p.tap(s) : p.click(s);
  await tap('[data-id="3-041"]'); await see('.ic-cam-fl'); await W(900); let s = await st(); ok(T+'эмблема сверху, кнопка есть', s.h.endsWith('3-041') && s.y === 0 && s.fl, JSON.stringify(s));
  const box = await p.evaluate(() => { const r = document.querySelector('.ic-cam-fl').getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, r.bottom <= innerHeight]; }); ok(T+'кнопка в экране', box.every(Boolean), box);
  await tap('.ic-cam-bk'); await W(1000); s = await st(); ok(T+'«К списку» — та же строка', s.h.endsWith('/birds') && Math.abs(s.y-y0) <= 2 && !s.fl, JSON.stringify([y0, s]));
  await tap('[data-id="3-041"]'); await see('.ic-cam-fl'); await W(700); await p.goBack(); await W(1000); s = await st(); ok(T+'«назад» браузера — та же строка', s.h.endsWith('/birds') && Math.abs(s.y-y0) <= 2, JSON.stringify([y0, s]));
  // листание: кнопка, клавиши, круг; список показывает строку последней эмблемы
  await tap('[data-id="3-041"]'); await see('.ic-cam-fl'); await W(700); await tap('.ic-cam-fl [data-d="1"]'); await W(700); await p.keyboard.press('ArrowRight'); await W(700); s = await st(); ok(T+'кнопка и стрелка: 43', s.h.endsWith('3-043'), s.h);
  for(let i = 0; i < 20; i++){ await p.keyboard.press('ArrowRight'); await W(60); } await W(800); s = await st(); ok(T+'быстрое листание: 63', s.h.endsWith('3-063'), s.h);
  await tap('.ic-cam-bk'); await W(1100); const vis = await p.evaluate(() => { const r = document.querySelector('[data-id="3-063"]').getBoundingClientRect(); return [location.hash, r.top > document.getElementById('ic-stack').getBoundingClientRect().bottom-1, r.bottom < innerHeight]; }); ok(T+'после листания видна строка 63', vis[1] && vis[2], vis);
  if(w === 390){   // палец
    await p.evaluate(() => { location.hash = '#/camerarius/3-100'; }); await see('.ic-cam-fl'); await W(700);
    await p.evaluate(() => { const el = document.querySelector('.ic-cam-hero'), f = (t, x, y) => { const e = new Event(t, {bubbles:true, cancelable:true}), q = {clientX:x, clientY:y}; e.touches = t === 'touchend' ? [] : [q]; e.changedTouches = [q]; el.dispatchEvent(e); }; f('touchstart', 300, 300); f('touchmove', 240, 302); f('touchmove', 150, 305); f('touchend', 150, 305); }); await W(800); s = await st(); ok(T+'палец влево: по кругу к 1', s.h.endsWith('3-001'), s.h);
  }
  // полный текст, смена языка его не сворачивает
  await p.evaluate(() => { location.hash = '#/camerarius/3-100'; }); await see('.ic-cam-more'); await W(700); const h0 = await p.evaluate(() => document.querySelector('.ic-cam-txt').offsetHeight); await p.click('.ic-cam-more'); await W(200);
  let f = await p.evaluate(() => [document.querySelector('.ic-cam-txt').offsetHeight, !!document.querySelector('.ic-cam-more')]); ok(T+'текст раскрыт', h0 <= 216 && f[0] > 600 && !f[1], [h0, f]);
  await p.evaluate(() => document.querySelector('#back-bar-lang [data-lang="en"], .ic-lang-b[data-lang="en"]').click()); await W(1200); f = await p.evaluate(() => [document.querySelector('.ic-cam-txt').offsetHeight, !!document.querySelector('.ic-cam-more'), document.querySelector('.ic-cam h1').textContent]); ok(T+'после смены языка раскрыт', f[0] > 600 && !f[1] && f[2] === 'Phoenix', f);
  // прямая ссылка и «К списку» без истории; чужой адрес; ничего не смешивается
  const d = await page(b, w, 'ru'); await d.goto(BASE+'?d'+w+'#/camerarius/4-050'); await d.waitForSelector('.ic-cam-fl'); await W(900); await d.click('.ic-cam-bk'); await W(1300);
  const dv = await d.evaluate(() => { const r = document.querySelector('[data-id="4-050"]').getBoundingClientRect(); return [location.hash, r.top > 90 && r.bottom < innerHeight, [...document.querySelectorAll('.ic-cam *')].filter(e => getComputedStyle(e).mixBlendMode !== 'normal').length]; }); ok(T+'прямая ссылка → «К списку» к своей строке, смешивания нет', dv[0].endsWith('/fish') && dv[1] && dv[2] === 0, dv);
  await d.evaluate(() => { location.hash = '#/camerarius/zzz'; }); await W(900); ok(T+'неверный адрес → «Книга»', await d.evaluate(() => location.hash === '#/camerarius' && !!document.querySelector('.ic-cam-covers')));
  await d.evaluate(() => { location.hash = '#/'; }); await W(1500); const row = await d.evaluate(() => { const r = document.querySelector('.ic-lib-row[data-slug="camerarius"]'); return r && [r.getAttribute('aria-disabled'), (r.querySelector('.ic-lib-tag')||{}).textContent, r.querySelector('img').naturalWidth]; }); ok(T+'в списке «в работе», не открывается', row && row[0] === 'true' && row[1] && row[2] > 0, row);
  ok(T+'консоль', !p.errs.length && !d.errs.length, p.errs.concat(d.errs)); await d.context().close(); await p.context().close();
}
(async () => {
  await Promise.all(ENG.map(async eng => { const b = await pw[eng].launch();
    if(MODE !== 'vid' && eng === ENG[0]) await vse(b);
    if(MODE !== 'vse') await Promise.all([390, 768, 1280].map(w => vid(b, eng, w).catch(e => ok(eng+' '+w+' до конца', false, e.message))));
    await b.close(); }));
  console.log((bad ? 'ОШИБОК '+bad : 'ВСЁ ВЕРНО')+' из '+n); process.exit(bad ? 1 : 0);
})();
