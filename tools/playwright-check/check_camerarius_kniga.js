/* Камерарий: вид страницы «Книга», неподвижная бумага, слои ряда групп, ряд под первой вкладкой (HANDOFF, v316).
   node tools/playwright-check/check_camerarius_kniga.js [адрес] [chromium|webkit] [ширины через запятую] [языки через запятую] [папка для снимков]
   Одного движка за раз хватает на минуту; движки можно запускать рядом. */
const pw = require('playwright'), A = process.argv, BASE = A[2] || 'http://localhost:8977/', E = A[3] || 'webkit', WS = (A[4] || '360,390,430,768,1280').split(',').map(Number), LS = (A[5] || 'ru,en,fr').split(','), DIR = A[6], W = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, n = 0; const ok = (a, v, x) => { n++; if(!v){ bad++; console.log('НЕТ', E, a, x === undefined ? '' : JSON.stringify(x).slice(0, 900)); } };
async function one(b, w, lg){
  const T = w+' '+lg+' ', touch = w < 700, c = await b.newContext({viewport:{width:w, height:touch ? 844 : 900}, hasTouch:touch, isMobile:touch, deviceScaleFactor:DIR ? 2 : 1}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await c.addInitScript(l => localStorage.setItem('ic-lang', l), lg); await p.goto(BASE+'?kn'+Math.random()+'#/camerarius'); await p.waitForSelector('.ic-kl-sec'); await p.evaluate(() => document.fonts.ready); await W(900);
  const X = () => p.evaluate(() => { const g = document.querySelector('.ic-kl-gr button').getBoundingClientRect(), t = document.querySelector('.ic-kl-nav .ic-bt-tabs a').getBoundingClientRect(); return [g.left, t.left]; });
  let x = await X(); ok(T+'ряд в начале на своём месте', Math.abs(x[0]-(w < 760 ? 12 : x[1])) < .6, x);
  const v = await p.evaluate(() => {
    const q = s => [...document.querySelectorAll('#iconologie > .ic-kl '+s)], R = e => e.getBoundingClientRect(), G = getComputedStyle, tx = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
    const base = e => { const i = document.createElement('span'); i.style.cssText = 'display:inline-block;width:0;height:0'; e.prepend(i); const y = i.getBoundingClientRect().bottom; i.remove(); return y; };
    const gr = document.querySelector('.ic-kl-gr'), D = q('.ic-cam-facts')[0], rows = [...D.children].map(d => { const t = d.querySelector('dt'), v = d.querySelector('dd'); return {one:tx(t).length === 1, base:Math.abs(base(t)-base(v)), left:R(v).left, gap:R(v).left-tx(t)[0].right, line:G(d).borderBottom, full:Math.abs(R(d).width-R(D).width), fit:tx(v).every(r => r.right <= R(D).right+.5), a:v.hasAttribute('data-anchor')}; });
    return {frame:q('')[0] , fr:document.querySelector('#iconologie > .ic-kl').dataset.frame, dl:D.tagName, rows,
      heads:q('.ic-kl-sec > legend h2').map(h => { const f = R(h.closest('fieldset')), r = R(h), s = tx(h); return {n:h.textContent, side:Math.min(r.left-f.left, f.right-r.right), in:s.every(z => z.left >= r.left && z.right <= r.right), lines:s.length, bg:G(h).backgroundColor, br:G(h).borderTopColor, rad:G(h).borderTopLeftRadius}; }),
      h3:q('h3').map(h => { const s = tx(h)[0], f = R(h.parentNode); return [Math.abs((s.left+s.right)/2-(f.left+f.right)/2), G(h).fontSize]; }), ind:q('h3 + p').map(e => [G(e).textAlign, parseFloat(G(e).textIndent)]),
      over:document.documentElement.scrollWidth-document.documentElement.clientWidth, out:q('*').filter(e => R(e).width && (R(e).right > innerWidth+.5 || R(e).left < -.5)).length,
      lay:[G(gr).willChange, ...[...gr.querySelectorAll('*')].filter(e => !/^(auto|clip-path)$/.test(G(e).willChange) || /3d/.test(e.style.transform)).map(e => e.className)],
      by:document.documentElement.style.getPropertyValue('--kl-by'), html:[G(document.documentElement).backgroundColor, G(document.documentElement).backgroundImage]};
  });
  ok(T+'рамка «Книги» 5', v.fr === '5', v.fr);
  ok(T+'названия целы: внутри рамки, в одну строку, без заплаты', v.heads.length === 4 && v.heads.every(h => h.side > 22 && h.in && h.lines === 1 && /rgba\(0, 0, 0, 0\)/.test(h.bg) && h.br === 'rgb(143, 130, 104)' && h.rad === '4px'), v.heads);
  ok(T+'таблица ровная', v.dl === 'DL' && v.rows.length === 6 && v.rows.every((r, i) => (i === 5 ? !r.one : r.one) && r.base < .75 && Math.abs(r.left-v.rows[0].left) < .1 && r.gap >= 13.5 && (i === 5 ? /^0px/ : /^1px solid rgb\(185, 175, 154\)/).test(r.line) && r.full < .1 && r.fit && r.a) && Math.min(...v.rows.map(r => r.gap)) < 15, v.rows);
  ok(T+'подзаголовки по центру, 21 px, текст с красной строкой', v.h3.length === 2 && v.h3.every(h => h[0] < 1 && h[1] === '21px') && v.ind.every(i => /^(left|start)$/.test(i[0]) && i[1] > 25), [v.h3, v.ind]);
  ok(T+'ничего не вылезает', v.over <= 0 && !v.out, [v.over, v.out]);
  ok(T+'слой только у ряда', v.lay.length === 1 && v.lay[0] === 'transform', v.lay);
  ok(T+'сдвига бумаги нет, html ровного цвета', !v.by && v.html[0] === 'rgb(221, 216, 206)' && v.html[1] === 'none', [v.by, v.html]);
  if(DIR) for(let k = 0; k < 5; k++){ await p.evaluate(k => document.querySelectorAll('.ic-kl-gr button')[k].click(), k); await W(1000); await p.screenshot({path:DIR+'/'+[E, w, lg, k].join('-')+'.png'}); }
  if(lg === 'ru'){
    // бумага: без содержимого и шапки точки те же при любой прокрутке, в части, в эмблеме и после возврата
    await p.addStyleTag({content:'#iconologie > *,.ic-kl-bay,.ic-kl-menu,.ic-kl-cov,.ic-kl-fly,#back-bar{visibility:hidden!important}#iconologie > * *{visibility:hidden!important}#iconologie{background-image:none!important}#ic-podl{display:none!important}'}); await W(700);
    const S = async (h, y) => { if(h !== null) await p.evaluate(h => { location.hash = h; }, h); await W(h === null ? 0 : 1100); if(y != null) await p.evaluate(y => window.scrollTo(0, y), y); await W(250); return [await p.screenshot(), await p.evaluate(() => scrollY)]; };
    const L = [await S(null, 0), await S(null, 700), await S('#/camerarius/birds', 0), await S(null, 2345), await S('#/camerarius/3-014', 0), await S(null, 400)]; await p.goBack(); L.push(await S(null)); await W(900); L.push(await S(null));
    ok(T+'прокрутка в проверке бумаги была', L[1][1] === 700 && L[3][1] === 2345, L.map(q => q[1])); ok(T+'бумага стоит', L.every(q => q[0].equals(L[0][0])), L.map(q => q[0].equals(L[0][0])));
    ok(T+'рамка частей прежняя, 1', await p.evaluate(() => document.querySelector('#iconologie > .ic-kl').dataset.frame === '1'));
    if(w >= 760){   // ряд тянут мышью: левый край тот же, полоса во всю ширину
      await p.goto(BASE+'?kn'+Math.random()+'#/camerarius/birds'); await p.waitForSelector('.ic-kl-row'); await W(900); const g = await p.evaluate(() => { const r = document.querySelector('.ic-kl-gr').getBoundingClientRect(); return [r.left, r.width, r.top+25]; }); ok(T+'полоса во всю ширину', g[0] === 0 && Math.abs(g[1]-w) < 1, g);
      const drag = async dx => { await p.mouse.move(w/2, g[2]); await p.mouse.down(); for(let i = 1; i < 9; i++) await p.mouse.move(w/2+dx*i/8, g[2]); await W(120); await p.mouse.up(); await W(900); };
      await drag(-300); const a = await X(); await drag(w*.45); await drag(w*.45); x = await X(); ok(T+'тянут мышью: возвращается под первую вкладку', a[0] < a[1]-100 && Math.abs(x[0]-x[1]) < .6, [a, x]);
    }
  }
  ok(T+'без ошибок', !errs.length, errs); await c.close();
}
(async () => { const b = await pw[E].launch(); await Promise.all([0, 1, 2].map(async i => { const L = [].concat(...WS.map(w => LS.map(l => [w, l]))); for(let j = i; j < L.length; j += 3) await one(b, ...L[j]).catch(e => ok(L[j].join(' '), false, e.message)); })); await b.close(); console.log(E, 'проверок', n, 'ошибок', bad); process.exit(bad ? 1 : 0); })();
