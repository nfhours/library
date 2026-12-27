/* Уход и возврат меню (HANDOFF, «Уход меню»). WebKit.
 * BASE=http://localhost:8986/index.html [SIZE=390x664] [OUT=папка для кадров] node check_menu_fade.js
 * Панелей Safari здесь нет — вид на iPhone этим не проверяется. */
const pw=require('playwright');const BASE=process.env.BASE||'http://localhost:8986/index.html',OUT=process.env.OUT;const W=ms=>new Promise(r=>setTimeout(r,ms));
const [VW,VH]=(process.env.SIZE||'390x664').split('x').map(Number);const BOOKS=(process.env.BOOKS||'ripa1603,iconologie,cartari,alciato,grosson,audran,verrien').split(',');
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c){bad++;console.log('FAIL '+a+' '+JSON.stringify(x===undefined?'':x).slice(0,400));}};
const V=p=>p.evaluate(()=>{const st=document.getElementById('ic-stack'),q=e=>e?+e.getBoundingClientRect().top.toFixed(2):null;return {y:scrollY,hid:st.classList.contains('ic-stack-hidden'),bb:q(document.querySelector('.back-bar')),rb:q(document.querySelector('.ic-rbar')),bot:+st.getBoundingClientRect().bottom.toFixed(2),mv:!!document.querySelector('.ic-mv')};});
const roll=(p,d,w=900)=>p.evaluate(([d,w])=>new Promise(r=>{window.dispatchEvent(new Event('wheel'));let k=0;requestAnimationFrame(function f(){scrollBy(0,d/10);if(++k<10)requestAnimationFrame(f);else setTimeout(r,w);});}),[d,w]);
// остановить ход на заданном мгновении: видно каждую точку пути, без разнобоя кадров
const freeze=(p,t)=>p.evaluate(t=>{const st=document.getElementById('ic-stack');const l=document.getAnimations().filter(a=>a.effect&&(a.effect.target===st||(a.effect.target.closest&&a.effect.target.closest('.ic-mv'))));l.forEach(a=>{a.pause();a.currentTime=t;});
  const b=document.querySelector('.ic-mv');return {n:l.length,path:-st.getBoundingClientRect().top,f:b?[...b.children].map(e=>+(+getComputedStyle(e).opacity).toFixed(3)):null,shTop:b?b.children[2].getBoundingClientRect().top:null,box:b?b.getBoundingClientRect().bottom:null};},t);
(async()=>{const br=await pw.webkit.launch();const mob=VW<900;
 const ctx=o=>br.newContext({viewport:{width:VW,height:VH},isMobile:mob,hasTouch:mob,deviceScaleFactor:mob?2:1,...o});
 const c=await ctx();
 for(const bk of BOOKS){ const p=await c.newPage();const errs=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message))errs.push(e.message);});
  const s=bk==='alciato'?'/list':bk==='grosson'||bk==='audran'?'/plates':bk==='cartari'?'/ch/saturno':'/list';
  await p.goto(BASE+'?lang=en#/'+bk+s);await W(2200);const T=bk+s+' ';if(bk==='verrien'){ok('verrien открыта, без ошибок',await p.evaluate(()=>!!document.querySelector('.back-bar img')&&!!document.querySelector('.ic-wrap')&&!document.querySelector('.ic-mv'))&&!errs.length,errs);await p.close();continue;}let v=await V(p);const r0=v;ok(T+'меню на месте',v.bb===0&&!v.mv,v);
  await roll(p,400);v=await V(p);ok(T+'ушло, следов нет',v.hid&&v.bb<0&&!v.mv&&(v.rb===null?v.bot>40&&v.bot<60:Math.abs(v.rb)<.5),v);
  await roll(p,-80);v=await V(p);ok(T+'вернулось',!v.hid&&v.bb===0&&v.rb===r0.rb&&!v.mv,v);
  const b=await p.$('.ic-bt-search');if(b){await roll(p,300);await p.evaluate(()=>document.querySelector('.ic-bt-search').click());await W(900);v=await V(p);ok(T+'шторка открыта, меню показано',await p.evaluate(()=>{const e=document.querySelector('.ic-rb-sheet-open .ic-rb-sheet-panel');return (!!e&&e.getBoundingClientRect().height>30)||/search/.test(location.hash);})&&v.bb===0&&!v.mv,v);await p.keyboard.press('Escape');await W(600);}
  const y0=(await V(p)).y,h0=await p.evaluate(()=>location.hash);await p.evaluate(b=>{location.hash='#/'+b;},bk);await W(1300);v=await V(p);ok(T+'переход',v.y===0&&v.bb===0&&!v.mv,v);
  await p.goBack();await W(1600);v=await V(p);ok(T+'«назад»',(await p.evaluate(()=>location.hash))===h0&&(/saturno/.test(s)||Math.abs(v.y-y0)<=2),[y0,v]);
  ok(T+'без ошибок',!errs.length,errs);await p.close(); }
 // ход по точкам: список и обложка
 for(const [nm,h] of [['spisok','#/ripa1603/list'],['oblozhka','#/ripa1603']]){ const p=await c.newPage();await p.goto(BASE+'?lang=en'+h);await W(2200);
  if(await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight)<300){console.log(nm+': страница короче хода, меню не уходит (как v287)');await p.close();continue;}
  for(const [dir,d] of [['uhod',400],['vozvrat',-60]]){ // тянуть до начала хода и сразу заморозить
   await p.evaluate(d=>new Promise(r=>{window.dispatchEvent(new Event('wheel'));let g=0;(function f(){scrollBy(0,d/10);if(document.querySelector('.ic-mv')||++g>60)return r();requestAnimationFrame(f);})();}),d);
   for(let t=0;t<=340;t+=20){ const tt=dir==='uhod'?t:340-t,x=t/340,q=tt/340,s=q*q*(3-2*q);const f=await freeze(p,tt===0?.01:tt===340?339.99:tt);
    if(!f.f){ok(nm+' '+dir+' ход идёт',false,f);break;}
    if(t===0){p.H=null;} const H=await p.evaluate(()=>{const e=document.getElementById('ic-stack');return parseFloat(e.style.getPropertyValue('--ic-stack-hide'));});
    const P=s*92,l=a=>Math.max(0,Math.min(1,a));
    ok(nm+' '+dir+' '+tt+' путь',Math.abs(f.path-s*H)<.6,[f,s*H]);ok(nm+' '+dir+' '+tt+' плёнки от пути',Math.abs(f.f[0]-l(P/24))<.02&&Math.abs(f.f[1]-l((P-20)/38))<.02&&Math.abs(f.f[2]-l(Math.min(P,92-P)/8))<.03,[f,P]);
    ok(nm+' '+dir+' '+tt+' тень у края окна и не ниже меню',Math.abs(f.shTop)<.6&&f.box<=H-f.path+.6+(nm==='spisok'?2:0),f);
    if(OUT)await p.screenshot({path:OUT+'/'+nm+'_'+dir+'_'+String(t).padStart(3,'0')+'.png',clip:{x:0,y:0,width:VW,height:Math.min(VH,200)}}); }
   await p.evaluate(()=>document.getAnimations().forEach(a=>{if(a.playState==='paused')a.play();}));await W(900); 
   const v=await V(p);ok(nm+' '+dir+' закончен',!v.mv&&(dir==='uhod'?v.bb<0:v.bb===0),v); }
  await p.close(); }
 // разворот на полпути (открытие шторки посреди ухода)
 { const p=await c.newPage();await p.goto(BASE+'?lang=en#/ripa1603/list');await W(2000);
  const r=await p.evaluate(()=>new Promise(res=>{window.dispatchEvent(new Event('wheel'));const st=document.getElementById('ic-stack');const a=[];let done=0,g=0;(function f(){if(!document.querySelector('.ic-mv')&&!done&&g++<60)scrollBy(0,40);const y=-st.getBoundingClientRect().top;a.push(+y.toFixed(1));if(!done&&y>30&&y<80){done=a.length;document.querySelector('.ic-rbar-row > button:not([disabled])').click();a.push(+(-st.getBoundingClientRect().top).toFixed(1));}if(a.length<90)requestAnimationFrame(f);else res({a,done});})();}));
  const i=r.done;ok('разворот без скачка',i>0&&Math.abs(r.a[i-1]-r.a[i])<9&&r.a[r.a.length-1]===0&&r.a.slice(i+1).every((y,k,z)=>!k||y<=z[k-1]+.2),r);await p.close(); }
 // «Найти…» на одной линии с соседями
 for(const lang of ['ru','en','fr']){ const p=await c.newPage();await p.goto(BASE+'?lang='+lang+'#/ripa1603/list');await W(1800);
  const g=await p.evaluate(()=>{const cell=document.querySelector('.ic-rbar-findcell'),cs=getComputedStyle(cell,'::before'),b=cell.parentNode.querySelector(':scope > button'),r=cell.getBoundingClientRect(),q=b.getBoundingClientRect();return {ph:cs.content,fs:cs.fontSize,bfs:getComputedStyle(b).fontSize,lh:cs.lineHeight,blh:getComputedStyle(b).lineHeight,c:r.top+r.height/2,bc:q.top+q.height/2};});
  ok('FIND '+lang,g.ph.length>5&&g.fs===g.bfs&&g.c===g.bc,g);if(OUT)await p.screenshot({path:OUT+'/find_'+lang+'.png',clip:{x:0,y:0,width:VW,height:160}});await p.close(); }
 // «Уменьшение движения»; снятие; без параметра
 { const c2=await ctx({reducedMotion:'reduce'});const p=await c2.newPage();await p.goto(BASE+'?lang=en#/ripa1603/list');await W(2000);
  const r=await p.evaluate(()=>new Promise(res=>{window.dispatchEvent(new Event('wheel'));const st=document.getElementById('ic-stack');const s=new Set();let g=0;(function f(){if(g<12)scrollBy(0,40);s.add(st.getBoundingClientRect().top);if(++g<60)requestAnimationFrame(f);else res([...s]);})();}));ok('уменьшение движения: сразу',r.length===2,r);
  await p.goto('about:blank');await p.goto(BASE+'#/ripa1603');await W(500);ok('держится во вкладке',await p.evaluate(()=>document.documentElement.hasAttribute('data-menu')));
  await p.goto('about:blank');await p.goto(BASE+'?menu=0#/ripa1603');await W(500);ok('старая ссылка ?menu=0: новое меню',await p.evaluate(()=>document.documentElement.hasAttribute('data-menu')));
  await p.goto('about:blank');await p.goto(BASE+'#/ripa1603/list');await W(1500);await roll(p,400);ok('без параметра — новое меню с первого кадра',/<html[^>]* data-menu/.test(await (await p.request.get(BASE)).text())&&await p.evaluate(()=>document.documentElement.hasAttribute('data-menu')&&!!document.querySelector('[data-ph]')&&!document.documentElement.classList.contains('ic-flow-bg')));await c2.close(); }
 await br.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
