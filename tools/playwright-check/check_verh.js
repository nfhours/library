/* Проба ?verh=1 (HANDOFF, «Проба начала страницы»): обычное место «сверху» — scrollY 16. Щель Mac не показывает. WebKit, 390x664.
 * Каждый шаг — рядом на двух страницах: с ?verh=1 и без; снимки должны совпасть, прокрутка — отличаться ровно на 16.
 * Страницу из проверки крутит скрипт; пока читатель не коснулся экрана, сайт около секунды держит место после перехода и смены языка, поэтому сначала событие wheel.
 * BASE=http://localhost:8993/index.html [PAGE=адрес] [ONLY=flag] [OUT=папка несовпавших снимков] node check_verh.js */
const pw=require('playwright');const BASE=process.env.BASE||'http://localhost:8993/index.html';
const PAGES=process.env.PAGE?[process.env.PAGE]:['#/','#/ripa1603/list','#/ripa1603/r2','#/cartari/index','#/cartari/text'];
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+a+' '+JSON.stringify(x===undefined?'':x).slice(0,400));};const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pw.webkit.launch();
 const mk=async(q,u)=>{const p=await(await b.newContext({viewport:{width:390,height:664},isMobile:false,hasTouch:true})).newPage();p.er=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message))p.er.push(e.message);});await p.goto(BASE+'?lang=ru'+q+u);await p.mouse.move(200,400);return p;};
 const y=p=>p.evaluate(()=>Math.round(scrollY)),hid=p=>p.evaluate(()=>document.getElementById('ic-stack').classList.contains('ic-stack-hidden'));
 const whl=async(p,d,k,ms=16)=>{for(let i=0;i<k;i++){await p.mouse.wheel(0,d);await W(ms);}};
 if(process.env.ONLY==='flag'||!process.env.PAGE){const p=await mk('&verh=1','#/ripa1603/list');await W(1200);const s=()=>p.evaluate(()=>[document.querySelectorAll('#ic-verh').length,getComputedStyle(document.documentElement).scrollSnapType,Math.round(scrollY)]);let r=await s();ok('?verh=1',r[0]===1&&/^y/.test(r[1])&&r[2]===16,r);
  await p.goto('about:blank');await p.goto(BASE+'#/ripa1603/list');await W(1200);r=await s();ok('держится без параметра',r[0]===1&&r[2]===16,r);await p.goto('about:blank');await p.goto(BASE+'?verh=0#/ripa1603/list');await W(1200);r=await s();ok('?verh=0 снимает',r[0]===0&&r[1]==='none'&&r[2]===0,r);await p.goto('about:blank');await p.goto(BASE+'#/ripa1603/list');await W(1200);r=await s();ok('и дальше снято',r[0]===0&&r[2]===0,r);}
 if(process.env.ONLY!=='flag')for(const u of PAGES){const v=await mk('&verh=1',u),o=await mk('',u);const both=async f=>[await f(v),await f(o)];
  const settle=async()=>{await W(1500);await both(p=>p.waitForLoadState('networkidle',{timeout:4000}).catch(()=>{}));await W(300);};
  const same=async nm=>{let a,c,A,B;for(let i=0;i<4;i++){[a,c]=await both(y);[A,B]=await both(p=>p.screenshot());if(A.equals(B))break;await W(700);}if(process.env.OUT&&!A.equals(B)){require('fs').writeFileSync(process.env.OUT+'/a'+n+'.png',A);require('fs').writeFileSync(process.env.OUT+'/b'+n+'.png',B);}ok(u+' '+nm+': вид тот же',a===c+16&&A.equals(B),[a,c,A.equals(B)]);};
  await settle();
  // высота гравюры в статье Рипы при загрузке бывает разной (237 или 290) и без пробы, в v298 тоже: сравниваем одинаковые
  const fig=p=>p.evaluate(()=>{const f=document.querySelector('.ic-fig');return f?Math.round(f.getBoundingClientRect().height):0;});
  for(let i=0;i<8&&await fig(v)!==await fig(o);i++){await v.goto('about:blank');await v.goto(BASE+'?lang=ru&verh=1'+u);await settle();}
  await same('открытие');
  const col=await v.evaluate(()=>{const e=document.getElementById('ic-verh'),r=e.getBoundingClientRect();return [r.top,r.bottom,getComputedStyle(e).backgroundColor];});ok(u+' тёмные 16px целиком выше экрана',col[0]===-16&&col[1]===0&&col[2]==='rgb(22, 19, 15)',col);
  // верх: к самому краю и отпустить
  await whl(v,60,4);await whl(v,-90,8);const lo=await y(v);await W(700);ok(u+' у самого края: браузер возвращает к 16',await y(v)===16,[lo,await y(v)]);
  // медленно: по 2px, с паузами; место не идёт назад и не скачет
  for(const d of [2,-2]){const tr=v.evaluate(()=>new Promise(r=>{const l=[];const t=performance.now();(function f(){l.push(Math.round(scrollY*10)/10);performance.now()-t<4200?requestAnimationFrame(f):r(l);})();}));for(let k=0;k<4;k++){await whl(v,d,18,30);await W(400);}const l=await tr;let rev=0,big=0;for(let i=1;i<l.length;i++){const s=(l[i]-l[i-1])*Math.sign(d);if(s<-.5&&l[i-1]>16)rev=Math.max(rev,-s);big=Math.max(big,Math.abs(s));}ok(u+(d>0?' медленно вниз':' медленно вверх')+': назад не идёт, скачков нет',rev===0&&big<=9,{от:l[0],до:l[l.length-1],назад:rev,шаг:big});}
  await both(p=>p.evaluate(()=>scrollTo(0,0)));await W(500);
  // меню: одинаковая прокрутка — одинаковый уход и возврат
  const H=[];for(const [d,k] of [[10,4],[10,4],[10,3],[60,6],[-10,3],[-10,3],[60,5],[-90,12]]){const s=await both(async p=>{await whl(p,d,k);await W(650);return [await y(p),await hid(p)];});H.push(s);}
  ok(u+' меню уходит и возвращается так же',H.every(s=>s[0][1]===s[1][1]&&Math.abs(s[0][0]-16-s[1][0])<=30)&&(H.some(s=>s[0][1])||/index/.test(u))&&!H[7][0][1],H.map(s=>s[0].join()+'|'+s[1].join()));
  // язык сверху и посреди
  for(const at of [0,900]){await both(async p=>{await p.evaluate(a=>{dispatchEvent(new Event('wheel'));scrollTo(0,a+(document.getElementById('ic-verh')?16:0));},at);await W(300);await p.evaluate(()=>document.querySelector('#back-bar-lang [data-lang=en]').click());});await settle();await same('EN, место '+at);await both(p=>p.evaluate(()=>document.querySelector('#back-bar-lang [data-lang=ru]').click()));await settle();}
  // переход и «назад»: к началу и на место
  const to=u==='#/ripa1603/r2'?'#/ripa1603/list':'#/ripa1603/r184';
  for(const at of [0,200,640,1200]){const r=await both(async p=>{await p.evaluate(a=>{dispatchEvent(new Event('wheel'));scrollTo(0,a+(document.getElementById('ic-verh')?16:0));},at);await W(300);const a=await y(p);await p.evaluate(h=>{location.hash=h;},to);await W(1600);const m=await y(p);await p.evaluate(()=>history.back());await W(1900);return [a,m,await y(p)];});
   ok(u+' переход и назад, место '+at,r[0][1]===16&&r[1][1]===0&&r[0][0]===r[0][2]&&r[1][0]===r[1][2]&&r[0][0]===r[1][0]+16,r);if(at===0){await settle();await same('после «назад»');}}
  // шторки
  await both(p=>p.evaluate(()=>scrollTo(0,0)));await W(500);
  const S={'поиск':'.ic-bt-search',...(/list|index/.test(u)?{'порядок':'.ic-rbar-row button >> nth=-1'}:/\/ch\//.test(u)?{'содержание':'.ic-rbar-row button >> nth=0'}:{})};for(const k in S){const has=await v.locator(S[k]).first().isVisible().catch(()=>false);if(!has)continue;await both(p=>p.locator(S[k]).first().click({timeout:2000}).catch(()=>{}));await W(1000);await both(p=>p.evaluate(()=>document.activeElement&&document.activeElement.blur()));await W(200);await same('шторка «'+k+'»');const a=await y(v);await whl(v,80,4);await W(400);ok(u+' страница под шторкой «'+k+'» стоит',await y(v)===a||!await v.evaluate(()=>[...document.querySelectorAll('.ic-rb-sheet-panel')].some(e=>{const r=e.getBoundingClientRect();return r.height>20&&r.bottom>0&&getComputedStyle(e).visibility!=='hidden';})),[a,await y(v)]);
   await both(async p=>{await p.keyboard.press('Escape');await W(600);await p.goto('about:blank');await p.goto(BASE+'?lang=ru'+u);await W(1200);await p.evaluate(()=>scrollTo(0,0));});await W(500);}
  // конец страницы достижим
  await both(p=>p.evaluate(()=>{dispatchEvent(new Event('wheel'));scrollTo(0,1e7);}));await W(500);const e=await both(p=>p.evaluate(()=>[Math.round(scrollY),document.documentElement.scrollHeight-innerHeight]));ok(u+' конец',e[0][0]===e[0][1]&&e[0][1]===e[1][1]+16,e);
  ok(u+' консоль',!v.er.length&&!o.er.length,[v.er,o.er]);await v.close();await o.close();}
 await b.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
