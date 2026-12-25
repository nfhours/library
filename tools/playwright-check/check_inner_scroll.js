/* Прокрутка внутри окна (?scroll=1; HANDOFF, «Прокрутка внутри окна»): по каждой книге — обложка, список, статья или глава, гравюра.
 * Окно стоит, меню уходит и возвращается, нижняя строка на месте, шторка держит страницу, переход и «назад» на то же место, колесо и клавиши.
 * WebKit. BASE=http://localhost:8986/index.html [SIZE=390x664] [BOOK=alciato] node check_inner_scroll.js */
const pw=require('playwright');const BASE=process.env.BASE||'http://localhost:8986/index.html',Q=process.env.Q===undefined?'?scroll=1&lang=en':process.env.Q;const W=ms=>new Promise(r=>setTimeout(r,ms));
const [VW,VH]=(process.env.SIZE||'390x664').split('x').map(Number);const NEW=/scroll=1/.test(Q);
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c){bad++;console.log('FAIL '+a+' '+JSON.stringify(x===undefined?'':x).slice(0,300));}};
const P={ripa1603:['','/list','/r137','/plates'],iconologie:['','/list','/p1-3','/plates'],cartari:['','/plates','/ch/saturno','/names'],alciato:['','/list','/alc15','/plates'],grosson:['','/plates','/plate/3','/about'],audran:['','/plates','/plate/3','/preface'],verrien:['','/plate/3']};
const V=p=>p.evaluate(()=>{const S=document.getElementById('ic-scroller'),st=document.getElementById('ic-stack'),q=e=>e?+e.getBoundingClientRect().top.toFixed(1):null,rb=document.querySelector('.ic-rbar');
  return {y:S?S.scrollTop:scrollY,max:S?S.scrollHeight-S.clientHeight:document.documentElement.scrollHeight-innerHeight,win:scrollY+'/'+(document.documentElement.scrollHeight-innerHeight),hid:!!st&&st.classList.contains('ic-stack-hidden'),flow:!!st&&st.classList.contains('ic-stack-flow'),bb:q(document.querySelector('.back-bar')),rb:q(rb),stB:st?+st.getBoundingClientRect().bottom.toFixed(1):0};});
// прокрутка шагами по кадрам, как после отрыва пальца
const roll=(p,d)=>p.evaluate(d=>new Promise(r=>{const S=document.getElementById('ic-scroller');window.dispatchEvent(new Event('wheel'));let k=0;requestAnimationFrame(function f(){ if(S) S.scrollTop+=d/10; else scrollBy(0,d/10); if(++k<10) requestAnimationFrame(f); else setTimeout(r,700); });}),d);
(async()=>{const br=await pw.webkit.launch();
 for(const [bk,l] of Object.entries(P)){ if(process.env.BOOK&&process.env.BOOK!==bk) continue;
  const mob=VW<900;const c=await br.newContext({viewport:{width:VW,height:VH},isMobile:mob,hasTouch:mob,deviceScaleFactor:mob?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message)) errs.push(e.message);});
  for(const s of l){ const T=bk+s+' ';await p.goto('about:blank');await p.goto(BASE+Q+'#/'+bk+s);await W(1300);await p.waitForLoadState('networkidle').catch(()=>{});await W(300);
   let v=await V(p);ok(T+'открыта вверху, меню на месте',v.y===0&&v.bb===0,v);if(NEW) ok(T+'окно не прокручивается',v.win==='0/0',v);
   const rbRest=v.rb;
   if(v.max>400&&!v.flow){ await roll(p,320);v=await V(p); if(bk!=='verrien'&&!/names$/.test(s)){ ok(T+'меню ушло',v.hid&&v.bb<0,v);ok(T+'нижняя строка у верха',v.rb===null?v.stB<=0:v.rb===0,v);
      await roll(p,-60);v=await V(p);ok(T+'меню вернулось',!v.hid&&v.bb===0&&v.rb===rbRest,v); } }
   // шторки: лупа и кнопки строки раздела
   const btns=await p.evaluate(()=>{const o=[];[...document.querySelectorAll('.ic-bt-search,.ic-rbar-row > button')].forEach((b,i)=>{ if(!b.disabled&&b.getClientRects().length&&(b.classList.contains('ic-bt-search')||/ic-rbar-sort|ic-rbar-pos/.test(b.className))){b.setAttribute('data-tst',i);o.push(i);}});return o;});
   for(const i of btns){ const a=await V(p);await p.click('[data-tst="'+i+'"]');await W(600);const o=await p.evaluate(()=>{const s=document.querySelector('.ic-rb-sheet-open .ic-rb-sheet-panel');if(!s) return null;const r=s.getBoundingClientRect(),S=document.getElementById('ic-scroller');const e=document.elementFromPoint(r.left+r.width/2,r.top+20);return {h:r.height,top:r.top,in:!!e&&s.contains(e),lock:S?getComputedStyle(S).overflowY:''};});
     if(o){ ok(T+'шторка '+i+' открыта',o.h>30&&o.in,o);if(NEW) ok(T+'страница под ней стоит',o.lock==='hidden',o);await p.keyboard.press('Escape');await W(500);const z=await V(p);ok(T+'после шторки то же место',Math.abs(z.y-a.y)<=1&&z.bb===a.bb,[a,z]);if(NEW) ok(T+'прокрутка снята с замка',await p.evaluate(()=>getComputedStyle(document.getElementById('ic-scroller')).overflowY)==='auto'); } }
   // переход по ссылке из середины страницы и «назад»
   v=await V(p);await p.evaluate(y=>{const S=document.getElementById('ic-scroller');S?S.scrollTop=y:scrollTo(0,y);},Math.min(v.max,700));await W(300);const from=await V(p),h0=await p.evaluate(()=>location.hash);
   await p.evaluate(b=>{location.hash='#/'+b+(location.hash.endsWith('/plates')?'':'/plates');},bk);await W(1100);const mid=await V(p);const h1=await p.evaluate(()=>location.hash);
   if(h1!==h0){ ok(T+'новая страница сверху',mid.y===0&&mid.bb===0,mid);await p.goBack();await W(1500);const back=await V(p);if(NEW||!/r137|p1-3|alc15|plate|^$/.test(s)) ok(T+'«назад» на то же место',Math.abs(back.y-from.y)<=2,[from.y,back.y]); /* без параметра статьи и гравюры открываются сверху */ }
   ok(T+'меню и страница видны',await p.evaluate(()=>!!document.querySelector('.back-bar img')&&!!document.querySelector('.ic-wrap')));
  }
  ok(bk+' без ошибок',!errs.length,errs);await c.close(); }
 // колесо, клавиши, клик мимо кнопок меню — настоящий ввод (не мобильный режим)
 { const c=await br.newContext({viewport:{width:VW,height:VH}});const p=await c.newPage();await p.goto(BASE+Q+'#/ripa1603/list');await W(1600);
   await p.mouse.move(VW/2,400);for(let i=0;i<5;i++){await p.mouse.wheel(0,100);await W(40);}await W(700);let v=await V(p);ok('колесо прокручивает, меню ушло',v.y===500&&v.hid,v);
   await p.mouse.wheel(0,-60);await W(700);v=await V(p);ok('колесо вверх — меню вернулось',v.y===440&&!v.hid,v);
   await p.mouse.move(VW/2,3);await p.mouse.wheel(0,200);await W(600);v=await V(p);ok('колесо над меню прокручивает страницу',v.y===640,v);
   for(const [k,f] of [['PageDown',(a,b)=>b>a+200],['Space',(a,b)=>b>a+200],['ArrowDown',(a,b)=>b>a+20],['PageUp',(a,b)=>b<a-200],['End',(a,b)=>b>a+5000],['Home',(a,b)=>b===0]]){ const a=(await V(p)).y;for(let i=0;i<(k==='ArrowDown'?4:1);i++){await p.keyboard.press(k);await W(120);}await W(800);const b=(await V(p)).y;ok('клавиша '+k,f(a,b),[a,b]); }
   if(NEW){ await p.evaluate(()=>{document.getElementById('ic-scroller').scrollTop=900;});await W(300);const h=await p.evaluate(()=>location.hash);for(const y of [33,36,79,82,133,135]){await p.mouse.click(VW-3,y);await W(60);await p.mouse.click(VW/2-20,y);await W(60);} ok('нажатие мимо кнопок меню не открывает строку под ним',h===await p.evaluate(()=>location.hash)); }
   await p.evaluate(()=>{location.hash='#/cartari/names';});await W(1500);await p.keyboard.press('PageDown');await W(900);ok('клавиши после перехода',(await V(p)).y>200,await V(p));
   await c.close(); }
 await br.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
