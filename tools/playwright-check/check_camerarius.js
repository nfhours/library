/* Камерарий: node tools/playwright-check/check_camerarius.js [адрес] [vse|vid] [chromium|webkit] [ширина]
   Нагруженная машина: Chromium перестаёт выдавать кадры, и нажатие на группу «застывает» — запускать по одной ширине; CHAST делит прогон на части.
   vse — 400 эмблем на трёх языках: открываются, гравюра загружена, объяснение есть, текст посимвольно равен entries.json папки книги (без деления на абзацы).
   vse — ещё и списки: порядок и названия групп, слово-смысл, девиз, объяснение целиком, оба вида.
   vid — вид и поведение: ширины 360/390/768/1280, меню, группы, два вида, листание, «К книге», «К списку», «назад», смена языка, консоль, сдвиг вбок, места под картинки.
   Сервер: python3 tools/serve_local.py --port 8977 --ripa1603 ~/Projects/ripa-1603 --camerarius ~/Projects/camerarius */
const pw = require('playwright'), fs = require('fs'), os = require('os');
const BASE = process.argv[2] || 'http://localhost:8977/', MODE = process.argv[3] || '', ENG = process.argv[4] ? [process.argv[4]] : ['chromium', 'webkit'];
const GR = JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/camerarius/podacha/gruppy.json', 'utf8')), PT = ['plants','animals','birds','fish'], ORD = PT.map(p => GR[p].flatMap(g => g.ids)), nx = (id, k) => { const L = ORD[id[0]-1]; return L[(L.indexOf(id)+k+100)%100]; }, no = id => ORD[id[0]-1].indexOf(id)+1;   // порядок эмблем: по группам
let bad = 0, n = 0; const ok = (name, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', name, x === undefined ? '' : String(x).slice(0, 400)); } };
const W = ms => new Promise(r => setTimeout(r, ms));
async function page(b, w, lang, still){
  const c = await b.newContext({viewport:{width:w, height:w < 700 ? 800 : 900}, hasTouch:w < 1000, reducedMotion:still ? 'reduce' : 'no-preference'}), p = await c.newPage();
  p.errs = []; p.on('console', m => { if(m.type() === 'error' || m.type() === 'warning') p.errs.push(m.text()); }); p.on('pageerror', e => p.errs.push('ERR '+e.message));
  await c.addInitScript(l => { if(!localStorage.getItem('ic-lang')) localStorage.setItem('ic-lang', l); }, lang); return p;
}
async function vse(b){
  const src = {}; JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/camerarius/entries.json', 'utf8')).forEach(e => src[e.id.slice(4)] = e);
  const site = {}; JSON.parse(fs.readFileSync(os.homedir()+'/Projects/camerarius/entries.json', 'utf8')).items.forEach(e => site[e.id] = e);
  await Promise.all(['ru','en','fr'].flatMap(L => [1,2,3,4].map(async P => {
    const p = await page(b, 390, L, true), first = ORD[P-1][0]; await p.goto(BASE+'?v'+L+P+'#/camerarius/'+first); await p.waitForSelector('.ic-cam-txt:not(.ic-cam-wait)');
    let cnt = 0;
    for(let i = 1; i <= 100; i++){
      const id = ORD[P-1][i-1];
      const r = await p.evaluate(async id => {
        if(!location.hash.endsWith(id)) location.replace('#/camerarius/'+id);
        const t0 = Date.now(), q = s => document.querySelector(s), good = () => { const h = q('.ic-cam-hero'); return h && h.src.split('?')[0].endsWith('/'+id+'.webp') && h.complete && q('.ic-cam-txt:not(.ic-cam-wait)'); };
        while(!good() && Date.now()-t0 < 15000) await new Promise(r => setTimeout(r, 15));
        const h = q('.ic-cam-hero'), x = q('.ic-cam-txt');
        return {img:h && h.naturalWidth, h1:q('.ic-cam h1').textContent, g:q('.ic-cam-g').textContent, big:q('.ic-cam-big').textContent, motto:q('.ic-cam-motto p').textContent, la:q('.ic-cam-motto [lang]').textContent,
          sheets:document.querySelectorAll('#iconologie .ic-cam-sheet h2').length, txt:[...x.children].map(c => c.innerHTML.split('<br>').map(s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent; }).join('\n')).join('\n')};
      }, id);
      const e = src[id][L], want = [...e.distich, ...e.text.flatMap(t => t.s)].join('\n'), one = s => s.replace(/[ \n\u00a0]/g, ' ');
      ok(L+' '+id+' гравюра', r.img > 700, r.img); ok(L+' '+id+' подпись, смысл, объяснение', r.h1 && r.g && r.big.length > 20);
      if(L === 'fr') ok('fr '+id+' кавычки не отрываются от слов', !/« |« | »/.test(r.txt+r.motto+r.big) && !/«[ \n]|[ \n]»/.test(r.txt+r.motto+r.big)); ok(L+' '+id+' девиз', one(r.motto).includes(one(e.motto)) && r.la === src[id].motto, r.motto); ok(L+' '+id+' текст', one(r.txt) === one(want), one(r.txt).slice(0, 80)); cnt++;
    }
    for(const v of ['list','grid']){
      await p.evaluate(([v, h]) => { localStorage.setItem('ic-cam-view', v); location.hash = h; }, [v, '#/camerarius/'+PT[P-1]]); if(v === 'grid') await p.click('#iconologie .ic-kl-sw [data-v="grid"]'); await p.waitForSelector('#iconologie .ic-kl-'+v); await W(300);
      const r = await p.evaluate(() => { const t = e => e ? e.textContent.replace(/\u00ad/g, '') : null; return [...document.querySelectorAll('#iconologie .ic-kl-secs .ic-kl-sec')].map(s => [t(s.querySelector('h2')), [...s.querySelectorAll('.ic-kl-row')].map(a => [a.dataset.id, t(a.querySelector('b')), (i => i && getComputedStyle(i).display === 'none' ? null : t(i))(a.querySelector('i')), t(a.querySelector('.ic-kl-tx > span')), a.querySelector('img').alt, a.textContent.includes('\u00ad')])]); });
      ok(L+P+v+' группы', JSON.stringify(r.map(g => [g[0], g[1].map(x => x[0])])) === JSON.stringify(GR[PT[P-1]].map(g => [g[L], g.ids])));
      const sp = s => s.replace(/[\u00a0\u202f]/g, ' ');
      for(const x of r.flatMap(g => g[1])){ const e = site[x[0]]; ok(L+' '+x[0]+' '+v+' смысл, девиз, объяснение', sp(x[1]) === sp(e.g[L]) && sp(x[3]) === sp(e.m[L]) && (v === 'grid' ? x[2] === null : sp(x[2]).slice(1, -1).trim() === sp(e.mo[L]) && /^[«“]/.test(x[2])) && sp(x[4]).includes(sp(e.who[L])), JSON.stringify(x)); }
    }
    ok(L+P+' консоль', !p.errs.length, p.errs); ok(L+P+' все 100', cnt === 100); await p.context().close();
  })));
}
const CH = x => !process.env.CHAST || process.env.CHAST.split(',').includes(x);   // долгий прогон по частям: CHAST=ru | en | fr (группы этого языка) | ost (всё остальное)
async function vid(b, eng, w){
  const p = await page(b, w, 'ru'), T = eng+' '+w+' '; const st = () => p.evaluate(() => ({h:location.hash, y:Math.round(scrollY), sw:document.documentElement.scrollWidth-innerWidth, tab:(document.querySelector('.ic-kl-nav a.on')||{}).textContent, h1:(document.querySelector('.ic-cam h1')||{}).textContent, fl:!!document.querySelector('.ic-kl-menu:not(.ic-kl-menuout)')}));
  const see = s => p.waitForSelector(s, {timeout:20000});
  if(CH('ost')){
  // мелкий текст, вкладки в экране
  const small = () => p.evaluate(() => { const bad = []; const tw = document.createTreeWalker(document.querySelector('.ic-cam'), 4); while(tw.nextNode()){ const e = tw.currentNode.parentElement; if(tw.currentNode.nodeValue.trim() && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 18) bad.push(e.className+':'+tw.currentNode.nodeValue.slice(0, 20)); } return bad; });
  await p.goto(BASE+'?a'+w+'#/camerarius'); await see('.ic-cam-covers'); await W(900);
  for(const L of ['fr','en','ru']){
    await p.evaluate(l => document.querySelector('#back-bar-lang [data-lang="'+l+'"], .ic-lang-b[data-lang="'+l+'"]').click(), L); await W(700);
    const m = await p.evaluate(() => [...document.querySelectorAll('.ic-kl-nav a')].map(a => { const r = a.getBoundingClientRect(), l = a.querySelector('span'); return [r.left >= 0 && r.right <= innerWidth, l.scrollWidth <= l.clientWidth+1, parseFloat(getComputedStyle(a).fontSize)]; }));
    ok(T+L+' пять вкладок видны целиком', m.length === 5 && m.every(x => x[0] && x[1] && x[2] >= (w < 380 ? 17 : 18)), JSON.stringify(m));
    for(const h of ['', '/plants', '/animals', '/birds', '/fish', '/1-083', '/3-041']){
      await p.evaluate(x => { location.hash = '#/camerarius'+x; }, h); await W(650);
      const s = await st(); ok(T+L+h+' открыта, вбок не едет', s.h === '#/camerarius'+h && s.sw <= 0 && s.h1, JSON.stringify(s)); if(w < 700){ const q = await small(); ok(T+L+h+' не мельче 18', !q.length, q); }
    }
    await p.evaluate(() => { location.hash = '#/camerarius'; }); await W(600);
  }
  // места под картинки заняты заранее: страница не меняет высоту, пока они грузятся
  for(const h of ['', '/birds', '/2-057']){
    const q = await page(b, w, 'ru'); await q.route(/\.webp/, async r => { await W(1500); r.continue(); }); await q.goto(BASE+'?s'+w+'#/camerarius'+h); await q.waitForSelector('.ic-cam h1'); await q.evaluate(() => document.fonts.ready); await W(500);
    const a = await q.evaluate(() => document.querySelector('.ic-cam').offsetHeight); await W(2600); const c = await q.evaluate(() => document.querySelector('.ic-cam').offsetHeight); ok(T+h+' без скачков при загрузке', a === c, a+' → '+c); await q.context().close();
  }
  // часть → эмблема → назад той же строкой
  await p.evaluate(() => { location.hash = '#/camerarius/birds'; }); await see('.ic-kl-row'); await W(2600);   // первые секунды страница держит своё место
  await p.evaluate(() => { window.dispatchEvent(new Event('wheel')); const r = document.querySelector('[data-id="3-041"]').getBoundingClientRect(); scrollTo(0, scrollY+r.top-300); }); await W(400); const y0 = (await st()).y;
  const tap = s => w < 1000 ? p.tap(s) : p.click(s);
  await tap('#iconologie [data-id="3-041"]'); await see('.ic-kl-menu.ic-kl-up'); await W(900); let s = await st(); ok(T+'эмблема сверху, кнопка есть', s.h.endsWith('3-041') && s.y === 0 && s.fl, JSON.stringify(s));
  const box = await p.evaluate(() => { const r = document.querySelector('.ic-kl-menu.ic-kl-up').getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, r.bottom <= innerHeight]; }); ok(T+'кнопка в экране', box.every(Boolean), box);
  await tap('.ic-kl-home'); await W(1000); s = await st(); ok(T+'«К списку» — та же строка', s.h.endsWith('/birds') && Math.abs(s.y-y0) <= 2 && !s.fl, JSON.stringify([y0, s]));
  await tap('#iconologie [data-id="3-041"]'); await see('.ic-kl-menu.ic-kl-up'); await W(700); await p.goBack(); await W(1000); s = await st(); ok(T+'«назад» браузера — та же строка', s.h.endsWith('/birds') && Math.abs(s.y-y0) <= 2, JSON.stringify([y0, s]));
  // листание: кнопка, клавиши, круг; список показывает строку последней эмблемы
  await tap('#iconologie [data-id="3-041"]'); await see('.ic-kl-menu.ic-kl-up'); await W(700); await tap('.ic-kl-menu [data-d="1"]'); await W(700); await p.keyboard.press('ArrowRight'); await W(700); s = await st(); ok(T+'кнопка и стрелка: через одну', s.h.endsWith(nx('3-041', 2)), s.h);
  for(let i = 0; i < 20; i++){ await p.keyboard.press('ArrowRight'); await W(60); } await W(800); s = await st(); ok(T+'быстрое листание: ещё 20', s.h.endsWith(nx('3-041', 22)), s.h);
  await tap('.ic-kl-home'); await W(1100); const vis = await p.evaluate(i => { const r = document.querySelector('#iconologie [data-id="'+i+'"]').getBoundingClientRect(); return [location.hash, r.top > document.querySelector('#iconologie .ic-kl-gr').getBoundingClientRect().bottom-1, r.bottom < innerHeight]; }, nx('3-041', 22)); ok(T+'после листания видна строка последней', vis[1] && vis[2], vis);
  await p.evaluate(i => { location.hash = '#/camerarius/'+i; }, ORD[2][99]); await W(800); await p.keyboard.press('ArrowRight'); await W(800); s = await st(); ok(T+'по кругу: с последней к первой', s.h.endsWith(ORD[2][0]), s.h);
  if(w === 390){   // палец
    await p.evaluate(() => { location.hash = '#/camerarius/'+'3-100'; }); await see('.ic-kl-menu.ic-kl-up'); await W(700);
    await p.evaluate(() => { const el = document.querySelector('.ic-cam-hero'), f = (t, x, y) => { const e = new Event(t, {bubbles:true, cancelable:true}), q = {clientX:x, clientY:y}; e.touches = t === 'touchend' ? [] : [q]; e.changedTouches = [q]; el.dispatchEvent(e); }; f('touchstart', 300, 300); f('touchmove', 240, 302); f('touchmove', 150, 305); f('touchend', 150, 305); }); await W(800); s = await st(); ok(T+'палец влево: следующая по группам', s.h.endsWith(nx('3-100', 1)), s.h);
  }
  // текст сразу целиком; кнопка в 8px от низа и не закрывает последнюю строку
  await p.evaluate(() => { location.hash = '#/camerarius/3-002'; }); await W(1200); await p.evaluate(() => { window.dispatchEvent(new Event('wheel')); scrollTo(0, 1e6); }); await W(500);
  let f = await p.evaluate(() => { const r = document.querySelector('.ic-kl-menu.ic-kl-up').getBoundingClientRect(), t = [...document.querySelectorAll('#iconologie .ic-cam-txt p')].pop().getBoundingClientRect(); return [document.querySelector('.ic-cam-txt').offsetHeight, document.querySelectorAll('.ic-cam-more,.ic-cam-cut').length, Math.round(innerHeight-r.bottom), Math.round(r.top-t.bottom)]; }); ok(T+'текст целиком, кнопка у края, строка не закрыта', f[0] > (w < 700 ? 900 : 400) && !f[1] && f[2] === 0 && f[3] >= 30, f);
  }
  // группы: каждая кнопка, обе высоты шапки, вниз и вверх; оба вида; ничего не вылезает
  for(const L of ['ru','en','fr'].filter(l => CH(l))){ const g = await page(b, w, L);
    for(const v of ['list','grid']) for(const part of L === 'ru' ? PT : ['birds']){
      await g.goto(BASE+'?g'+w+L+v+part+'#/camerarius/'+part); await g.waitForSelector('.ic-kl-row'); await W(500);
      if(v === 'grid' && await g.locator('.ic-kl-list').count()){ await g.click('.ic-kl-sw [data-v="grid"]'); await W(500); }
      const over = await g.evaluate(async () => { await document.fonts.ready; const o = []; for(const e of document.querySelectorAll('#iconologie .ic-kl-tx > *, .ic-kl-secs h2')){ if(e.scrollWidth > e.clientWidth+1) o.push(e.textContent); const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(), z = e.getBoundingClientRect(); if(q.right > z.right+1.5 || q.left < z.left-1.5) o.push(e.textContent); } const B = [...document.querySelectorAll('.ic-kl-grs button,.ic-kl-sw button')]; return [o, B.every(x => x.offsetHeight >= 44 && parseFloat(getComputedStyle(x).fontSize) >= 18), document.documentElement.scrollWidth-innerWidth]; });
      ok(T+L+v+part+' слова целы, кнопки ≥44 и ≥18', !over[0].length && over[1] && over[2] <= 0, over);
      const ed = await g.evaluate(() => { const q = document.querySelector('.ic-kl-gr').getBoundingClientRect(); return [q.left, document.documentElement.clientWidth-q.right, q.top+1-document.getElementById('ic-stack').offsetHeight]; }); ok(T+L+v+part+' ряд групп до краёв окна', ed.every(x => Math.abs(x) < 1.5), ed);
      const N = GR[part].length, seq = part === 'birds' ? [4, 1, N-1, N-2, 0] : [N-1, 1];
      for(const k of seq){ await g.evaluate(k => { window.dispatchEvent(new Event('touchstart')); document.querySelectorAll('.ic-kl-grs button')[k].click(); }, k); await W(1200); await g.evaluate(async () => { let y = -1, x = -1, n = 0; const t0 = performance.now(), r = document.querySelector('.ic-kl-grs'); while(n < 5 && performance.now()-t0 < 6000){ await new Promise(f => setTimeout(f, 100)); n = scrollY === y && r.scrollLeft === x ? n+1 : 0; y = scrollY; x = r.scrollLeft; } });
        const j = await g.evaluate(k => { const h = document.querySelectorAll('#iconologie .ic-kl-secs h2')[k].getBoundingClientRect(), q = document.querySelector('.ic-kl-gr').getBoundingClientRect(), z = document.getElementById('ic-stack').getBoundingClientRect(), c = document.querySelector('.ic-kl-grs [aria-current]'), cr = c.getBoundingClientRect(); return {y:scrollY, gap:Math.round(h.top-q.bottom), stick:Math.round(q.top-z.bottom), cur:[...c.parentNode.children].indexOf(c), vis:cr.left >= -1 && cr.right <= innerWidth+1, end:scrollY+innerHeight >= document.documentElement.scrollHeight-2, sec:document.querySelectorAll('#iconologie .ic-kl-secs .ic-kl-sec').length}; }, k);
        ok(T+L+v+part+' группа '+k, (k ? j.gap === 14 : j.y === 0) && j.stick === -1 && (j.cur === k || j.end) && j.vis && j.sec === N, JSON.stringify(j)); }
    }
    // смена вида посреди страницы: та же эмблема там же; вид запомнен и общий для частей
    await g.evaluate(() => { window.dispatchEvent(new Event('wheel')); scrollTo(0, 3000); }); await W(900);
    const top = () => g.evaluate(() => { const e = document.querySelector('#iconologie .ic-kl-gr').getBoundingClientRect().bottom, a = [...document.querySelectorAll('#iconologie .ic-kl-row')].find(x => { const r = x.getBoundingClientRect(); return r.top+r.height*.45 > e; }); return [a.dataset.id, Math.round(a.getBoundingClientRect().top)]; });
    const t1 = await top(); await g.evaluate(() => document.querySelector('.ic-kl-sw [data-v="list"]').click()); await W(900); const on = await g.evaluate(i => { const r = document.querySelector('#iconologie [data-id="'+i+'"]').getBoundingClientRect(); return [r.top, r.bottom, innerHeight, !!document.querySelector('#iconologie .ic-kl-list'), localStorage.getItem('ic-cam-view')]; }, t1[0]); ok(T+L+' смена вида: та же эмблема', on[0] > 60 && on[0] < on[2]*.75 && on[3] && on[4] === 'list', [t1, on]);
    ok(T+L+' группы: консоль', !g.errs.length, g.errs); await g.context().close(); }
  if(!CH('ost')){ await p.context().close(); return; }
  // «Книга» → эмблема → листание → перезагрузка → «К книге» на то же место
  const kn = await page(b, w, 'ru'); await kn.goto(BASE+'?k'+w+'#/camerarius'); await kn.waitForSelector('.ic-cam-covers'); await W(900);
  await kn.evaluate(() => window.dispatchEvent(new Event('wheel')));   // пока человек не тронул страницу, она держит верх
  await kn.locator('#iconologie a[href*="3-002"]').last().scrollIntoViewIfNeeded(); await W(600); const ky = await kn.evaluate(() => Math.round(scrollY)); await kn.locator('#iconologie a[href*="3-002"]').last().click(); await W(1000);
  const bt0 = await kn.evaluate(() => document.querySelector('.ic-kl-home').getAttribute('aria-label')); await kn.click('.ic-kl-menu [data-d="1"]'); await W(800); await kn.click('.ic-kl-menu [data-d="1"]'); await W(800); await kn.reload(); await W(1500); const bt1 = await kn.evaluate(() => document.querySelector('.ic-kl-home').getAttribute('aria-label')+location.hash);
  await kn.click('.ic-kl-home'); await W(1300); const ke = await kn.evaluate(() => [location.hash, Math.round(scrollY)]); ok(T+'«К книге»: то же место', bt0 === 'К книге' && bt1 === 'К книге#/camerarius/'+nx('3-002', 2) && ke[0] === '#/camerarius' && Math.abs(ke[1]-ky) < 3, [bt0, bt1, ke, ky]); ok(T+'«Книга»: консоль', !kn.errs.length, kn.errs); await kn.context().close();
  // прямая ссылка и «К списку» без истории; чужой адрес; ничего не смешивается
  const d = await page(b, w, 'ru'); await d.goto(BASE+'?d'+w+'#/camerarius/4-050'); await d.waitForSelector('.ic-kl-menu.ic-kl-up'); await W(900); await d.click('.ic-kl-home'); await W(1300);
  const dv = await d.evaluate(() => { const r = document.querySelector('[data-id="4-050"]').getBoundingClientRect(); return [location.hash, r.top > 90 && r.bottom < innerHeight, [...document.querySelectorAll('.ic-cam *')].filter(e => getComputedStyle(e).mixBlendMode !== 'normal').length]; }); ok(T+'прямая ссылка → «К списку» к своей строке, смешивания нет', dv[0].endsWith('/fish') && dv[1] && dv[2] === 0, dv);
  await d.evaluate(() => { location.hash = '#/camerarius/zzz'; }); await W(900); ok(T+'неверный адрес → «Книга»', await d.evaluate(() => location.hash === '#/camerarius' && !!document.querySelector('.ic-cam-covers')));
  await d.evaluate(() => { location.hash = '#/'; }); await W(1500); const row = await d.evaluate(() => { const r = document.querySelector('.ic-lib-row[data-slug="camerarius"]'); return r && [r.getAttribute('aria-disabled'), (r.querySelector('.ic-lib-tag')||{}).textContent, r.querySelector('img').naturalWidth]; }); ok(T+'в списке среди готовых, открывается', row && !row[0] && !row[1] && row[2] > 0, row);
  ok(T+'консоль', !p.errs.length && !d.errs.length, p.errs.concat(d.errs)); await d.context().close(); await p.context().close();
}
// пересобранные гравюры (book.json, imgV) идут со своим номером в адресе и в списке, и крупно; остальные без номера
async function ver(b, eng){
  const c = await b.newContext(), p = await c.newPage(); let V = null, TV = 0; p.on('response', async r => { if(/camerarius\/book\.json/.test(r.url())) { const j = await r.json().catch(() => ({})); V = j.imgV || {}; TV = j.thumbV || 0; } });
  const get = () => p.evaluate(() => [...document.querySelectorAll('#iconologie img')].map(i => i.src.match(/(img|thumb)\/(\d-\d{3})\.webp(?:\?v=(\d+))?$/)).filter(Boolean).map(m => [m[2], +(m[3] || 0), m[1]])), bad = [];
  let k = 0; for(const h of ['', '/plants', '/animals', '/birds', '/fish']){ await p.goto(BASE+'?ver#/camerarius'+h); await p.waitForSelector('.ic-cam h1'); await W(1200); for(const [id, v, d] of await get()){ k++; if(v !== (d === 'thumb' ? TV : V[id] || 0)) bad.push([id, v, d]); } }
  for(const id of Object.keys(V).concat('1-001')){ await p.goto(BASE+'?ver#/camerarius/'+id); await p.waitForFunction(i => { const h = document.querySelector('.ic-cam-hero'); return h && h.src.includes('/'+i+'.webp') && h.complete && h.naturalWidth; }, id); for(const [i, v, d] of await get()){ k++; if(v !== (d === 'thumb' ? TV : V[i] || 0)) bad.push([i, v, d]); } }
  ok(eng+' номера пересобранных гравюр в адресах ('+k+')', Object.keys(V).length > 0 && k > 400 && !bad.length, bad.slice(0, 8)); await c.close();
}
(async () => {
  await Promise.all(ENG.map(async eng => { const b = await pw[eng].launch();
    if(MODE !== 'vid' && eng === ENG[0]) await vse(b);
    if(MODE !== 'vse' && CH('ost')) await ver(b, eng).catch(e => ok(eng+' номера', false, e.message));
    if(MODE !== 'vse') await Promise.all((process.argv[5] ? [+process.argv[5]] : [360, 390, 768, 1280]).map(w => vid(b, eng, w).catch(e => ok(eng+' '+w+' до конца', false, e.message))));
    await b.close(); }));
  console.log((bad ? 'ОШИБОК '+bad : 'ВСЁ ВЕРНО')+' из '+n); process.exit(bad ? 1 : 0);
})();
