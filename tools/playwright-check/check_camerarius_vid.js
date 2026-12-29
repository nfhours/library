/* Камерарий: «Списком / Плиткой» много раз подряд без прокрутки — эмблема на экране та же, при возврате к виду страница на том же месте.
   node tools/playwright-check/check_camerarius_vid.js [адрес] [chromium|webkit|оба] [ширина] [сколько смен]
   Шапка перед первой сменой бывает свёрнута, после смены она полная: первый возврат сверяется по расстоянию до ряда групп, остальные — по прокрутке до пикселя.
   Начало, середина и конец каждой части; потом прокрутка рукой — отсчёт заново. */
const pw = require('playwright'), BASE = process.argv[2] || 'http://localhost:8977/', ENG = !process.argv[3] || process.argv[3] === 'оба' ? ['chromium','webkit'] : [process.argv[3]], WS = process.argv[4] ? [+process.argv[4]] : [390, 1280], N = +process.argv[5] || 20;
let bad = 0, n = 0; const ok = (a, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', a, JSON.stringify(x).slice(0, 400)); } }, W = ms => new Promise(r => setTimeout(r, ms));
async function run(b, eng, w, part){
  const c = await b.newContext({viewport:{width:w, height:w < 700 ? 844 : 900}, hasTouch:w < 700, isMobile:w < 700}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('ic-lang', 'ru')); await p.goto(BASE+'?vid#/camerarius/'+part); await p.waitForSelector('.ic-cam-row'); await W(1500);
  // видимые эмблемы ниже ряда групп: хотя бы наполовину
  const st = () => p.evaluate(() => { const q = document.querySelector('#iconologie .ic-cam-secs'), e = document.querySelector('#iconologie .ic-cam-gr').getBoundingClientRect().bottom; return {e, v:q.classList.contains('ic-cam-grid') ? 'grid' : 'list', y:scrollY, max:document.documentElement.scrollHeight-innerHeight, at:Object.fromEntries([...q.querySelectorAll('.ic-cam-row')].map(r => [r.dataset.id, Math.round(r.getBoundingClientRect().top - e)])), ids:[...q.querySelectorAll('.ic-cam-row')].filter(r => { const x = r.getBoundingClientRect(); return (x.top+x.bottom)/2 > e && (x.top+x.bottom)/2 < innerHeight; }).map(r => r.dataset.id)}; });
  const flip = async () => { const v = (await st()).v === 'grid' ? 'list' : 'grid'; await p.evaluate(v => document.querySelector('#iconologie .ic-cam-sw [data-v="'+v+'"]').click(), v); await p.waitForFunction(v => { const s = document.querySelectorAll('.ic-cam-secs'); return s.length === 1 && s[0].classList.contains('ic-cam-'+v); }, v, {timeout:9000}); await W(330); return st(); };
  const scroll = async y => { await p.evaluate(y => { dispatchEvent(new Event('wheel')); scrollTo(0, y); }, y); await W(700); };
  for(const [name, k] of [['начало', 0], ['чуть ниже начала', 90], ['середина', .5], ['конец', 1]]){
    const T = eng+' '+w+' '+part+' '+name+': '; await scroll(k > 1 ? k : Math.round((await st()).max*k)); let a = await st(), i0 = 0, b0 = null, all = a.ids; const Y = [];
    for(let i = 0; i < N; i++){ const s = await flip(); Y.push(s.y); if(!i){ b0 = s; ok(T+'первая смена: одна из эмблем осталась на своём месте (скрытая наполовину встаёт под ряд групп целиком)', s.y < 2 || s.y > s.max-2 || a.ids.some(x => Math.abs(s.at[x]-Math.max(12, a.at[x])) <= 2), [a.ids.map(x => [x, a.at[x], s.at[x]])]); } const r = i % 2 ? a : b0, dy = i % 2 && !i0 ? Math.max(-a.y, a.e-s.e) : 0; if(i % 2 && !i0){ i0 = 1; ok(T+'первый возврат: на том же месте от ряда групп', Math.abs(s.y-a.y-dy) <= 1, [a, s]); a = s; continue; } all = all.filter(x => s.ids.includes(x)); if(s.v !== r.v || Math.abs(s.y-r.y) > 1 || s.ids.join() !== r.ids.join()){ ok(T+'смена '+(i+1)+' на том же месте', false, [r, s]); break; } }
    ok(T+'на том же месте '+Y.length+' раз', Y.length === N, Y); ok(T+'есть эмблема, видная всё время', all.length > 0, [a.ids, b0.ids]);
  }
  await scroll(3000); await flip(); await flip(); await scroll(5200); const a = await st(), s = await flip(), z = await flip(); ok(eng+' '+w+' '+part+': после прокрутки отсчёт заново', s.ids.some(x => a.ids.includes(x)) && Math.abs(z.y-a.y-(a.e-z.e)) <= 1, [a, s, z]);
  ok(eng+' '+w+' '+part+': ошибок нет', !errs.length, errs); await c.close();
}
(async () => { await Promise.all(ENG.map(async e => { const b = await pw[e].launch(); for(const w of WS) await Promise.all(['plants','animals','birds','fish'].map(x => run(b, e, w, x).catch(m => ok(e+w+x+' прервано', false, String(m))))); await b.close(); }));
  console.log(bad ? 'НЕВЕРНО '+bad+' из '+n : 'ВСЁ ВЕРНО из '+n); process.exit(bad ? 1 : 0); })();
