// Веррьен (#/verrien): все вещи и знаки, тексты, картинки, порядок, адреса, вёрстка на разных экранах.
//   python3 tools/serve_local.py --port 8977 --verrien ~/Projects/verrien
//   node tools/playwright-check/check_verrien.js [webkit|chromium] [data|size|all]      BASE=https://library.94hours.com/ DATA=~/Projects/verrien
const pw = require('playwright'), fs = require('fs');
const [,, eng='webkit', part='all'] = process.argv, ONLY = (process.env.SIZES || '').split(',').filter(Boolean);   // SIZES=320x568,390x844 — только эти экраны
const BASE = process.env.BASE || 'http://localhost:8977/';
const DATA = (process.env.DATA || process.env.HOME+'/Projects/verrien').replace(/\/?$/, '/');
const src = JSON.parse(fs.readFileSync(process.env.HOME+'/Projects/knigi-novye/verrien/komplekt/podacha/entries.json'));
const site = JSON.parse(fs.readFileSync(DATA+'entries.json')), book = JSON.parse(fs.readFileSync(DATA+'book.json'));
let n = 0, bad = [];
const ok = (name, c, info) => { n++; if(!c) bad.push(name+(info !== undefined ? ' '+JSON.stringify(info).slice(0,300) : '')); };
const plain = s => String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\u00ad/g, '');
const tabOf = x => x.kind === 'e' ? 'e'+(x.g || '') : x.kind;
const TABS = ['e','e1','e2','e3','e4','e5','e6','a','g'];

async function page(b, w, h, lang){
  const c = await b.newContext({viewport:{width:w, height:h}, hasTouch:w < 900, deviceScaleFactor:1});
  const p = await c.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if(m.type() === 'error') p.errs.push(m.text()); });
  p.on('response', r => { if(r.status() >= 400) p.errs.push(r.status()+' '+r.url()); });
  await p.goto(BASE+'?lang='+lang+'#/verrien/m'); await p.waitForSelector('#vr-k button'); await p.waitForFunction(() => document.querySelector('#LA'), null, {timeout:30000}); await p.waitForTimeout(400);
  return p;
}
const go = async (p, h, ms=700) => { await p.evaluate(x => location.hash = x, h); await p.waitForTimeout(ms); };
const one = p => p.evaluate(() => ({pages:document.querySelectorAll('#iconologie > .ic-kl').length, panes:[...document.querySelectorAll('.ic-kl-pane')].filter(e => { const r = e.getBoundingClientRect(); return r.right > 1 && r.left < innerWidth-1; }).length /* соседние листы за краем экрана — заготовки */, fly:document.querySelectorAll('.ic-kl-fly').length}));
// лист едет около 0,8 с, под нагрузкой дольше: ждём посадки до 4 с, застрявший лист всё равно провал
const single = async (p, name) => { let r = await one(p); for(let i = 0; i < 28 && (r.pages !== 1 || r.panes || r.fly); i++){ await p.waitForTimeout(100); r = await one(p); } ok(name+': одна страница', r.pages === 1 && !r.panes && !r.fly, r); };

async function data(b){
  const items = src.items, mono = src.mono;
  ok('945 + 248 + 34', ['e','a','g'].map(k => items.filter(x => x.kind === k).length).join() === '945,248,34');
  ok('2062 знака', mono.length === 2062 && site.mono.length === 2062);
  ok('темы и группы', JSON.stringify(book.themes.map(t => [t.name.ru, t.groups.map(g => g.ru)])) === JSON.stringify(src.themes));
  ok('группы аллегорий', JSON.stringify(book.agroups.map(g => g.ru)) === JSON.stringify(src.agroups));
  // сами данные: всё из комплекта без изменений
  items.forEach((x, i) => { const y = site.items[i]; ok('данные '+x.id, y && Object.keys(x).every(k => JSON.stringify(x[k]) === JSON.stringify(y[k]))); });
  mono.forEach((m, i) => ok('знак в данных '+i, JSON.stringify(site.mono[i]) === JSON.stringify([m.l, m.sheet, m.pos, m.page])));
  const p = await page(b, 390, 844, 'ru');
  // списки: каждая вещь на своей вкладке, в порядке файла, тексты буква в букву
  const say = m => process.stderr.write(m+' ('+n+' / '+bad.length+')\n');
  let seen = 0;
  for(const t of TABS){
    await go(p, '#/verrien/'+t, 1600);
    const rows = await p.evaluate(() => [...document.querySelectorAll('#iconologie > .ic-kl .ic-kl-row')].map(a => ({id:a.dataset.id, b:a.querySelector('b').textContent, i:(a.querySelector('.ic-kl-tx i')||{}).textContent || '', s:(a.querySelector('.ic-kl-tx span')||{}).textContent || ''})));
    let want = items.filter(x => tabOf(x) === t);
    if(t[0] === 'e') want = want.map((x, k) => [x, k]).sort((u, v) => u[0].sg - v[0].sg || u[1] - v[1]).map(u => u[0]);
    else if(t === 'a') want = want.map((x, k) => [x, k]).sort((u, v) => u[0].g - v[0].g || u[1] - v[1]).map(u => u[0]);
    if(t === 'g'){ ok('гербы: порядок строк', rows.length > 0 && rows.every((r, k) => r.id === want[k].id), rows.slice(0,3)); seen += want.length; }   // длинный ряд: строится по мере прокрутки
    else {
      ok(t+': число и порядок', rows.map(r => r.id).join() === want.map(x => x.id).join(), [rows.length, want.length]); seen += rows.length;
      rows.forEach((r, k) => { const x = want[k] || {}; const exp = x.kind === 'e' ? [x.ru, x.motto_ru, x.motto] : [x.ru, x.motto_ru || x.fr, ''];
        ok(t+' строка '+x.id, plain(r.b) === exp[0] && plain(r.i) === exp[1] && plain(r.s) === exp[2], [r, exp]); });
    }
    await single(p, t); say('вкладка '+t);
  }
  ok('все 1227 на вкладках', seen === 1227, seen);
  // статьи: каждая по прямому адресу
  for(const lang of ['ru','en','fr']){
    if(lang !== 'ru'){ await p.evaluate(l => document.querySelector('#back-bar-lang [data-lang='+l+']').click(), lang); await p.waitForTimeout(900); }
    for(let k = 0; k < items.length; k += lang === 'ru' ? 1 : 9){
      const x = items[k];
      const r = await p.evaluate(async id => { location.hash = '#/verrien/'+id;
        for(let i = 0; i < 300; i++){ const m = document.querySelector('#iconologie > .ic-kl-art'), im = m && m.querySelector('.ic-cam-hero');
          if(im && im.src.includes('/'+id+'.webp') && im.complete && im.naturalWidth){ const q = s => [...m.querySelectorAll(s)].map(e => e.textContent); return {h:q('h1')[0], p:q('.ic-cam-motto p')[0] || '', s:q('.ic-cam-motto span')[0] || '', st:q('.vr-st')[0], w:im.naturalWidth}; }
          await new Promise(f => setTimeout(f, 20)); }
        return null; }, x.id);
      const title = lang === 'ru' ? x.ru : lang === 'fr' ? x.fr : site.items[k].en;
      const ex = !x.motto_ru ? '' : lang === 'ru' ? x.motto_ru : lang === 'fr' ? x.motto_fr || '' : site.items[k].motto_en;
      const pp = x.kind === 'e' ? (ex ? (lang === 'fr' ? '« '+ex+' »' : lang === 'en' ? '“'+ex+'”' : '«'+ex+'»') : '') : x.kind === 'a' && lang !== 'fr' ? x.fr : '';
      ok(lang+' статья '+x.id, r && plain(r.h) === title && plain(r.p) === plain(pp) && r.s === (x.kind === 'e' ? x.motto : '') && r.st === {ru:'Страница ',en:'Page ',fr:'Page '}[lang]+x.page, [r, title, pp]);
    }
  }
  say('статьи');
  await p.evaluate(() => document.querySelector('#back-bar-lang [data-lang=ru]').click()); await p.waitForTimeout(600);
  // монограммы: каждый набор букв и каждый рисунок к нему
  await go(p, '#/verrien/m', 1200);
  const sheets = [...new Set(mono.map(m => m.sheet))];
  const dir = await p.evaluate(async () => { const s = document.querySelector('script[src*="verrien.js"]'); return (await (await fetch(s.src.replace(/verrien\.js.*/, 'library.json'))).json()).books.find(x => x.slug === 'verrien').path; });
  const imgs = [];
  for(let k = 0; k < sheets.length; k += 8){ const part = await Promise.all(sheets.slice(k, k+8).flatMap(g => ['p','h'].map(async t => { const r = await p.request.get(dir+'mono/'+t+g+'.webp'); return r.ok() && (await r.body()).length > 1000 ? null : t+g; }))); imgs.push(...part.filter(Boolean)); }
  ok('листы знаков грузятся', !imgs.length, imgs);
  const by = {}; mono.forEach(m => (by[m.l] = by[m.l] || []).push(m));
  let shown = 0;
  for(const k of Object.keys(by)){
    const r = await p.evaluate(async ({k, list}) => {
      const K = c => document.querySelector('#vr-k button[data-c="'+c+'"]'), er = document.querySelector('#vr-er');
      while(document.querySelector('#vr-k .on')) er.click();
      for(const c of new Set(k)) K(c).click();
      const out = [];
      for(let v = 0; v < list.length; v++){
        if(v) document.querySelector('#vr-name button').click();
        let got = null;
        for(let i = 0; i < 200; i++){ const s = document.querySelector('#vr-hs > div:last-child .s img'); if(s && s.src.includes('/h'+list[v][0]+'.webp') && s.complete && s.naturalWidth && s.style.left+' '+s.style.top === list[v][1]){ got = 1; break; } await new Promise(f => setTimeout(f, 10)); }
        out.push([got, document.querySelector('#vr-name span').textContent]);
      }
      return out;
    }, {k, list:by[k].map(m => [m.sheet, (-(m.pos%5)*100)+'% '+(-((m.pos/5)|0)*100)+'%'])});
    // повторы букв (AA) набираются одной клавишей: такие знаки есть только в общем списке
    if(shown % 200 < r.length) say('знаки '+shown);
    r.forEach((x, v) => { ok('знак '+k+' '+v, x[0] === 1 && x[1] === 'страница '+by[k][v].page, x); if(x[0]) shown++; });
  }
  const rep = Object.keys(by).filter(k => new Set(k).size < k.length);
  ok('все знаки показаны крупно', shown + rep.reduce((s, k) => s + by[k].length, 0) === 2062, [shown, rep]);
  // старые адреса и чужие
  const old = JSON.parse(fs.readFileSync(__dirname+'/../../books/verrien/entries.json')).items, ids = new Set(items.map(x => x.id));
  for(const h of ['plates','plate/3','plate/120','plate/9999','search','find','about','index','v-errata','v-index-chiffres', old.find(x => !ids.has(x.id)).id, 'e9', 'zzz']){
    await go(p, '#/verrien/'+h, 1200);
    for(let i = 0; i < 60 && await p.evaluate(x => location.hash === '#/verrien/'+x, h) && !/^e9?$/.test(h); i++) await p.waitForTimeout(100);   // после 2062 знаков подряд WebKit один раз замирает на 2–3 с (так и до правок)
    const r = await p.evaluate(() => ({h:location.hash, t:(document.querySelector('#iconologie > .ic-kl')||{}).textContent || '', vm:!!document.querySelector('.vr-mg #vr-vm')}));
    ok('старый адрес '+h, /^#\/verrien(\/(m|e[1-6]?|a|g|v\d-\d+-\w+))?$/.test(r.h) && (r.vm || r.t.length > 20), r.h);
    await single(p, h);
  }
  ok('без ошибок в консоли', !p.errs.length, p.errs.slice(0,8));
  await p.context().close();
}

// все видимые кнопки нажимаются в своей середине
const hits = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && s.visibility !== 'hidden' && s.pointerEvents !== 'none' && +s.opacity > 0; }).map(e => { const r = e.getBoundingClientRect(), x = r.left+r.width/2, y = r.top+r.height/2;
  if(x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null; const t = document.elementFromPoint(x, y); return t && (e === t || e.contains(t)) ? null : (e.id || e.dataset.c || e.dataset.t || e.textContent.slice(0,20))+' <- '+(t && (t.id || t.className)); }).filter(Boolean), sel);
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function sizes(b){
  for(const [w, h] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[844,390],[1280,800]]){
    const T = w+'x'+h+' '; if(ONLY.length && !ONLY.includes(w+'x'+h)) continue;
    for(const lang of ['ru','en','fr']){
      const p = await page(b, w, h, lang), L = T+lang+' ';
      const dock = async name => {
        ok(L+name+': кнопки', !(await hits(p, '#vr-k button,#vr-u button,#vr-mo,#vr-sv,#vr-name button,.q.x .p,.ic-booktabs a,#back-bar-lang button')).length, await hits(p, '#vr-k button,#vr-u button,#vr-mo,#vr-sv,#vr-name button,.q.x .p,.ic-booktabs a,#back-bar-lang button'));
        const r = await p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(); const d = R('#vr-dock'), hero = R('#vr-hero'), mo = R('#vr-mo'), top = R('.ic-booktabs').bottom;
          const land = d.left > 100; return {ov:!land && mo.bottom > d.top+1, up:hero.top < top-1, side:hero.left < -1 || hero.right > innerWidth+1, hw:Math.round(hero.width), low:d.bottom > innerHeight+1}; });
        ok(L+name+': круг и кнопка помещаются', !r.ov && !r.up && !r.side && !r.low && r.hw > 120, r);
        ok(L+name+': без вылета вбок', (await wide(p)) <= 0, await wide(p));
      };
      await dock('пусто');
      await p.click('#vr-k button[data-c="A"]'); await p.click('#vr-k button[data-c="M"]'); await p.click('#vr-k button[data-c="S"]'); await p.waitForTimeout(800); await dock('три буквы');
      await p.click('.u [data-t="2"]'); await p.waitForTimeout(700); await dock('барабаны');
      ok(L+'барабаны не перехватывают буквы и наоборот', await p.evaluate(() => getComputedStyle(document.querySelector('#vr-k button')).pointerEvents === 'none'));
      await p.click('.u [data-t="1"]'); await p.waitForTimeout(700);
      ok(L+'буквы нажимаются после барабанов', !(await hits(p, '#vr-k button')).length && await p.evaluate(() => getComputedStyle(document.querySelector('#vr-dr .d button')).pointerEvents === 'none'));
      await p.click('#vr-mo'); await p.waitForTimeout(900);
      ok(L+'список похожих: кнопки и ширина', !(await hits(p, '#vr-bk,#vr-g button')).filter(x => !/vr-bk/.test(x)).length && (await wide(p)) <= 0, await hits(p, '#vr-bk,#vr-g button'));
      await p.click('#vr-g button >> nth=0'); await p.waitForTimeout(800);
      ok(L+'крупный знак целиком', await p.evaluate(() => { const r = document.querySelector('#vr-st').getBoundingClientRect(), c = document.querySelector('#vr-bs').getBoundingClientRect(); return r.width > 100 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && c.bottom <= innerHeight; }) && !(await hits(p, '#vr-x,#vr-bs')).length);
      await p.click('#vr-x'); await p.waitForTimeout(600); await p.click('#vr-bk'); await p.waitForTimeout(600);
      for(const t of ['','e','e3','a','g']){
        await go(p, '#/verrien'+(t ? '/'+t : ''), 1300);
        ok(L+t+': без вылета', (await wide(p)) <= 0, await wide(p));
        ok(L+t+': кнопки', !(await hits(p, '.ic-booktabs a,.ic-kl-sw button,#back-bar-lang button')).length, await hits(p, '.ic-booktabs a,.ic-kl-sw button'));
        const tabs = await p.evaluate(() => [...document.querySelectorAll('.ic-booktabs a')].every(a => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth+.5; }));
        ok(L+t+': все пять вкладок на экране', tabs);
      }
      await go(p, '#/verrien/v1-1-5', 1300);
      ok(L+'статья: без вылета и с меню', (await wide(p)) <= 0 && !(await hits(p, '.ic-booktabs a,.ic-kl-menu a,.ic-kl-menu button')).length);
      if(lang === 'ru'){
        // быстрые нажатия оставляют одну страницу
        for(const t of ['e','a','','g','m','e','a']){ await p.evaluate(x => { const a = [...document.querySelectorAll('.ic-booktabs a')].find(a => a.getAttribute('href') === '#/verrien'+(x ? '/'+x : '')); a && a.click(); }, t); await p.waitForTimeout(60); }
        await p.waitForTimeout(1800); await single(p, L+'быстрые вкладки');
        ok(L+'быстрые вкладки: открыта последняя', await p.evaluate(() => location.hash === '#/verrien/a' && /Аллегории/.test(document.querySelector('#iconologie > .ic-kl h1').textContent)));
        await p.evaluate(() => { const r = document.querySelector('#iconologie > .ic-kl .ic-kl-row'); r.click(); r.click(); }); await p.waitForTimeout(1500); await single(p, L+'двойное нажатие на строку');
        // открыть из середины списка и вернуться на то же место; сменить язык в статье и в списке
        await go(p, '#/verrien/e1', 1300);
        await p.evaluate(() => scrollTo(0, 2400)); await p.waitForTimeout(600);
        const y0 = await p.evaluate(() => scrollY);
        await p.evaluate(() => { const r = [...document.querySelectorAll('#iconologie > .ic-kl .ic-kl-row')].find(a => { const b = a.getBoundingClientRect(); return b.top > (innerHeight < 600 ? 150 : 250) && b.bottom < innerHeight; }); r.click(); });
        await p.waitForTimeout(1400);
        const art = await p.evaluate(() => location.hash);
        await p.evaluate(() => document.querySelector('#back-bar-lang [data-lang=en]').click()); await p.waitForTimeout(1200);
        ok(L+'смена языка в статье: та же вещь', await p.evaluate(a => location.hash.split('?')[0] === a && /Page \d/.test(document.querySelector('#iconologie > .ic-kl .vr-st').textContent), art));
        await p.evaluate(() => document.querySelector('#back-bar-lang [data-lang=ru]').click()); await p.waitForTimeout(900);
        await p.evaluate(() => history.back()); await p.waitForTimeout(1600);
        const y1 = await p.evaluate(() => scrollY);
        ok(L+'«назад» на то же место', Math.abs(y1-y0) <= 40, [y0, y1]); await single(p, L+'«назад»');
        // буквы и вид экрана монограмм живут при переходах и смене языка
        await go(p, '#/verrien/m', 1200);
        const before = await p.evaluate(() => [...document.querySelectorAll('#vr-k .on')].map(e => e.dataset.c).join(''));
        await p.evaluate(() => document.querySelector('#back-bar-lang [data-lang=fr]').click()); await p.waitForTimeout(1200);
        ok(L+'монограммы после смены языка', before === 'AMS' && await p.evaluate(() => [...document.querySelectorAll('#vr-k .on')].map(e => e.dataset.c).join('') === 'AMS' && /page \d/.test(document.querySelector('#vr-name span').textContent) && /Lettres/.test(document.querySelector('#vr-u').textContent)), before);
        // на главную и обратно: стили книги сняты
        await go(p, '#/', 1500);
        ok(L+'главная: стилей Веррьена нет', await p.evaluate(() => !document.documentElement.classList.contains('vr-on') && !document.querySelector('#vr-vm') && (document.documentElement.scrollHeight > 0)));
      }
      ok(L+'без ошибок', !p.errs.length, p.errs.slice(0,5));
      await p.context().close();
    }
  }
}

(async () => {
  const b = await pw[eng].launch();
  try{ if(part !== 'size') await data(b); if(part !== 'data') await sizes(b); }
  catch(e){ bad.push('упало: '+e.message.slice(0,600)); }
  await b.close();
  console.log(eng+': проверок '+n+', не прошло '+bad.length); bad.slice(0,40).forEach(x => console.log('  '+x));
  process.exit(bad.length ? 1 : 0);
})();
