/* «Символы и емблемата», 1705.  node tools/playwright-check/check_symbola1705.js [адрес] [все|тексты|ход] [webkit|chromium] [ширина]
   Сервер: tools/serve_local.py --symbola1705 ~/Projects/symbola1705 (и --camerarius, --ripa1603).
   тексты — каждая из 840 гравюр на трёх языках: списки тем, «Необычное», «Листы», страница гравюры, стена и «Книга» сверяются с kniga.json комплекта, буква в букву.
   ход — вход и возврат, стена, стена листов и открытый лист (адрес, стрелки по кругу, гравюра и назад),  вкладка входа и соседние, смена языка, быстрые нажатия, лишние слои, прокрутка вбок, размер мелкого текста. */
const pw = require('playwright'), fs = require('fs'), os = require('os');
const BASE = process.argv[2] || 'http://localhost:8962/', MODE = process.argv[3] || 'все', ENG = process.argv[4] || 'webkit', WS = process.argv[5] ? [+process.argv[5]] : [390, 430, 1280];
const K = JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/symbola1705/komplekt2/podacha/kniga.json', 'utf8')), O = JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/symbola1705/komplekt2/podacha/str-en-fr.json', 'utf8')), SR = JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/symbola1705/komplekt/podacha/str.json', 'utf8')), E = K.emblems, TH = ['love','plant','bird','beast','thing','arms','hero','snake','sky','sea'], ML = ['ru','la','fr','it','es','nl','en','de'];
const nn = i => String(i).padStart(4, '0'), W = ms => new Promise(r => setTimeout(r, ms)), sq = s => s.replace(/[ \n\t]+/g, ' ').trim();
// что должно стоять под гравюрой: строка на языке страницы, на английском и французском без смысла в скобках; у № 168 английской строки в книге нет — всё как на русском
const own = (l, i) => l !== 'ru' && O[l][nn(i)], under = (l, i) => { const e = E[i], o = own(l, i), s = o || SR[i]; return {alt:o ? e.motto[l] : e.motto.ru, lang:o ? l : 'ru', mean:o ? '' : '('+e.mean[l]+')', guess:e.guess && !o ? K.ui[l].guess : '', who:e.who[l], st:JSON.stringify([s[0], s[1].map(a => [a[0], a[1], Math.min(a[2], 44)])]), file:'/str/'+(o ? l+'/' : '')+nn(i)+'.webp'}; };
const STRIP = `window.ST = q => { const v = (e, n) => +e.style.getPropertyValue(n); return JSON.stringify([v(q, '--W'), [...q.children].map(u => [v(u, '--x'), v(u, '--w'), v(u, '--g')])]); }; window.ROW = a => { const q = a.querySelector('.ic-kl-or'); return [a.dataset.id, a.getAttribute('href'), q.getAttribute('aria-label'), q.lang, ST(q), (a.querySelector('b')||{firstChild:{textContent:''}}).firstChild.textContent, (a.querySelector('small')||{textContent:''}).textContent, a.querySelector('i').textContent, getComputedStyle(a.querySelector('i')).display !== 'none']; };`;
const rowOk = (T, l, x, grid) => { const u = under(l, +x[0]), w = [x[0], '#/symbola1705/'+x[0], u.alt, u.lang, u.st, u.mean, u.guess, u.who, !(grid && u.mean)]; x = [x[0], x[1].slice(x[1].indexOf('#')), ...x.slice(2)]; same(T+' № '+x[0], JSON.stringify(x), JSON.stringify(w)); };
const DOT = {contentType:'image/webp', body:Buffer.from('UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==', 'base64')};
let bad = 0, n = 0; const ok = (a, v, x) => { n++; if(!v){ bad++; if(bad < 60) console.log('НЕТ', a, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } }, same = (a, x, y) => ok(a, x === y, [x, y]);
const order = t => K.tabs[t].groups.flatMap(g => g.ids).map(nn);
function errs(p, T){ p.on('pageerror', e => ok(T+' ошибка страницы', false, e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|Failed to load resource|access control/.test(m.text()) && ok(T+' консоль', false, m.text())); }

async function lists(b, l){
  const p = await b.newPage({viewport:{width:390, height:844}, reducedMotion:'reduce'}); errs(p, l); await p.addInitScript(l => { try{ localStorage.setItem('ic-lang', l); }catch(e){} }, l); await p.route(/\/(img|thumb|str)\/\d{4}\.webp/, r => r.abort());
  const go = async h => { await p.goto('about:blank'); await p.goto(BASE+'#/symbola1705'+h); await p.waitForSelector('#iconologie > .ic-sym'); };
  await go(''); const strip = h => sq(h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' '));
  same(l+' «Книга»', await p.evaluate(() => [...document.querySelectorAll('#iconologie > .ic-sym .ic-kl-sec')].map(s => { const c = s.cloneNode(true); c.querySelectorAll('*').forEach(e => e.append(' ')); return c.textContent; }).join(' ').replace(/[ \n\t]+/g, ' ').trim()), strip(K.ui[l].BOOK.join(' ')));
  same(l+' вкладки', await p.$$eval('.ic-kl-nav a', a => a.map(e => e.textContent).join()), K.ui[l].tabs.join()); same(l+' ряд «Книги»', await p.$$eval('.ic-kl-gin > .ic-kl-grs button', a => a.map(e => e.textContent).join()), K.ui[l].BK.join());
  await go('/all'); same(l+' стена', JSON.stringify(await p.$$eval('.ic-kl-wall a', a => a.map(e => [e.getAttribute('href').split('/').pop(), e.querySelector('b').textContent, e.querySelector('span').textContent, e.querySelector('img').src.slice(-9, -5)]))), JSON.stringify(TH.map(t => [t, ...K.tabs[t].title[l], nn(K.wall[t])])));
  same(l+' стена, заголовок', await p.$eval('.ic-kl-wl', e => e.querySelector('h1').textContent+'|'+e.querySelector('p').textContent), K.all[l].join('|'));
  const seen = {};
  await p.evaluate(STRIP); for(const t of ['odd', ...TH]){
    await go('/'+t); await p.evaluate(STRIP); const r = await p.evaluate(() => ({h:[document.querySelector('.ic-kl-hd h1').textContent, document.querySelector('.ic-kl-lead').textContent], sw:!!document.querySelector('.ic-kl-hd .ic-kl-sw'), g:[...document.querySelectorAll('#iconologie > .ic-sym .ic-kl-sec')].map(s => [s.querySelector('h2').textContent, [...s.querySelectorAll('.ic-kl-row')].map(ROW)])}));
    same(l+' '+t+' заголовок', r.h.join('|'), K.tabs[t].title[l].join('|')); ok(l+' '+t+' переключатель', r.sw); same(l+' '+t+' группы', r.g.map(g => g[0]).join('|'), K.tabs[t].groups.map(g => g.n[l]).join('|'));
    const L = r.g.flatMap(g => g[1]); same(l+' '+t+' порядок', L.map(x => x[0]).join(), order(t).join()); for(const x of L){ if(TH.includes(t)) seen[x[0]] = (seen[x[0]]||0)+1; rowOk(l+' '+t, l, x, false); }
  }
  // стена листов: 140 листов, 840 кругов по порядку, семь чисел в ряду
  await go('/sheets'); const w = await p.evaluate(() => ({h:document.querySelector('.ic-kl-hd h1').textContent+'|'+document.querySelector('.ic-kl-lead').textContent, sw:!!document.querySelector('.ic-kl-hd .ic-kl-sw'), r:[...document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')].map(b => b.textContent).join(), c:[...document.querySelectorAll('#iconologie .ic-kl-pc')].map(a => [a.getAttribute('href').split('#')[1], a.textContent, [...a.querySelectorAll('[data-p]')].map(x => +x.dataset.p).join()])}));
  same(l+' листы, заголовок', w.h, K.sheets[l].join('|')); ok(l+' листы: переключателя нет', !w.sw); same(l+' листы, ряд', w.r, '1,121,241,361,481,601,721'); same(l+' листы: 140 по шесть', JSON.stringify(w.c), JSON.stringify(Array.from({length:140}, (_, i) => ['/symbola1705/sheets/'+(i*6+1)+'-'+(i*6+6), (i*6+1)+'–'+(i*6+6), [1,2,3,4,5,6].map(k => i*6+k).join()])));
  const inS = [];
  for(let i = 0; i < 140; i++){
    if(i % 90 === 0){ await go('/sheets/'+(i*6+1)+'-'+(i*6+6)); await p.evaluate(STRIP); } else await p.evaluate(h => { location.hash = h; }, '#/symbola1705/sheets/'+(i*6+1)+'-'+(i*6+6));
    const nm = (i*6+1)+'–'+(i*6+6); await p.waitForFunction(n => (document.querySelector('#iconologie > .ic-kl-ps legend h2')||{}).textContent === n, nm, {polling:20});
    const R = await p.evaluate(() => [...document.querySelectorAll('#iconologie > .ic-kl-ps .ic-kl-row')].map(ROW)); R.forEach(x => { inS.push(x[0]); rowOk(l+' лист '+nm, l, x, true); });
  }
  same(l+' на листах каждая один раз, по порядку', inS.join(), Array.from({length:840}, (_, i) => nn(i+1)).join());
  ok(l+' в темах каждая ровно один раз', Object.keys(seen).length === 840 && Object.values(seen).every(v => v === 1)); await p.close();
}
async function leaves(b, part, of){
  const p = await b.newPage({viewport:{width:390, height:844}, reducedMotion:'reduce'}); errs(p, 'гравюры'); await p.route(/\/(img|thumb|stena)\/\d{4}\.webp/, r => r.abort()); await p.route(/\/str\/(..\/)?\d{4}\.webp/, r => r.fulfill(DOT)); await p.addInitScript(STRIP);
  for(const l of ['ru','en','fr']){
    for(let i = 1+part, c = 0; i <= 840; i += of, c++){
      if(c % 90 === 0){ await p.goto('about:blank'); await p.goto(BASE+'?lang='+l+'#/symbola1705/0001'); await p.waitForSelector('.ic-kl-menu'); }   // WebKit: не больше 100 смен адреса за 30 с на документ
      const id = nn(i), e = E[i], u = K.ui[l]; await p.evaluate(id => { location.hash = '#/symbola1705/'+id; }, id);
      await p.waitForFunction(id => { const r = document.querySelector('#iconologie > .ic-kl-art .ic-kl-or'); return r && r.dataset.r === id; }, id, {polling:30});
      await p.waitForFunction(() => document.querySelector('#iconologie > .ic-kl-art .ic-kl-or').style.getPropertyValue('--u'), 0, {polling:20, timeout:5000}).catch(() => {});
      const g = await p.evaluate(() => { const r = document.querySelector('#iconologie > .ic-kl-art'), t = s => (r.querySelector(s)||{textContent:''}).textContent, q = r.querySelector('.ic-kl-or'); return {q:[q.getAttribute('aria-label'), q.lang, ST(q), q.style.getPropertyValue('--u').replace(/^.*(\/str\/[^")]+).*$/, '$1')], h:t('h1'), gs:t('.ic-sym-gs'), who:t('.ic-sym-who'), sh:[...r.querySelectorAll('.ic-cam-sheet:not(.ic-kl-mot)')].map(s => [...s.children].map(c => c.className ? [...c.children].map(x => [x.firstElementChild ? [...x.children].map(z => z.textContent).join('+') : x.textContent]).join('|') : c.textContent).join('¶')), nb:r.querySelectorAll('.ic-kl-nb a').length, nl:r.textContent.includes('undefined')}; });
      const U = under(l, i), ru = e.motto.ru+(U.mean ? '' : '+('+e.mean[l]+')'+(e.guess ? '+'+u.guess : '')), lg = ML.map((k, j) => e.motto[k] ? (j ? u.LN[j-1] : u.ru)+'|'+(j ? e.motto[k] : ru) : '').filter(Boolean).join('|'), sh = []; if(e.story[l]) sh.push(u.what+'¶'+e.story[l]); sh.push(u.eight+'¶'+lg); if(e.note[l]) sh.push(u.note+'¶'+e.note[l]);
      same(l+' гравюра '+id, JSON.stringify([g.q, g.h, g.gs, g.who, g.sh, g.nb, g.nl]), JSON.stringify([[U.alt, U.lang, U.st, U.file], U.mean || U.who, U.guess, U.mean ? U.who : '', sh, 0, false]));
    }
  }
  await p.close();
}
async function walk(b, w){
  const T = ENG+' '+w+': ', m = w < 700, c = await b.newContext({viewport:{width:w, height:m ? 844 : 900}, hasTouch:m, isMobile:m}), p = await c.newPage(); errs(p, T); await p.addInitScript(() => { try{ if(!localStorage.getItem('ic-lang')) localStorage.setItem('ic-lang', 'ru'); }catch(e){} });
  const I = '#iconologie > .ic-sym ', S = () => p.evaluate(() => { const V = innerWidth, r = document.querySelector('#iconologie > .ic-sym'); return {h:location.hash.split('?')[0].replace('#/symbola1705', ''), y:Math.round(scrollY), sheet:r && r.classList.contains('ic-kl-ps') ? r.querySelector('h2').textContent.replace('–', '-') : '', id:r && r.classList.contains('ic-kl-art') ? r.querySelector('.ic-kl-or').dataset.r : '', nav:(document.querySelector('.ic-kl-nav a.on')||{dataset:{}}).dataset.t, grp:(document.querySelector('.ic-kl-gin > .ic-kl-grs [aria-current]')||{}).textContent, row:!document.querySelector('.ic-kl-gr').classList.contains('ic-kl-off'), menu:document.querySelectorAll('.ic-kl-menu').length,
    lay:document.querySelectorAll('.ic-kl-veil,.ic-kl-shield,.ic-kl-fly').length, wide:document.documentElement.scrollWidth - document.documentElement.clientWidth, hid:r ? [...r.querySelectorAll('.ic-kl-pic,.ic-cam-hw')].filter(e => e.style.visibility === 'hidden').length : -1, op:r ? getComputedStyle(r).opacity : 0, pages:document.querySelectorAll('#iconologie > .ic-wrap').length}; });
  const calm = async (a, s) => { s = s || await S(); for(let i = 0; i < 15 && (s.lay || s.op !== '1'); i++){ await W(100); s = await S(); } ok(T+a+': лишних слоёв нет, вбок не едет', !s.lay && s.wide <= 0 && !s.hid && s.op === '1' && s.pages === 1, s); return s; };
  const tap = (q, k) => p.evaluate(([q, k]) => { const e = document.querySelectorAll(q)[k||0]; e.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); e.click(); }, [q, k]), nav = t => tap('.ic-kl-nav [data-t="'+t+'"]'), roll = y => p.evaluate(y => { dispatchEvent(new Event('wheel')); scrollTo(0, y); }, y), row = id => tap(I+'.ic-kl-row[data-id="'+id+'"]'), M = 1000;
  await p.goto(BASE+'#/symbola1705'); await p.waitForSelector(I); await W(1500); await calm('«Книга»');
  // стена и тема
  await nav('all'); await W(M); let s = await calm('стена'); ok(T+'стена: ряда групп нет, вкладка выбрана', !s.row && s.nav === 'all' && s.h === '/all', s); ok(T+'стена: десять нарисованных кругов', await p.$$eval(I+'.ic-kl-wall img', a => a.length === 10 && a.every(i => i.complete && i.naturalWidth === 560)));
  await roll(420); await W(400); const wy = (await S()).y; await tap(I+'.ic-kl-wall a[href$="/arms"]'); await W(M); s = await calm('тема'); ok(T+'тема: открыта с верха, свои группы, вкладка «Гравюры»', s.h === '/arms' && s.y === 0 && s.nav === 'all' && s.row && s.grp === K.tabs.arms.groups[0].n.ru, s);
  await p.goBack(); await W(M); s = await calm('«назад» на стену'); ok(T+'«назад»: стена на том же месте', s.h === '/all' && Math.abs(s.y - wy) < 3, [s, wy]);
  await tap(I+'.ic-kl-wall a[href$="/hero"]'); await W(M); await roll(500); await W(300); await nav('all'); await W(M); s = await calm('вкладка «Гравюры» из темы'); ok(T+'вкладка из темы: стена на том же месте', s.h === '/all' && Math.abs(s.y - wy) < 3, [s, wy]);
  // вход и возврат: тема, соседние по теме
  await tap(I+'.ic-kl-wall a[href$="/bird"]'); await W(M); const B = order('bird'), id = B[24], y1 = await p.evaluate(id => Math.round(document.querySelector('#iconologie .ic-kl-row[data-id="'+id+'"]').getBoundingClientRect().top + scrollY - 300), id);
  await roll(y1); await W(500); await row(id); await W(M); s = await calm('гравюра'); ok(T+'вход: та гравюра, сверху, меню', s.id === id && s.y === 0 && s.menu === 1 && s.nav === 'all', s); ok(T+'гравюра загружена и круглая', await p.evaluate(() => { const i = document.querySelector('.ic-cam-hero'); return i.naturalWidth > 700 && getComputedStyle(i).borderRadius === '50%'; }));
  await p.evaluate(() => document.querySelector('.ic-kl-home').click()); await W(M); s = await calm('возврат'); ok(T+'«К списку»: то же место', s.h === '/bird' && Math.abs(s.y - y1) < 3 && !s.menu, [s, y1]);
  await row(id); await W(M); for(const [d, k] of [[1, 25], [1, 26], [-1, 25]]){ await tap('.ic-kl-menu [data-d="'+d+'"]'); await W(M); s = await S(); same(T+'соседняя по теме', s.id, B[k]); } await calm('после листания');
  for(let i = 0; i < 7; i++){ await tap('.ic-kl-menu [data-d="1"]'); await W(60); } await W(1500); s = await calm('быстрое листание'); ok(T+'быстрое листание: гравюра и адрес сходятся', s.h === '/'+s.id && B.includes(s.id), s);
  const last = s.id; await p.goBack(); await W(M); s = await calm('назад после листания'); ok(T+'назад: список, строка последней видна', s.h === '/bird' && await p.evaluate(id => { const r = document.querySelector('#iconologie .ic-kl-row[data-id="'+id+'"]').getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight; }, last), [s, last]);
  // «Необычное»: соседние — по нему
  await nav('odd'); await W(M); const OD = order('odd'); await row(OD[2]); await W(M); await tap('.ic-kl-menu [data-d="1"]'); await W(M); s = await S(); ok(T+'соседняя по «Необычному»', s.id === OD[3] && s.nav === 'odd', s); await tap('.ic-kl-menu [data-d="-1"]'); await W(M);
  await p.reload(); await p.waitForSelector('.ic-kl-menu'); await W(M); s = await S(); ok(T+'перезагрузка: вкладка входа помнится', s.id === OD[2] && s.nav === 'odd', s);
  // смена языка на гравюре и в списке
  const lang = l => tap('#back-bar-lang [data-lang="'+l+'"]'); await roll(250); await W(200); await lang('fr'); await W(M); s = await calm('язык на гравюре'); ok(T+'язык: та же гравюра и вкладка', s.id === OD[2] && s.nav === 'odd' && await p.$eval(I+'h1', e => e.textContent) === E[+OD[2]].who.fr && await p.$eval(I+'.ic-kl-or', e => e.style.getPropertyValue('--u').includes('/str/fr/')), s);
  await p.evaluate(() => document.querySelector('.ic-kl-home').click()); await W(M); s = await S(); ok(T+'после смены языка назад в «Необычное»', s.h === '/odd' && !s.id && !s.menu, s);
  // список и плитка
  await nav('odd'); await W(M); for(const v of ['grid','list']){ await tap(I+'.ic-kl-sw [data-v="'+v+'"]'); await W(700); ok(T+'вид '+v, await p.$(I+'.ic-kl-'+v) !== null); await calm('вид '+v); }
  // прямая ссылка: тема, назад в неё
  await p.goto('about:blank'); await p.goto(BASE+'#/symbola1705/0588'); await p.waitForSelector('.ic-kl-menu'); await W(1200); s = await calm('прямая ссылка'); const th = TH.find(t => order(t).includes('0588')); ok(T+'прямая ссылка: пометка в таблице, под гравюрой её нет', !await p.$(I+'.ic-sym-gs') && await p.$eval(I+'.ic-sym-lg small + small', e => e.textContent) === K.ui[await p.evaluate(() => localStorage.getItem('ic-lang'))].guess); await p.evaluate(() => document.querySelector('.ic-kl-home').click()); await W(M); s = await S(); same(T+'прямая ссылка: «К списку» ведёт в тему', s.h, '/'+th);
  // случайные быстрые нажатия
  let r = 7 + w; const rnd = k => (r = (r*1103515245 + 12345) % 2147483648) % k;
  for(let i = 0; i < 45; i++){ await p.evaluate(([a, k, h]) => { const q = ['.ic-kl-nav a', '#iconologie > .ic-sym .ic-kl-row', '.ic-kl-gin > .ic-kl-grs button', '.ic-kl-menu button', '#iconologie .ic-kl-wall a, #iconologie .ic-kl-pc', '#back-bar-lang button'][a], L = [...document.querySelectorAll(q)].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; }); if(L.length) L[k % L.length].click(); else if(h) history.back(); }, [rnd(6), rnd(97), i % 9 === 8]); await W(30 + rnd(420)); }
  await W(2200); s = await calm('после быстрых нажатий'); ok(T+'после быстрых нажатий: адрес и страница сходятся', s.id && !s.sheet ? s.h === '/'+s.id : !s.sheet || s.h === '/sheets/'+s.sheet, s); ok(T+'страница не пуста', await p.$eval(I, e => e.offsetHeight > 400));
  // мелкий текст: не меньше пробы, не бледнее
  if(m){ await p.goto('about:blank'); await p.goto(BASE+'?lang=ru#/symbola1705/sheets'); await p.waitForSelector(I); await W(900); const f = await p.evaluate(() => { const o = []; document.querySelectorAll('#iconologie > .ic-sym *').forEach(e => { if([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())){ const c = getComputedStyle(e), q = c.color.match(/\d+/g).map(Number); o.push([parseFloat(c.fontSize), (q[0]*3+q[1]*6+q[2])/10]); } }); return [Math.min(...o.map(x => x[0])), Math.max(...o.map(x => x[1]))]; }); ok(T+'мелкий текст', f[0] >= 17 && f[1] < 82, f); }
  await p.goto('about:blank'); await p.goto(BASE); await p.waitForSelector('.ic-lib-row'); ok(T+'на главной книга открыта', !!await p.$('.ic-lib-row[data-slug="symbola1705"][role="link"]')); await c.close();
}
(async () => {
  const b = await pw[ENG].launch(), J = [];
  if(MODE !== 'ход'){ for(const l of ['ru','en','fr']) J.push(lists(b, l)); for(let i = 0; i < 6; i++) J.push(leaves(b, i, 6)); }
  if(MODE !== 'тексты') for(const w of WS) J.push(walk(b, w));
  await Promise.all(J.map(j => j.catch(e => ok('сбой проверки', false, String(e.stack).slice(0, 380))))); await b.close(); console.log((bad ? 'ПЛОХО: ' : 'ХОРОШО: ')+(n-bad)+' из '+n); process.exit(bad ? 1 : 0);
})();
