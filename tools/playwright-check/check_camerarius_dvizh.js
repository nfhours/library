/* Камерарий: листание (listy.js; HANDOFF, v315).
   node tools/playwright-check/check_camerarius_dvizh.js [адрес] [chromium|webkit] [ширина] [ru|en|fr] [разделы через запятую] [medl — 1,5 Мбит и пустой кеш]
   Разделы: sluch, koso, kray, posadka, kadry, vid, nazad, ryad, still. Они независимы: можно запускать рядом, по одному процессу на раздел.
   Chromium: касания настоящие (Input.dispatchTouchEvent). WebKit: нажатия настоящие (touchscreen.tap), движение пальца — события касания из страницы, другого способа в Playwright нет. */
const pw = require('playwright'), A = process.argv, BASE = A[2] || 'http://localhost:8977/', E = A[3] || 'webkit', w = +A[4] || 390, LG = A[5] || 'ru', touch = w < 700, H = touch ? 844 : 900;
const ALL = ['sluch','koso','kray','posadka','kadry','vid','nazad','ryad','still'], RUN = A[6] && A[6] !== 'vse' ? A[6].split(',') : ALL, SLOW = A[7] === 'medl';
const T = [E, w, LG].join(' ')+(SLOW ? ' медленно' : '')+': ', TB = ['','plants','animals','birds','fish'], W = ms => new Promise(r => setTimeout(r, ms)), R = a => a[Math.floor(Math.random()*a.length)];
let bad = 0, n = 0; const ok = (a, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', T+a, x === undefined ? '' : JSON.stringify(x).slice(0, 1600)); } };
async function open(b, hash, still){
  const c = await b.newContext({viewport:{width:w, height:H}, hasTouch:touch, isMobile:touch, reducedMotion:still ? 'reduce' : 'no-preference'}), p = await c.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
  await c.addInitScript(l => { localStorage.getItem('ic-lang') || localStorage.setItem('ic-lang', l);
    // удержание: лист стоит в конце пути (posadka), снятие листа ждёт
    const ST = window.setTimeout, an = Element.prototype.animate; window.__h = null; window.__q = [];
    window.setTimeout = function(f, ms, ...a){ if(window.__h && (ms === 160 || ms > 340 && ms < 1000 && window.__h === 'end')){ __q.push([ms, f]); return 0; } return ST.call(window, f, ms, ...a); };
    Element.prototype.animate = function(k, o){ const x = an.call(this, k, o); if(window.__h === 'end' && o && /^(forwards|both)$/.test(o.fill) && o.duration > 340){ x.pause(); x.currentTime = o.duration; (window.__an = window.__an||[]).push(x); } return x; };
  }, LG);
  if(process.env.SLED) await p.route(/listy\.js/, async r => { const f = await r.fetch(); let t = await f.text(); const L = (a, x) => { if(!t.includes(a)) throw Error('след: '+a); t = t.replace(a, x+a); }; L('var cut = !!fl, i;', '(window.__s=window.__s||[]).push("down"+(fl?1:0));'); L('tch = {id:p.identifier', '__s.push("tch");'); L('if(Math.abs(dy)*1 >', '__s.push("dir"+[dx,dy,!!fl,on(),s&&!s.isCollapsed]);'); L('G = null; skip = performance.now(); x = g.x;', '__s.push("lift"+[e.type,g.x,q&&q.v,e.timeStamp-(q&&q.pt)]);'); r.fulfill({response:f, body:t}); });
  if(SLOW){ let q = Promise.resolve(); await p.route(/_camerarius|camerarius\/(img|thumb|text|kniga|book|entries)/, async r => { let f; try{ f = await r.fetch(); }catch(e){ return; } const L = (await f.body()).length; q = q.then(() => W(40 + L*8/1500)); await q; r.fulfill({response:f}).catch(() => {}); }); }
  await p.goto(BASE+'?dv'+Math.random()+'#/camerarius'+hash); await p.waitForSelector('#iconologie .ic-kl-sec, .ic-cam-hero', {timeout:40000}); await W(SLOW ? 1500 : 1100);
  p.cdp = E === 'chromium' ? await c.newCDPSession(p) : null; return p;
}
// палец: P — точки пути [x, y], паузы step мс
async function finger(p, P, step = 14, hold = 0){
  if(p.cdp){ const s = (type, q) => p.cdp.send('Input.dispatchTouchEvent', {type, touchPoints:q ? [{x:q[0], y:q[1], id:1}] : []}); await s('touchStart', P[0]); for(const q of P.slice(1)){ await W(step); await s('touchMove', q); } if(hold) await W(hold); await s('touchEnd'); return; }
  await p.evaluate(async ([P, step, hold]) => { const t = document.elementFromPoint(...P[0]); let st = 0;
    const ev = (n, q) => { const e = new Event(n, {bubbles:true, cancelable:true}), o = {identifier:1, clientX:q[0], clientY:q[1], target:t}; e.touches = n === 'touchend' ? [] : [o]; e.changedTouches = [o]; t.dispatchEvent(e); return e.defaultPrevented; };
    ev('touchstart', P[0]); let L = P[0], own = 0; for(const q of P.slice(1)){ await new Promise(r => setTimeout(r, step)); const pr = ev('touchmove', q); if(!pr){ if(!own) window.scrollBy(0, L[1]-q[1]); } else own = 1; L = q; } if(hold) await new Promise(r => setTimeout(r, hold)); ev('touchend', L);
    if(P.length < 3 || Math.hypot(L[0]-P[0][0], L[1]-P[0][1]) < 8) t.click(); }, [P, step, hold]);
}
const way = (x, y, dx, dy, k = 7) => Array.from({length:k+1}, (_, i) => [x+dx*i/k, y+dy*i/k]);
const swipe = (p, d, o = {}) => finger(p, way(d > 0 ? w*.75 : w*.25, o.y || 520, -d*(o.dx || w*.42), o.dy || 0, o.k), o.step || 12, o.hold);
const st = p => p.evaluate(() => { const q = s => document.querySelector('#iconologie '+s), D = document.documentElement, B = [...document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')], c = q('.ic-kl-gr [aria-current]'), k = B.indexOf(c), e = q('.ic-kl-gr').getBoundingClientRect().bottom, S = document.querySelectorAll('#iconologie > .ic-kl .ic-kl-sec'), vw = D.clientWidth;
  const m = c.offsetLeft+c.offsetWidth/2, L = B[B.length-1], lo = vw < 760 ? 12 : Math.round(q('.ic-kl-nav .ic-bt-tabs a').getBoundingClientRect().left), s = Math.max(-lo, Math.min(Math.max(-lo, L.offsetLeft+L.offsetWidth-vw+12), m-vw/2)), le = q('.ic-kl-lens'), cv = le.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat), clip = [0, cv[1], 0, cv.length > 3 ? cv[3] : cv[1]];
  const r = c.getBoundingClientRect(), el = document.querySelector('#iconologie > .ic-kl-in'), cs = getComputedStyle(el);
  return {h:location.hash, t:(q('.ic-kl-nav [aria-current]')||{dataset:{}}).dataset.t, k, n:B.length, name:c.textContent, y:Math.round(scrollY*100)/100, gap:S[k] ? Math.round((S[k].getBoundingClientRect().top-e)*100)/100 : null, row:Math.round((r.left-(c.offsetLeft-s))*10)/10, lens:[Math.round((clip[3]-r.left)*10)/10, Math.round((vw-clip[1]-r.right)*10)/10], op:cs.opacity, tr:cs.transform,
    over:[...document.querySelectorAll('.ic-kl-pane')].filter(x => { const z = x.getBoundingClientRect(); return z.right > 0 && z.left < vw; }).length, pages:document.querySelectorAll('#iconologie > .ic-wrap').length, sw:D.scrollWidth-vw, v:document.querySelector('.ic-kl-secs').className, len:history.length}; });
// всё стоит на месте: k — группа под рядом
const good = (s, t, k) => s.t === t && s.k === k && s.h === '#/camerarius'+(t ? '/'+t : '') && (k ? s.gap === 14 : s.y === 0) && Math.abs(s.row) < 1 && s.lens.every(x => Math.abs(x) < 1) && s.op === '1' && s.tr === 'none' && !s.over && s.pages === 1 && s.sw <= 0;
const calm = async p => { await W(SLOW ? 1500 : 950); let s = await st(p); for(let i = 0; i < 12 && s.over; i++){ await W(120); s = await st(p); } return s; };   // загруженная машина доводит лист позже; застрявший лист всё равно виден
const at = (p, s, i = 0) => p.evaluate(([s, i]) => { const r = document.querySelectorAll('#iconologie '+s)[i].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }, [s, i]);
const tap = async (p, q) => touch ? p.touchscreen.tap(...q) : p.mouse.click(...q);
const tab = async (p, t) => tap(p, await at(p, '.ic-kl-nav a', TB.indexOf(t)));
const seen = p => p.evaluate(() => [...document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')].map((b, i) => [i, b.getBoundingClientRect()]).filter(x => x[1].left+x[1].width/2 > 8 && x[1].left+x[1].width/2 < innerWidth-8).map(x => x[0]));
const jump = async (p, k) => { await p.evaluate(k => document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')[k].click(), k); return calm(p); };
const N = {}; const near = (t, k, d) => { k += d; if(k >= 0 && k < N[t]) return [t, k]; const o = TB[TB.indexOf(t)+d]; return o === undefined ? [t, k-d] : [o, d > 0 ? 0 : N[o]-1]; };
async function count(p){ for(const t of TB){ await p.evaluate(h => { location.hash = h; }, '#/camerarius'+(t ? '/'+t : '')); await W(800); N[t] = (await st(p)).n; } }

const S = {
  // 60 быстрых нажатий и смахиваний: шесть серий по десять, после каждой открыто последнее
  async sluch(b){
    const p = await open(b, '/birds'); await count(p); let cur = ['fish', 0]; ok('сначала всё на месте', good(await calm(p), 'fish', 0), await st(p));
    for(let r = 0; r < 6; r++){ const log = [];
      for(let i = 0; i < 10; i++){ const a = R(touch ? ['t','g','g','s','s','s'] : ['t','g','g']);
        if(a === 't'){ const t = R(TB); if(t !== cur[0] || cur[1]){ await tab(p, t); cur = [t, 0]; log.push(t||'книга'); } }
        else if(a === 'g'){ const hit = await p.evaluate(() => { const g = document.querySelector('.ic-kl-gr'); window.__hit = null; g.addEventListener('pointerdown', e => { const x = e.target.closest('button'); window.__hit = x ? [document.querySelector('.ic-kl-nav [aria-current]').dataset.t, +x.dataset.g] : [null]; }, {capture:true, once:true}); const v = [...g.querySelectorAll('button')].map(x => x.getBoundingClientRect()).filter(x => x.left+x.width/2 > 10 && x.left+x.width/2 < innerWidth-10), z = v[Math.floor(Math.random()*v.length)]; return [z.x+z.width/2, z.y+25]; });
          await tap(p, hit); const z = await p.evaluate(() => window.__hit); if(z && z[0] !== null) cur = z; log.push('гр '+(z && z[1])); }
        else { const d = R([1, -1]); await swipe(p, d, {k:5, step:8}); cur = near(cur[0], cur[1], d); log.push(d > 0 ? '←' : '→'); }
        const o = R([10, 60, 150, 400]); await W(o); log.push(o+'/'+await p.evaluate(() => { const c = document.querySelector('.ic-kl-gr [aria-current]'); return (document.querySelector('.ic-kl-nav [aria-current]')||{dataset:{}}).dataset.t+(c && c.dataset.g); })); }
      const s = await calm(p); ok('серия '+(r+1)+': открыто последнее', good(s, ...cur), [cur, s.t+s.k+' '+s.y+' '+s.gap+' '+s.over, log.join(' '), process.env.SLED && await p.evaluate(() => __s.splice(0).slice(-24).join(' '))]); cur = [s.t, s.k]; }
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  async koso(b){
    if(!touch) return; const p = await open(b, '/animals'); let s = await jump(p, 2), y = s.y;
    for(const [d, dy, to] of [[1, 70, 3], [-1, 70, 2], [1, -70, 3], [-1, -70, 2]]){ await swipe(p, d, {dy}); s = await calm(p); ok('наискосок '+d+' '+dy, good(s, 'animals', to), s); }
    await swipe(p, 1, {dx:60, hold:150}); s = await calm(p); ok('отпустили рано: возврат', good(s, 'animals', 2) && s.y === y, s);
    await finger(p, way(200, 640, 40, -260, 9), 14); s = await calm(p); ok('вверх: обычная прокрутка, не листание', s.y > y+100 && s.t === 'animals' && s.tr === 'none' && !s.over, [y, s]);
    // край экрана — жест Safari
    s = await jump(p, 2); await finger(p, way(12, 500, 220, 0), 12); s = await calm(p); ok('от левого края 24 px не листает', good(s, 'animals', 2), s); await finger(p, way(w-12, 500, -220, 0), 12); s = await calm(p); ok('от правого края не листает', good(s, 'animals', 2), s);
    // прокрутка вниз и сразу смахивание: листаем от выделенной группы
    for(const dy of [-300, -520, 380]){ await finger(p, way(200, dy < 0 ? 700 : 300, 0, dy, 6), 9); await W(30); const q = await st(p), d = dy === -520 ? -1 : 1; await swipe(p, d, {k:5, step:9}); s = await calm(p); const z = (q.k+d+q.n)%q.n; ok('прокрутка и сразу смахивание '+dy, Math.abs(s.k-z) <= 1 && good(s, 'animals', s.k), [q, s]); }
    // смахивание по эмблеме её не открывает, нажатие открывает
    s = await jump(p, 3); const q = await at(p, '[data-g="3"] .ic-kl-row'); await finger(p, way(q[0], q[1], -170, 4), 12); s = await calm(p); ok('смахивание по эмблеме: листает, не открывает', good(s, 'animals', 4), s);
    await finger(p, way(q[0], 400, -12, 0, 3), 14, 200); s = await calm(p); ok('чуть сдвинули и отпустили: эмблема не открылась', s.h === '#/camerarius/animals', s);
    await tap(p, await at(p, '[data-g="4"] .ic-kl-row')); await W(900); ok('нажатие открывает эмблему, ряд на месте', await p.evaluate(() => /\/2-\d{3}$/.test(location.hash) && getComputedStyle(document.querySelector('.ic-kl-gr')).visibility === 'visible'), await p.evaluate(() => location.hash));
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  // край вкладки туда и обратно, адрес и история
  async kray(b){
    if(!touch) return; const p = await open(b, ''); await count(p); await p.evaluate(() => { location.hash = '#/camerarius'; }); let s = await calm(p);
    for(let i = 0; i < 4; i++){ const a = TB[i], c = TB[i+1]; await jump(p, N[a]-1); const l0 = (await st(p)).len, y0 = (await st(p)).y; await swipe(p, 1); s = await calm(p); ok((a||'книга')+' → '+c, good(s, c, 0) && s.len === l0+1, s);
      await p.goBack(); s = await calm(p); ok('«назад» в '+(a||'книгу')+': прежнее место', s.t === a && s.y === y0 && !s.over && s.op === '1', [y0, s]); await swipe(p, 1); s = await calm(p); ok('снова '+c, good(s, c, 0), s);
      await swipe(p, -1); s = await calm(p); ok(c+' → '+(a||'книга')+', последняя группа', good(s, a, N[a]-1), s); await swipe(p, 1); s = await calm(p); ok('и опять '+c, good(s, c, 0), s); }
    { const l = s.len; await jump(p, 3); await swipe(p, 1); await calm(p); await swipe(p, 1); s = await calm(p); ok('группы истории не добавляют', s.len === l && good(s, 'fish', 5), s); }
    await jump(p, N.fish-1); await swipe(p, 1); s = await calm(p); ok('после последней ничего: пружинит', good(s, 'fish', N.fish-1), s); await p.evaluate(() => { location.hash = '#/camerarius'; }); await calm(p); await swipe(p, -1); s = await calm(p); ok('перед первой ничего', good(s, '', 0), s);
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  // лист доехал — страница под ним — лист снят: разница 0 точек. Chromium складывает прозрачный слой листа с бумагой с округлением: у краёв букв до 12 из 255, глазом не видно; WebKit — ровно 0 (на компьютере бывает одна буква, вставшая на долю точки иначе)
  async posadka(b){
    const p = await open(b, ''), z = await p.context().newPage(); await z.setContent('<canvas></canvas>'); await p.bringToFront();
    const diff = (a, c) => z.evaluate(async L => { const D = []; for(const s of L){ const i = new Image(); i.src = 'data:image/png;base64,'+s; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d', {willReadFrequently:true}); g.drawImage(i, 0, 0); D.push(g.getImageData(0, 0, i.width, i.height)); } let m = 0, mx = 0, b = [1e9, 1e9, 0, 0]; const [x, y] = D; for(let i = 0; i < x.data.length; i += 4){ const v = Math.max(...[0,1,2].map(j => Math.abs(x.data[i+j]-y.data[i+j]))); if(v){ m++; mx = Math.max(mx, v); const X = i/4%x.width, Y = i/4/x.width|0; b = [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)]; } } return {m, mx, b:m ? b : 0}; }, [a.toString('base64'), c.toString('base64')]);
    const cases = [['animals', 1], ['animals', 5], ['animals', 24], ['birds', 0], ['birds', 3], ['animals', 0], ['', 0], ['', 2], ['', 4], ['fish', 0]]; let sum = 0;
    for(const v of ['list','grid']) for(const [t, k] of cases){
      if(t === '' && v === 'grid') continue; const s0 = await st(p); if(s0.v.includes('ic-kl-'+(v === 'list' ? 'grid' : 'list')) && await p.$('.ic-kl-sw')){ await p.evaluate(v => document.querySelector('.ic-kl-sw [data-v="'+v+'"]').click(), v); await W(1000); }
      if((await st(p)).t === t && (await st(p)).k === k) continue; await W(300);
      await p.evaluate(() => { window.__h = 'end'; window.__q = []; window.__an = []; }); const same = (await st(p)).t === t;
      await p.evaluate(([t, k, same]) => { if(same) document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')[k].click(); else document.querySelector('.ic-kl-nav a[data-t="'+t+'"]').click(); }, [t, k, same]);
      await p.waitForFunction(() => window.__an.length >= 2); await W(850); const a = await p.screenshot(); await p.evaluate(() => { window.__h = 'cov'; __an.forEach(x => x.finish()); }); await W(260); const c = await p.screenshot(); const cov = await p.evaluate(() => __q.some(x => x[0] === 160)); await p.evaluate(() => { window.__h = null; __q.splice(0).forEach(x => x[1]()); }); await W(350); const d = await p.screenshot();
      const x = await diff(a, c), y = await diff(c, d); sum++; ok('посадка '+(t||'книга')+' '+k+' '+v+': 0 точек', cov && x.mx <= 2 && (E === 'webkit' ? !y.m || !touch && y.m < 60 : y.mx <= 12), {cov, доехал:x, снят:y}); if(process.env.KADR && (x.m || y.m)) ['a','c','d'].forEach((q, i) => require('fs').writeFileSync(process.env.KADR+'/'+[E, w, t||'kniga', k, v, q].join('-')+'.png', [a, c, d][i])); await W(250);
    }
    ok('посадок проверено', sum > 12, sum); ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  // по кадрам: страница и лист вместе закрывают экран, выделение идёт без остановок (кроме тех, что сделал сам палец) и в одну сторону
  async kadry(b){
    const p = await open(b, '/birds'); await p.evaluate(() => { window.__f = null; window.__dn = 0; addEventListener('touchstart', () => { __dn = 1; }, true); addEventListener('touchend', () => { __dn = 0; }, true); requestAnimationFrame(function f(){ if(window.__f){ const m = document.querySelector('#iconologie > .ic-kl-in').getBoundingClientRect(), L = [[m.left, m.right, +getComputedStyle(document.querySelector('#iconologie > .ic-kl-in')).opacity]], vw = document.documentElement.clientWidth; const pad = (vw-Math.min(vw, m.width))/2; document.querySelectorAll('.ic-kl-pane').forEach(x => { const r = x.getBoundingClientRect(); L.push([r.left, r.right, 1]); }); L[0][0] -= pad; L[0][1] += pad;
      const V = L.filter(r => r[2] > .5 && r[1] > 0 && r[0] < vw).sort((a, c) => a[0]-c[0]); let c = 0, x = 0; V.forEach(r => { c += Math.max(0, Math.min(vw, r[1])-Math.max(x, r[0], 0)); x = Math.max(x, r[1]); }); const cv = document.querySelector('.ic-kl-lens').style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat), cp = [cv[1], cv.length > 3 ? cv[3] : cv[1]], s = -new DOMMatrix(document.querySelector('.ic-kl-gin > .ic-kl-grs').style.transform).e, z = document.getElementById('ic-stack').getBoundingClientRect(); __f.push([Math.round(performance.now()*10)/10, Math.round(vw-c), Math.round((s+(cp[1]+vw-cp[0])/2)*10)/10, z.top, z.height, window.__dn]); } requestAnimationFrame(f); }); });
    const rec = async (name, f, same) => { await p.evaluate(() => { window.__f = []; }); await f(); await W(900); const F = await p.evaluate(() => { const f = __f; window.__f = null; return f; }), gap = Math.max(...F.map(x => x[1]));
      ok(name+': пустых кадров нет', gap <= 26, F.filter(x => x[1] > 26).slice(0, 4)); ok(name+': шапка стоит', F.every(x => x[3] === 0 && x[4] === F[0][4]));
      if(same){ const c = F.map(x => x[2]), a = c[0], z = c[c.length-1], g = Math.sign(z-a), i0 = c.findIndex(x => Math.abs(x-a) > .5), i1 = c.findIndex(x => Math.abs(x-z) < 2), mid = F.slice(i0, i1+1), still = mid.filter((x, i) => i && !x[5] && !mid[i-1][5] && Math.abs(x[2]-mid[i-1][2]) < .05 && x[0]-mid[i-1][0] > 9), back = mid.filter((x, i) => i && (x[2]-mid[i-1][2])*g < -.6);
        ok(name+': выделение без остановок и назад не ходит', i0 > 0 && i1 > i0 && !still.length && !back.length, {a, z, still, back, c:mid.map(x => x[2])}); } return F.length; };
    let q = 0; for(const k of [1, 2, 5, 3]) q += await rec('нажатие на группу '+k, () => p.evaluate(k => document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')[k].click(), k), true);
    if(touch) for(const d of [1, 1, -1]) q += await rec('смахивание '+d, () => swipe(p, d, {k:10, step:16}), true);
    for(const t of ['fish','','plants','animals']) q += await rec('вкладка '+(t||'книга'), () => tab(p, t)); console.log(T+'кадров '+q);
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  async vid(b){
    const p = await open(b, '/plants'); const flip = () => p.evaluate(() => document.querySelector('.ic-kl-sw [aria-pressed="false"]').click());
    for(const y of [0, 260, 3000, 9000]){ await p.evaluate(y => { dispatchEvent(new Event('wheel')); scrollTo(0, y); }, y); await W(600); const a = await st(p), Y = []; for(let i = 0; i < 10; i++){ await flip(); await W(i % 3 ? 130 : 480); Y.push(await p.evaluate(() => scrollY)); } await W(500); const s = await st(p); ok('список и плитка 10 раз от '+y, s.y === a.y && s.v === a.v && s.k === a.k && new Set(Y.filter((_, i) => i % 2)).size === 1 && new Set(Y.filter((_, i) => !(i % 2))).size === 1 && !s.over, [a, s, Y]); }
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  async nazad(b){
    const p = await open(b, '/birds'); let s = await jump(p, 4); await p.evaluate(() => { dispatchEvent(new Event('wheel')); scrollBy(0, 180); }); s = await calm(p); const y = s.y;
    const row = async () => { const id = await p.evaluate(() => { const r = [...document.querySelectorAll('#iconologie .ic-kl-row')].find(x => { const r = x.getBoundingClientRect(); return r.top > 150 && r.bottom < innerHeight-10; }); return r.dataset.id; }); await tap(p, await at(p, '.ic-kl-row[data-id="'+id+'"]')); await W(1000); return id; };
    let id = await row(); ok('эмблема открыта сверху, ряд на месте', await p.evaluate(id => location.hash.endsWith(id) && scrollY === 0 && !document.querySelector('.ic-kl-gr').classList.contains('ic-kl-off'), id));
    await p.goBack(); let z = await calm(p); ok('«назад» из эмблемы: то же место', z.y === y && z.k === s.k && z.t === 'birds' && !z.over && z.op === '1', [s, z]);
    await row(); await tap(p, await p.evaluate(() => { const r = document.querySelector('.ic-kl-home').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; })); z = await calm(p); ok('«К списку»: то же место', z.y === y && z.k === s.k, [s, z]);
    await tab(p, 'plants'); z = await calm(p); ok('другая вкладка', good(z, 'plants', 0), z); await p.goBack(); z = await calm(p); ok('«назад» из другой вкладки: то же место', z.y === y && z.t === 'birds' && z.k === s.k, [s, z]); await p.goForward(); z = await calm(p); ok('«вперёд»', z.t === 'plants' && z.y === 0, z);
    await row(); await tab(p, 'plants'); z = await calm(p); ok('с эмблемы на вкладку', good(z, 'plants', 0), z); await row(); await tab(p, 'fish'); z = await calm(p); ok('с эмблемы на другую вкладку', good(z, 'fish', 0), z);
    if(touch){ await swipe(p, 1); z = await calm(p); ok('после возврата листается', good(z, 'fish', 1), z); }
    await jump(p, 3); await p.evaluate(() => { document.querySelector('.ic-lang-b[data-lang="'+(localStorage.getItem('ic-lang') === 'en' ? 'fr' : 'en')+'"], #back-bar-lang [data-lang="'+(localStorage.getItem('ic-lang') === 'en' ? 'fr' : 'en')+'"]').click(); }); await W(400); z = await calm(p); ok('смена языка: та же группа', z.k === 3 && z.t === 'fish' && z.pages === 1 && !z.over, z);
    await p.evaluate(() => { location.hash = '#/'; }); await W(1200); ok('в список книг: листов и слоя нет', await p.evaluate(() => !document.querySelector('.ic-kl-pane') && !document.querySelector('.ic-kl-stack'))); await p.goBack(); z = await calm(p); ok('обратно в книгу', z.t === 'fish' && z.k === 3, z);
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  },
  // ряд только просматривается; мышь страницу не листает; шапка и бумага
  async ryad(b){
    const p = await open(b, '/birds'); let s = await jump(p, 2); const r = await at(p, '.ic-kl-gr'), y = s.y, X = () => p.evaluate(() => document.querySelector('.ic-kl-gr button').getBoundingClientRect().left), x0 = await X();
    const drag = async dx => { if(p.cdp && touch) return finger(p, way(r[0]-dx/2, r[1], dx, 0, 8), 14); if(touch) return p.evaluate(async ([x, y, dx]) => { const e = document.elementFromPoint(x, y), f = (n, X) => e.dispatchEvent(new PointerEvent(n, {bubbles:true, pointerId:5, pointerType:'touch', isPrimary:true, clientX:X, clientY:y})); f('pointerdown', x); for(let i = 1; i < 9; i++){ await new Promise(r => setTimeout(r, 14)); f('pointermove', x+dx*i/8); } f('pointerup', x+dx); }, [r[0]-dx/2, r[1], dx]); await p.mouse.move(r[0]-dx/2, r[1]); await p.mouse.down(); await p.mouse.move(r[0]+dx/2, r[1], {steps:8}); await p.mouse.up(); };
    await drag(-240); await W(1500); let x1 = await X(); z = await p.evaluate(() => [scrollY, document.querySelector('.ic-kl-gr [aria-current]').dataset.g, location.hash]); ok('ряд тянется, страница стоит', x1 < x0-60 && z[0] === y && z[1] === '2', [x0, x1, z]);
    for(let i = 0; i < 25; i++) await drag(-w*.8); await W(1500); const end = await p.evaluate(() => innerWidth-[...document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')].pop().getBoundingClientRect().right); ok('в конце ряда пустоты нет', Math.abs(end-12) < 1, end);
    const v = await seen(p), k = v[v.length-1]; await tap(p, await at(p, '.ic-kl-gr button', k)); s = await calm(p); ok('нажали на название: лист переехал', good(s, 'birds', k), [k, s]);
    s = await jump(p, 0); const lo = w < 760 ? 12 : await p.evaluate(() => Math.round(document.querySelector('.ic-kl-nav .ic-bt-tabs a').getBoundingClientRect().left)); ok('первая группа у левого края, на широком экране под первой вкладкой', Math.abs(await X()-lo) < .6, [await X(), lo]); s = await jump(p, s.n-1); ok('последняя у правого', good(s, 'birds', s.n-1), s); s = await jump(p, Math.floor(s.n/2)); ok('средняя по центру', Math.abs((await at(p, '.ic-kl-gr [aria-current]'))[0]-await p.evaluate(() => document.documentElement.clientWidth/2)) < 1);
    if(!touch){ const q = await at(p, '.ic-kl-in .ic-kl-tx span', 40).catch(() => [600, 500]); await p.mouse.move(700, 500); await p.mouse.down(); await p.mouse.move(400, 505, {steps:8}); const tr = (await st(p)).tr; await p.mouse.up(); const z = await calm(p); ok('мышь страницу не листает', tr === 'none' && z.k === s.k && z.y === s.y, z); }
    const c = await p.evaluate(() => { const h = getComputedStyle(document.documentElement), s = getComputedStyle(document.getElementById('ic-stack')); return [h.overscrollBehaviorY, h.backgroundColor, s.position, [...document.querySelectorAll('#iconologie *, .ic-kl-bay *')].filter(e => getComputedStyle(e).mixBlendMode !== 'normal').length]; }); ok('шапка закреплена, фон html цвета бумаги, без смешивания', c[0] === 'none' && ['fixed','sticky'].includes(c[2]) && !/rgb\((\d|[1-4]\d), /.test(c[1]) && c[3] === 0, c);
    ok('ошибок нет', !p.errs.length, p.errs); await p.context().close(); var z;
  },
  // «Уменьшение движения»: сразу и без анимаций
  async still(b){
    const p = await open(b, '/birds', true), an = () => p.evaluate(() => document.getAnimations().filter(a => { const t = a.effect && a.effect.target; return t && (t.closest('.ic-kl') || t.closest('.ic-kl-stack') || t.closest('.ic-kl-bay')); }).length); let m = 0;
    for(const k of [4, 1]){ await p.evaluate(k => document.querySelectorAll('.ic-kl-gin > .ic-kl-grs button')[k].click(), k); m += await an(); await W(120); const s = await st(p); ok('группа '+k+' сразу', good(s, 'birds', k), s); }
    for(const t of ['fish','','plants']){ await tab(p, t); await W(60); m += await an(); await W(200); const s = await st(p); ok('вкладка '+(t||'книга')+' сразу', good(s, t, 0), s); }
    await p.evaluate(() => document.querySelector('.ic-kl-sw [aria-pressed="false"]').click()); m += await an(); if(touch){ await swipe(p, 1); m += await an(); await W(150); const s = await st(p); ok('смахивание сразу', good(s, 'plants', 1), s); } ok('анимаций нет', !m, m); ok('ошибок нет', !p.errs.length, p.errs); await p.context().close();
  }
};
(async () => { const b = await pw[E].launch(); for(const k of RUN) await S[k](b).catch(e => ok(k+' до конца', false, e.message)); await b.close(); console.log(T+RUN+' — '+(bad ? 'НЕВЕРНО '+bad+' из '+n : 'ВСЁ ВЕРНО из '+n)); process.exit(bad ? 1 : 0); })();
