/* Камерарий: смена страниц внутри книги без пустого экрана.
   node tools/playwright-check/check_camerarius_perehod.js [адрес] [chromium|webkit|оба] [папка для видео] [ширина] [mig — только мигания]
   Обычная и медленная сеть (каждая картинка и текст +900 мс), обычное движение и «меньше движения».
   1) в странице на каждом кадре: видимость новой и прежней страницы вместе не ниже 0,31 (v315: вкладки и группы едут листом, эмблема меняется сразу, одним кадром; пока лист стоит, страница под ним спрятана и считается вместе с ним);  2) видео 25 к/с покадрово (ffmpeg + python3 numpy): под шапкой не одна бумага.
   3) отдельно прыжки к группам и смена вида, видео покадрово: гравюры на месте, названия вкладок на месте, чёрной полосы под шапкой нет. */
const pw = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const BASE = process.argv[2] || 'http://localhost:8977/', ENG = !process.argv[3] || process.argv[3] === 'оба' ? ['chromium','webkit'] : [process.argv[3]], OUT = process.argv[4] || fs.mkdtempSync(path.join(os.tmpdir(), 'cam-')), WS = process.argv[5] ? [+process.argv[5]] : [390, 1280];
fs.mkdirSync(OUT, {recursive:true});
const GR = JSON.parse(fs.readFileSync(os.homedir()+'/Projects/knigi-novye/camerarius/podacha/gruppy.json', 'utf8')), PT = ['plants','animals','birds','fish'], ORD = PT.map(p => GR[p].flatMap(g => g.ids)), nx = (id, k) => { const L = ORD[id[0]-1]; return L[(L.indexOf(id)+k+100)%100]; }, no = id => ORD[id[0]-1].indexOf(id)+1;   // порядок эмблем: по группам
let bad = 0, n = 0; const ok = (a, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', a, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } }, W = ms => new Promise(r => setTimeout(r, ms));
const PY = `
import sys,subprocess,numpy as np
f,w,h,top,bot=sys.argv[1],*map(int,sys.argv[2:6])
b=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w)
o=[]
for x in a:
    g=x[top:bot].astype(int); e=(np.abs(g[:,3:]-g[:,:-3])>22).mean()*1e4
    o.append(int(e))
print(' '.join(map(str,o)))
`;
// чёрная полоса ниже шапки; пропали названия (светлые штрихи в чёрной шапке); пропали гравюры (мелкие штрихи: на телефоне в левой колонке, где в списке только гравюры)
const PY2 = `
import sys,subprocess,numpy as np
f,w,h,k=sys.argv[1],*map(int,sys.argv[2:5])
b=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w)[k:]
B,N,E=[],[],[]
for x in a:
    r=np.nonzero((x[:h-8,2:w-2]<45).mean(1)>.85)[0]; low=int(r[-1])+1 if len(r) else 0; B.append(low)
    t=x[0:max(low,40) if low<140 else 120].astype(int); N.append(int((t[:,2:]-t[:,:-2]>30).sum()))
    g=x[135:h-90,16:140 if w<700 else w-16].astype(int); E.append((np.abs(g[:,1:]-g[:,:-1])>14).mean()*100)
E=np.array(E); N=np.array(N); n=len(a)
# поштучно: место гравюры на кадр опустело, а до и после — та же неподвижная картина
G=np.abs(np.diff(a[:,:,16:140 if w<700 else w-16].astype(np.int16),axis=2))>14
P=np.concatenate([np.stack([c[:,y:y+60].mean((1,2))*100 for y in range(135,h-100,30)],1) for c in np.array_split(G,1 if w<700 else 9,axis=2)],1); O=[]
for i in range(4,n-9):
    for u in range(1,4):
        for v in range(1,9):
            q=(P[i]<1.5)&(P[i-u]>5)&(np.abs(P[i-u]-P[i+v])<1.5)
            if q.any() and np.median(np.abs(P[i-u]-P[i+v])[np.maximum(P[i-u],P[i+v])>2])<.6 and (not O or O[-1]!=i): O.append(i)
loc=lambda q,i:min(np.median(q[max(0,i-12):i+1]),np.median(q[i:i+13]))
print(n,'|',' '.join('%d:%d'%(i+k,B[i]) for i in range(n) if B[i]>(104 if w<700 else 126)),'|',' '.join('%d:%d'%(i+k,N[i]) for i in range(n) if N[i]<.4*np.median(N)),'|',' '.join('%d:%.1f/%.1f'%(i+k,E[i],loc(E,i)) for i in range(n) if E[i]<.12*loc(E,i) and loc(E,i)>4)+' '+' '.join('%d:место'%(i+k) for i in O),'|','%.1f %.2f %d'%(np.median(E),min(E[i]/max(loc(E,i),.1) for i in range(n)),N.min()))
`;
async function mig(b, eng, w, slow){
  const T = eng+' '+w+(slow ? ' медленно' : '')+' мигания: ', h = w < 700 ? 844 : 900, c = await b.newContext({viewport:{width:w, height:h}, hasTouch:w < 700, isMobile:w < 700, recordVideo:{dir:OUT, size:{width:w, height:h}}}), p = await c.newPage(), t0 = Date.now(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => localStorage.setItem('ic-lang', 'ru')); if(slow) await p.route(/camerarius\/(img|thumb|text|kniga)\//, async r => { await W(900); r.continue().catch(() => {}); });
  await p.goto(BASE+'?mig#/camerarius/birds'); await p.waitForSelector('.ic-kl-row'); await W(slow ? 3500 : 2500); const start = Date.now()-t0, tap = (s, k) => p.evaluate(([s, k]) => document.querySelectorAll('#iconologie '+s)[k].click(), [s, k]);   // ряд крутится: нужное название может быть за краем

  for(const k of [4, 12, 1]){ await tap('.ic-kl-grs button', k); await W(slow ? 3400 : 2300); const d = await p.evaluate(k => document.querySelectorAll('#iconologie .ic-kl-secs h2')[k].getBoundingClientRect().top - document.querySelector('#iconologie .ic-kl-gr').getBoundingClientRect().bottom, k); ok(T+'заголовок группы под рядом', d > 4 && d < 26, [k, d]); }
  await p.evaluate(() => { window.dispatchEvent(new Event('wheel')); scrollBy(0, 300); }); await W(slow ? 2200 : 700);
  for(const v of ['grid','list','grid','list','grid','list']){ await p.evaluate(v => document.querySelector('#iconologie .ic-kl-sw [data-v="'+v+'"]').click(), v); await W(slow ? 2600 : 1200); ok(T+v, await p.evaluate(v => !!document.querySelector('#iconologie .ic-kl-'+v), v)); }
  const v = p.video(); await c.close(); const f = path.join(OUT, 'mig-'+eng+'-'+w+(slow ? '-slow' : '')+'.webm'); fs.renameSync(await v.path(), f);
  const o = cp.execFileSync('/usr/bin/python3', ['-c', PY2, f, w, h, Math.round(start/40)], {maxBuffer:1e8}).toString().trim().split('|').map(x => x.trim());
  ok(T+'чёрной полосы под шапкой нет', !o[1], o[1]); ok(T+'названия вкладок на месте', !o[2], o[2]); ok(T+'гравюры на месте', !o[3], o[3]); ok(T+'ошибок нет', !errs.length, errs); console.log(T+'кадров '+o[0]+', штрихи гравюр: обычно, наименьшая доля, названия: '+o[4]);
}
async function run(b, eng, w, slow, still){
  const T = eng+' '+w+(slow ? ' медленно' : '')+(still ? ' меньше движения' : '')+': ', h = w < 700 ? 844 : 900;
  const c = await b.newContext({viewport:{width:w, height:h}, hasTouch:w < 700, isMobile:w < 700, reducedMotion:still ? 'reduce' : 'no-preference', recordVideo:{dir:OUT, size:{width:w, height:h}}});
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const t00 = Date.now();
  await p.addInitScript(() => { localStorage.setItem('ic-lang', 'ru'); window.__f = []; const f = () => { const r = document.querySelector('#iconologie > .ic-cam'); if(r){ const old = [...document.querySelectorAll('.ic-cam-old')].reduce((s, g) => s + +getComputedStyle(g).opacity, 0);
    const im = r.querySelector('.ic-cam-hero'); window.__f.push([Math.round(performance.now()), +(+getComputedStyle(r).opacity + old + document.querySelectorAll('.ic-kl-pane').length*(+getComputedStyle(r).opacity < .5 ? 1 : 0)).toFixed(2), document.querySelectorAll('.ic-cam-old').length, location.hash, im ? im.src.split('?')[0].slice(-10, -5) : '', im ? im.complete : true]); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  if(slow) await p.route(/camerarius\/(img|thumb|text|kniga)\//, async r => { await W(900); r.continue().catch(() => {}); });
  await p.goto(BASE+'?perehod#/camerarius/birds'); await p.waitForSelector('.ic-kl-row'); await p.waitForTimeout(slow ? 3500 : 2500);
  const start = Date.now()-t00; await p.evaluate(() => { __f.length = 0; });
  const id = () => p.evaluate(() => ({hash:location.hash, hero:(document.querySelector('.ic-cam-hero')||{src:''}).src.split('?')[0].slice(-10, -5), num:(document.querySelector('.ic-cam-num')||{}).textContent, y:scrollY, h1:document.querySelector('.ic-cam h1').textContent, old:document.querySelectorAll('.ic-cam-old').length}));
  const LQ = nx('3-012', 10), wait = slow ? 2100 : 900, scroll = y => p.evaluate(y => { window.dispatchEvent(new Event('wheel')); scrollTo(0, y); }, y);
  const row = i => p.evaluate(i => document.querySelector('#iconologie .ic-kl-row[data-id="'+i+'"]').click(), i);
  const next = d => p.evaluate(d => document.querySelector('.ic-cam-fl [data-d="'+d+'"]').click(), d), bk = () => p.evaluate(() => document.querySelector('.ic-cam-bk').click());
  await scroll(await p.evaluate(() => Math.round(document.querySelector('[data-id="3-012"]').getBoundingClientRect().top+scrollY-300))); await W(wait); const y0 = (await id()).y;
  await row('3-012'); await W(wait); let s = await id(); ok(T+'из списка в эмблему, сверху', s.hash.endsWith('3-012') && s.hero === '3-012' && s.y === 0 && s.num === no('3-012')+' из 100' && !s.old, s);
  await bk(); await W(wait); s = await id(); ok(T+'«К списку»: то же место', s.hash.endsWith('/birds') && Math.abs(s.y-y0) < 3, [s, y0]);
  await row('3-012'); await W(wait); await scroll(600); await W(300);
  await p.goBack(); await W(wait); s = await id(); ok(T+'«назад» браузера: то же место', s.hash.endsWith('/birds') && Math.abs(s.y-y0) < 3, [s, y0]);
  await row('3-012'); await W(wait); await scroll(700); await W(250);
  await next(1); await W(wait); s = await id(); ok(T+'листание кнопкой', s.hero === nx('3-012', 1) && s.y === 0 && s.num === no('3-012')+1+' из 100', s);
  if(w < 700){ await p.evaluate(() => { const t = document.querySelector('.ic-cam-hero'), ev = (n, x) => { const e = new Event(n, {bubbles:true, cancelable:true}); e.touches = n === 'touchend' ? [] : [{clientX:x, clientY:300}]; e.changedTouches = [{clientX:x, clientY:300}]; t.dispatchEvent(e); }; ev('touchstart', 300); ev('touchmove', 240); ev('touchmove', 150); ev('touchend', 150); });
    await W(wait); s = await id(); ok(T+'листание пальцем', s.hero === nx('3-012', 2), s); await next(-1); await W(wait); }
  for(let i = 0; i < 9; i++){ await next(1); await W(70); } await W(wait+300); s = await id(); ok(T+'быстрое листание: последняя, без очереди', s.hero === LQ && s.hash.endsWith(LQ) && s.num === no(LQ)+' из 100' && !s.old, s);
  await W(300); await bk(); await W(wait); s = await id(); const vis = await p.evaluate(i => { const r = document.querySelector('#iconologie .ic-kl-row[data-id="'+i+'"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, LQ); ok(T+'после листания строка последней видна', s.hash.endsWith('/birds') && vis, s);
  if(slow){ await row('3-040'); await W(60); await next(1); await W(60); await next(1); await W(wait); s = await id(); ok(T+'листаем, не дождавшись гравюры: последняя', s.hero === nx('3-040', 2), s); await bk(); await W(wait); s = await id(); ok(T+'…и «К списку» в список', s.hash.endsWith('/birds'), s); }
  // группы и смена вида
  for(const k of [4, 9, 0]){ await p.evaluate(k => document.querySelectorAll('#iconologie .ic-kl-grs button')[k].click(), k); await W(wait+600); }
  for(const v of ['grid','list','grid']){ await p.evaluate(v => document.querySelector('#iconologie .ic-kl-sw [data-v="'+v+'"]').click(), v); await W(wait); ok(T+'вид '+v, await p.evaluate(v => !!document.querySelector('#iconologie .ic-kl-'+v) && !document.querySelector('.ic-cam-old'), v)); }
  await scroll(1500); await W(wait); await p.evaluate(() => document.querySelector('#iconologie .ic-kl-sw [data-v="list"]').click()); await W(wait);
  for(const t of ['/plants', '/fish', '', '/animals']){ await p.evaluate(t => document.querySelector('.ic-kl-nav a[href="#/camerarius'+t+'"]').click(), t); await W(wait); s = await id(); ok(T+'вкладка '+(t||'книга'), s.hash === '#/camerarius'+t && s.y === 0 && !s.old, s); }
  const F = await p.evaluate(() => __f), low = F.filter(x => x[1] < .31), wrong = F.filter((x, i) => i > 60 && x[4] && x[3].endsWith(x[4]) === false && x[2] === 0 && F.slice(i, i+45).every(z => z[3] === x[3] && z[4] === x[4]));
  ok(T+'кадры: страница всегда видна ('+F.length+')', !low.length, low.slice(0, 5)); ok(T+'не та эмблема не застревает', !wrong.length, wrong.slice(0, 3));
  ok(T+'ошибок нет', !errs.length, errs);
  const top = 110, bot = h-90, v = p.video(); await c.close(); const f = path.join(OUT, eng+'-'+w+(slow ? '-slow' : '')+(still ? '-still' : '')+'.webm'); fs.renameSync(await v.path(), f);
  const e = cp.execFileSync('/usr/bin/python3', ['-c', PY, f, w, h, top, bot], {maxBuffer:1e8}).toString().trim().split(' ').map(Number), k = Math.round(start/40), q = e.slice(k), blank = q.map((x, i) => [i+k, x]).filter(x => x[1] < (w < 700 ? 40 : 20));
  ok(T+'видео: пустых кадров нет ('+q.length+')', !blank.length, blank.slice(0, 12)); console.log(T+'кадров '+q.length+', пустых '+blank.length+', наименьшая заполненность '+Math.min(...q)+', средняя '+Math.round(q.reduce((a, x) => a+x, 0)/q.length));
}
(async () => { await Promise.all(ENG.map(async eng => { const b = await pw[eng].launch(); for(const w of WS) { if(process.argv[6] !== 'mig') await Promise.all([[false, false], [true, false], [false, true]].map(a => run(b, eng, w, ...a).catch(e => ok(eng+w+' прогон', 0, e.message)))); await Promise.all([false, true].map(x => mig(b, eng, w, x).catch(e => ok(eng+w+' мигания', 0, e.message)))); } await b.close(); }));
  console.log(bad ? 'НЕВЕРНО '+bad+' из '+n : 'ВСЁ ВЕРНО из '+n, OUT); process.exit(bad ? 1 : 0); })();
