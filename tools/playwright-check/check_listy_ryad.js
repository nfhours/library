/* Ряд групп после сдвига пальцем (listy.js).  node tools/playwright-check/check_listy_ryad.js [адрес]
   vert-from-row — нажали группу, потом прокрутили страницу касанием, начатым на ряду; no-up-touchend — Safari не прислал pointerup. held и no-up: палец на ряду, ряд стоит. */
const pw=require('playwright');
const BASE=process.argv[2]||'http://localhost:8962/',W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;
(async()=>{const J=[];for(const E of ['chromium','webkit']){const b=await pw[E].launch();
J.push(...['vert-from-row','no-up','no-up-touchend','diag-cancel','held'].map(async sc=>{
 const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript(()=>localStorage.setItem('ic-lang','ru'));
 await p.goto(BASE+'#/symbola1705/bird');await p.waitForSelector('.ic-kl-row');await W(1500);
 // события пальца на ряду: те, что Safari шлёт странице; прокрутка страницы идёт сама (natively)
 const r=await p.evaluate(async sc=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),gr=document.querySelector('.ic-kl-gr'),bt=gr.querySelector('button:nth-child(3)'),o=[];
  const P=(t,x,y,to)=>(to||bt).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:9,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));
  const T=(t,x,y,to)=>{to=to||bt;const e=new Event(t,{bubbles:true,cancelable:true}),q={identifier:9,target:to,clientX:x,clientY:y};const on=t!=='touchend'&&t!=='touchcancel';Object.defineProperty(e,'touches',{value:on?[q]:[]});Object.defineProperty(e,'targetTouches',{value:on?[q]:[]});Object.defineProperty(e,'changedTouches',{value:[q]});to.dispatchEvent(e);};
  const y=gr.getBoundingClientRect().top+25;
  if(sc==='vert-from-row'){P('pointerdown',200,y);P('pointerup',200,y);await W(1200);}
  P('pointerdown',300,y);T('touchstart',300,y);
  for(let i=1;i<=8;i++){P('pointermove',300-i*20,y);T('touchmove',300-i*20,y);await W(16);}
  if(sc==='vert-from-row'||sc==='diag-cancel'){P('pointercancel',140,y);T('touchcancel',140,y);}
  if(sc==='no-up-touchend')T('touchend',140,y);
  await W(60);const held=gr.querySelector('.ic-kl-grs').style.transform;
  for(let i=0;i<14;i++){for(let k=0;k<12;k++){scrollBy(0,32);if(sc==='vert-from-row')T('touchmove',140,y+i);await W(16);}
   const top=gr.getBoundingClientRect().bottom,g=[...document.querySelectorAll('#iconologie > .ic-kl .ic-kl-sec')].filter(e=>e.getBoundingClientRect().top<top+30).pop(),cur=gr.querySelector('.ic-kl-grs [aria-current]'),q=cur.getBoundingClientRect();
   o.push([g.querySelector('h2').textContent===cur.textContent&&q.right>0&&q.left<innerWidth, g.querySelector('h2').textContent,cur.textContent,Math.round(q.left)]);}
  return {o,held:held===gr.querySelector('.ic-kl-grs').style.transform};},sc);
 const n=r.o.filter(x=>!x[0]).length; const good=sc==='held'||sc==='no-up'?r.held:n<=2; if(!good)bad++;
 console.log(E,sc,good?'ОК':'ЗАСТРЯЛ',`не та группа ${n} из 14`,'ряд стоит:',r.held,JSON.stringify(r.o[13]));await c.close();}));}
await Promise.all(J);console.log(bad?'ПЛОХО':'ХОРОШО');process.exit(bad?1:0)})();
