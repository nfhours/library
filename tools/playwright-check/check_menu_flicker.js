/* Мелькания меню (WebKit, 390 и 1180): при переходах главная ↔ книга и «Мотивы» ↔ статья строка LIBRARY не вынимается из документа и есть в каждом
 * кадре (пробник на requestAnimationFrame); над выезжающим меню — полоса цвета меню. BASE=… [FRAMES=папка — снимки кадров] node check_menu_flicker.js */
const { webkit } = require('playwright'); const fs=require('fs'), path=require('path');
const BASE=process.env.BASE||'http://localhost:8985/index.html', FRAMES=process.env.FRAMES||''; const W=ms=>new Promise(r=>setTimeout(r,ms));
if(FRAMES) fs.mkdirSync(FRAMES,{recursive:true});
const probe=()=>{ window.__f={frames:0,bad:[],out:0};
  new MutationObserver(ms=>ms.forEach(m=>m.removedNodes.forEach(n=>{ if(n.nodeType===1&&(n.matches('.back-bar')||n.querySelector('.back-bar'))) window.__f.out++; }))).observe(document.body,{childList:true,subtree:true});
  (function tick(){ const bb=document.querySelector('.back-bar'), f=window.__f; if(f.stop) return; f.frames++;
    if(scrollY<1){ const r=bb&&bb.getBoundingClientRect(), img=bb&&bb.querySelector('img'), lang=bb&&bb.querySelector('#back-bar-lang button');
      if(!(bb&&bb.isConnected&&Math.abs(r.top)<0.5&&r.height>30&&img&&img.complete&&img.naturalWidth&&lang)) f.bad.push([location.hash,r&&r.top,r&&r.height,!!(img&&img.complete)]); }
    requestAnimationFrame(tick); })(); };
(async()=>{ const br=await webkit.launch(); let n=0,bad=0; const ok=(a,c,x)=>{ n++; if(!c){ bad++; console.log('FAIL '+a+' '+JSON.stringify(x).slice(0,300)); } };
 for(const [w,h] of [[390,844],[1180,820]]){ const c=await br.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900}); await c.addInitScript(()=>localStorage.setItem('ic-lang','ru')); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>{ if(!/insecure/.test(e.message)) errs.push(e.message); });
  const load=async x=>{ await p.goto('about:blank'); await p.goto(BASE+x); await p.waitForLoadState('networkidle').catch(()=>{}); await W(1500); };
  const click=async s=>{ await p.evaluate(s=>document.querySelector(s).click(),s); await W(1500); };
  const run=async(name,start,steps)=>{ await load(start); await p.evaluate(probe);
    for(const [what,sel,hash] of steps){ await p.evaluate(()=>{ window.__f.out=0; window.__f.bad=[]; }); if(sel[0]==='#') await p.evaluate(h=>{ location.hash=h; },sel), await W(1500); else if(sel==='back') await p.evaluate(()=>history.back()), await W(1500); else await click(sel);
      const f=await p.evaluate(()=>window.__f), h=await p.evaluate(()=>location.hash), tag=name+': '+what+' @'+w;
      ok(tag+' — адрес',hash.test(h),h); ok(tag+' — строка есть в каждом кадре',!f.bad.length,f.bad.slice(0,3)); ok(tag+' — .back-bar не вынимался из документа',f.out===0,f.out); } };
  await run('главная — Картари','#/',[['в книгу','.ic-lib-row[data-slug="cartari"]',/cartari/],['назад на главную','.ic-bt-back',/^#?\/?$/],['снова в книгу','.ic-lib-row[data-slug="cartari"]',/cartari/],['по вордмарку','.back-bar a.brand',/^#?\/?$/]]);
  for(const s of ['iconologie','ripa1603','audran']) await run('главная — '+s,'#/',[['в книгу','.ic-lib-row[data-slug="'+s+'"]',new RegExp(s)],['назад','.ic-bt-back',/^#?\/?$/]]);
  for(const s of ['grosson','alciato','verrien']) await run('главная — '+s+' (в работе)','#/',[['в книгу','#/'+s,new RegExp(s)],['назад','back',/^#?\/?$/]]);
  await run('«Мотивы» — статья','#/motifs/all/wreath',[['в статью','.ic-gal-item[data-slug="ripa1603"]',/ripa1603\/r\d+/],['назад в мотив','.ic-bt-back',/motifs\/all\/wreath/],['в статью 1677','.ic-gal-item[data-slug="iconologie"]',/iconologie\/p/],['назад','back',/motifs\/all\/wreath/]]);
  await run('список — статья','#/ripa1603/list',[['в статью','.ic-row-item',/ripa1603\/r\d+/],['назад','.ic-bt-back',/ripa1603\/list/]]);
  // выезд меню при быстрой прокрутке вверх
  await load('#/ripa1603/list'); const st=await p.evaluate(()=>{ const c=getComputedStyle(document.getElementById('ic-stack'),'::before'); return [c.content,c.backgroundColor,c.height,c.bottom]; });
  ok('полоса над стеком цвета меню @'+w,st[0]==='""'&&st[1]==='rgb(22, 19, 15)'&&parseFloat(st[2])>=100,st);
  await p.evaluate(async()=>{ window.dispatchEvent(new Event('touchstart')); for(let y=100;y<=1600;y+=100){ scrollTo(0,y); await new Promise(r=>setTimeout(r,30)); } }); await W(900);
  ok('меню спрятано @'+w,await p.evaluate(()=>document.getElementById('ic-stack').classList.contains('ic-stack-hidden')));
  const fr=await p.evaluate(()=>new Promise(res=>{ const o=[]; let y=scrollY, k=0; (function t(){ y-=60; scrollTo(0,y); const s=document.getElementById('ic-stack'), r=s.getBoundingClientRect(), top=r.top, b=parseFloat(getComputedStyle(s,'::before').height);
      o.push([Math.round(top), Math.round(top-b)]); if(++k<20) requestAnimationFrame(t); else res(o); })(); }));
  ok('в каждом кадре выезда над меню нет бумаги @'+w,fr.every(x=>x[1]<=0),fr);
  if(FRAMES){ await p.evaluate(async()=>{ for(let y=scrollY;y<=2400;y+=100){ scrollTo(0,y); await new Promise(r=>setTimeout(r,30)); } }); await W(900);
    await p.evaluate(()=>{ let y=scrollY, k=0; (function t(){ y-=25; scrollTo(0,y); if(++k<30) requestAnimationFrame(t); })(); });
    for(let i=0;i<10;i++){ await p.screenshot({path:path.join(FRAMES,w+'-scrollup-'+i+'.png'),clip:{x:0,y:0,width:w,height:220}}); await W(20); }
    await load('#/cartari'); await p.screenshot({path:path.join(FRAMES,w+'-home-0.png'),clip:{x:0,y:0,width:w,height:220}});
    await p.evaluate(()=>document.querySelector('.ic-bt-back').click()); for(let i=1;i<7;i++){ await p.screenshot({path:path.join(FRAMES,w+'-home-'+i+'.png'),clip:{x:0,y:0,width:w,height:220}}); } }
  ok('нет ошибок страницы @'+w,!errs.length,errs.slice(0,3)); await c.close(); }
 await br.close(); console.log('passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
