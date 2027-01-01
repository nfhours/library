// Длинные названия Веррьена: в списке, плитке и статье ничего не срезано, не вылезает вбок и не наезжает на соседей.
//   node tools/playwright-check/check_verrien_nazvaniya.js [webkit|chromium] [ru,en,fr]   BASE=http://localhost:8977/
const pw = require('playwright'), fs = require('fs');
const [,, eng='webkit', langs='ru,en,fr'] = process.argv, BASE = process.env.BASE || 'http://localhost:8977/';
const items = JSON.parse(fs.readFileSync(process.env.HOME+'/Projects/verrien/entries.json')).items;
const P = JSON.parse(fs.readFileSync(process.env.HOME+'/Projects/knigi-novye/verrien/komplekt/popravki/popravki.json'));
const W = [[320,568],[375,667],[390,844],[430,932],[768,1024],[844,390]];
let n = 0, bad = [];
(async () => {
  const b = await pw[eng].launch();
  await Promise.all(langs.split(',').map(async lang => {
    const p = await (await b.newContext({viewport:{width:390, height:844}, hasTouch:true})).newPage();
    await p.goto(BASE+'?lang='+lang+'#/verrien/e'); await p.waitForSelector('.ic-kl-row'); await p.waitForTimeout(1200);
    for(const [w, h] of W){
      await p.setViewportSize({width:w, height:h}); await p.waitForTimeout(300);
      for(const v of ['list','grid']) for(const t of ['e','e1','e2','e3','e4','e5','e6']){
        await p.evaluate(t => { if(location.hash !== '#/verrien/'+t) location.hash = '#/verrien/'+t; }, t);
        await p.waitForFunction(t => { const r = document.querySelectorAll('#iconologie > .ic-kl'); return r.length === 1 && location.hash === '#/verrien/'+t && !document.querySelector('.ic-kl-bay .ic-kl-cov') && r[0].querySelector('.ic-kl-row'); }, t); await p.waitForTimeout(650);
        await p.evaluate(v => { const x = document.querySelector('#iconologie .ic-kl-sw [data-v="'+v+'"]'); if(x.getAttribute('aria-pressed') !== 'true') x.click(); }, v); await p.waitForTimeout(450);
        const r = await p.evaluate(() => { const rows = [...document.querySelectorAll('#iconologie > .ic-kl .ic-kl-row')], out = [], R = e => e.getBoundingClientRect();
          rows.forEach(a => { const T = a.querySelector('.ic-kl-tx'), A = R(a), id = a.dataset.id; let last = -1e9;
            [...T.children].forEach(e => { const g = document.createRange(); g.selectNodeContents(e); const q = R(g), c = getComputedStyle(e); if(!q.width) return;   // в плитке пояснение скрыто
              if(q.left < -.5 || q.right > innerWidth+.5 || q.left < A.left-1.5 || q.right > A.right+1.5) out.push(id+' вылезает вбок');
              if(e.scrollWidth > e.clientWidth+1 && c.overflow !== 'visible' || c.webkitLineClamp !== 'none' && c.webkitLineClamp || c.textOverflow === 'ellipsis') out.push(id+' срезано');
              if(q.top < last-4) out.push(id+' строки налезают'); last = q.bottom; if(q.bottom > A.bottom+3) out.push(id+' ниже своей строки'); });
            const pic = R(a.querySelector('.ic-kl-pic')), tx = R(T); if(tx.left < pic.right-1 && tx.top < pic.bottom-1 && tx.right > pic.left+1 && tx.bottom > pic.top+1) out.push(id+' текст на картинке'); });
          return {n:rows.length, out, wide:document.documentElement.scrollWidth - innerWidth}; });
        n += r.n; r.out.forEach(x => bad.push([w+'x'+h, lang, v, t, x].join(' '))); if(r.wide > 0) bad.push([w, lang, v, t, 'страница шире экрана', r.wide].join(' '));
      }
      // статьи: самые длинные названия (при 320 — все исправленные)
      const ids = Object.keys(P.fr).map(i => items.find(x => x.id === i)).sort((x, y) => y[lang].length - x[lang].length).slice(0, w === 320 ? 240 : 40).map(x => x.id);
      for(const id of ids){
        const r = await p.evaluate(async id => { location.hash = '#/verrien/'+id;
          for(let i = 0; i < 300; i++){ const m = document.querySelector('#iconologie > .ic-kl-art'), im = m && m.querySelector('.ic-cam-hero'); if(im && im.src.includes('/'+id+'.webp')){ const R = e => e.getBoundingClientRect(), h = m.querySelector('h1'), g = document.createRange(); g.selectNodeContents(h); const q = R(g), d = m.querySelector('.ic-cam-motto');
            return {t:h.textContent, side:q.left < 0 || q.right > innerWidth || h.scrollWidth > h.clientWidth+1, over:d && q.bottom > R(d).top+3, pic:R(m.querySelector('.ic-cam-hw')).bottom > q.top+3}; } await new Promise(f => setTimeout(f, 15)); } return null; }, id);
        n++; if(!r || r.side || r.over || r.pic || r.t.replace(/\u00a0/g, ' ').replace(/\u00ad/g, '') !== items.find(x => x.id === id)[lang]) bad.push([w, lang, 'статья', id, JSON.stringify(r)].join(' '));
      }
    }
  }));
  await b.close(); console.log(eng+': проверок '+n+', не прошло '+bad.length); bad.slice(0,30).forEach(x => console.log('  '+x)); process.exit(bad.length ? 1 : 0);
})();
