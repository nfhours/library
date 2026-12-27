/* Рипа 1603: высота гравюры в статье всегда одна и не скачет (HANDOFF, «Рипа 1603: список, «Мотивы», гравюры»). WebKit.
 * 5 статей по 10 загрузок: 5 в новом окне без кэша, 5 перезагрузками с кэшем; app.css каждый раз приходит с разной задержкой. Верная высота — по правилу app.css от
 * настоящей высоты меню и ширины. Высота пишется в конце каждого кадра, перед самой отрисовкой (свой ResizeObserver после ResizeObserver сайта), с момента, когда применились стили. REF=1 — та же мерка у Рипы 1677 (только показать, без задержки).
 * BASE=http://localhost:8993/index.html [BOOK=iconologie — Рипа 1677] [NODELAY=1 — app.css без задержки] [SIZE=390x664] [IDS=r2,r101] [OUT=папка снимков] node check_r3_fig.js */
const pw=require('playwright');const BASE=process.env.BASE||'http://localhost:8993/index.html',OUT=process.env.OUT;const [VW,VH]=(process.env.SIZE||'390x664').split('x').map(Number);
const BOOK=process.env.BOOK||'ripa1603',NODELAY=process.env.NODELAY;
const IDS=(process.env.IDS||(BOOK==='iconologie'?'p1-1,p1-60,p1-143,p2-10,p2-100':'r2,r101,r184,r410,r646')).split(',');let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+a+' '+JSON.stringify(x));};
(async()=>{const b=await pw.webkit.launch();const D=NODELAY?[0,0,0,0,0]:[0,150,400,800,1500];
 const ctx=()=>b.newContext({viewport:{width:VW,height:VH},hasTouch:true});let delay=0;
 const page=async c=>{const p=await c.newPage();await p.route('**/app.css*',async r=>{const d=delay;await new Promise(f=>setTimeout(f,d));await r.continue().catch(()=>{});});
  await p.addInitScript(()=>{window.H=[];(function f(){const l=document.querySelector('link[data-ic]'),i=document.querySelector('.ic-fig img');if(l&&l.sheet&&i){const o=new ResizeObserver(()=>{o.disconnect();const j=document.querySelector('.ic-fig img');if(j)H.push(+j.getBoundingClientRect().height.toFixed(1));});o.observe(i);}requestAnimationFrame(f);})();});return p;};
 const read=p=>p.evaluate(()=>{const i=document.querySelector('.ic-fig img'),d=document.documentElement,sv=parseFloat(getComputedStyle(d).getPropertyValue('--ic-svh')),st=document.getElementById('ic-stack').offsetHeight,w=i.parentElement.clientWidth,r=i.naturalWidth/i.naturalHeight,m=(sv-st)*.55;return {h:+i.getBoundingClientRect().height.toFixed(1),want:+Math.min(m,w/r,i.naturalHeight).toFixed(1),H:[...new Set(H)],st};});
 const wait=async p=>{await p.waitForFunction(()=>{const l=document.querySelector('link[data-ic]'),i=document.querySelector('.ic-fig img');return l&&l.sheet&&i&&i.complete&&i.naturalWidth;},null,{timeout:40000});await p.waitForTimeout(350);};
 const go=async(p,u)=>{await p.goto(BASE+'?lang=ru'+u);await wait(p);};
 await Promise.all([0,1].map(async part=>{for(const [k,id] of IDS.entries()){if(k%2!==part)continue;const R=[];
  for(let i=0;i<5;i++){delay=D[i];const c=await ctx(),p=await page(c);await go(p,'#/'+BOOK+'/'+id);R.push(await read(p));if(OUT&&i===4)await p.screenshot({path:OUT+'/'+id+'_'+VW+'.png'});await c.close();}
  const c=await ctx(),p=await page(c);await go(p,'#/'+BOOK+'/'+id);for(let i=0;i<5;i++){delay=D[4-i];await p.reload();await wait(p);R.push(await read(p));}await c.close();
  ok(id+' '+VW+': 10 загрузок — одна высота, без скачка',R.length===10&&R.every(x=>Math.abs(x.h-x.want)<1&&x.H.length===1&&x.H[0]===R[0].h),{высота:[...new Set(R.map(x=>x.h))],верная:R[0].want,кадры:[...new Set(R.map(x=>x.H.join('→')))]});}}));
 delay=0;if(process.env.REF)for(const u of ['#/iconologie/p1-1','#/iconologie/p2-10']){const c=await ctx(),p=await page(c);await go(p,u);const r=await read(p);console.log('1677 '+u,JSON.stringify(r));await c.close();}
 await b.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
