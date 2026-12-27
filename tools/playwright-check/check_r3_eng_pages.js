/* Рипа 1603: под каждой гравюрой — страница, на которой напечатана она сама (HANDOFF, «Рипа 1603: список, «Мотивы», гравюры»). WebKit.
 * Все 152 подписи сетки сверяются с engravings.json и pagemap.json (кроме опечаток FIX), «Мотивы» — с сеткой; остальное (список, статья, поиск, другие книги) — с прежней версией OLD.
 * BASE=http://localhost:8993/index.html [OLD=http://localhost:8995/index.html] [SIZES=390,1440] [OUT=папка снимков] node check_r3_eng_pages.js */
const pw=require('playwright');const BASE=process.env.BASE||'http://localhost:8993/index.html',OLD=process.env.OLD,OUT=process.env.OUT;
const FIX={135:'110',138:'113',283:'262'};let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+a+' '+JSON.stringify(x===undefined?'':x).slice(0,600));};
(async()=>{const b=await pw.webkit.launch();
 const mk=async w=>{const p=await(await b.newContext({viewport:{width:w,height:w<600?664:900},isMobile:w<600,hasTouch:w<600})).newPage();p.er=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message))p.er.push(e.message);});return p;};
 const open=async(p,base,l,u)=>{await p.goto('about:blank');await p.goto(base+'?lang='+l+u);await p.waitForTimeout(700);await p.waitForLoadState('networkidle',{timeout:6000}).catch(()=>{});await p.waitForTimeout(300);};
 const caps=p=>p.evaluate(()=>[...document.querySelectorAll('.ic-gal-item')].map(a=>[(a.querySelector('img')||{src:''}).src.replace(/.*\//,'').replace(/_t\.webp.*/,''),a.dataset.slug||'',a.dataset.id,a.querySelector('.ic-gal-pg').textContent]));
 const text=p=>p.evaluate(()=>document.getElementById('iconologie').innerText);
 for(const w of (process.env.SIZES||'390,1440').split(',').map(Number)){const p=await mk(w),q=OLD?await mk(w):null;
  for(const l of ['ru','en','fr']){const T=l+' '+w+': ';
   await open(p,BASE,l,'#/ripa1603/plates');const c=await caps(p);
   const [eng,pm]=await p.evaluate(async()=>{const lib=await(await fetch('library.json')).json(),d=(lib.books||lib).find(x=>x.slug==='ripa1603').path.replace(/\/?$/,'/');return Promise.all(['engravings.json','pagemap.json'].map(async f=>(await fetch(d+f)).json()));});
   const E={},M={};eng.forEach(e=>E[e.file]=e);pm.forEach(e=>M[e.scan]=e);
   const wrong=c.filter(x=>{const e=E[x[0]],s=e&&+x[0].slice(0,4),want=e&&(FIX[s]||M[s].printed);return !e||e.scan!==s||(!FIX[s]&&e.printed!==M[s].printed)||x[3]!==(l==='ru'?'с. ':'p. ')+want;});
   ok(T+'152 подписи сетки',c.length===152&&new Set(c.map(x=>x[0])).size===152&&!wrong.length,wrong);
   if(OUT)await p.screenshot({path:OUT+'/setka_'+l+'_'+w+'.png'});
   const by={};c.forEach(x=>by[x[0]]=x[3]);
   if(q){await open(q,OLD,l,'#/ripa1603/plates');const o=await caps(q),d=c.filter((x,i)=>x[3]!==o[i][3]);ok(T+'названия и порядок те же',c.every((x,i)=>x[0]===o[i][0]&&x[2]===o[i][2]));console.log('     изменилось подписей: '+d.length+(l==='ru'&&w===390?' | '+c.map((x,i)=>x[3]!==o[i][3]?x[2]+' '+o[i][3]+'→'+x[3]:'').filter(Boolean).join('; '):''));
    if(OUT)await q.screenshot({path:OUT.replace(/posle\/?$/,'do')+'/setka_'+l+'_'+w+'.png'});}
   for(const m of ['snake','crown','wing','book']){for(const s of ['all','ripa1603']){const u='#/motifs/'+s+'/'+m;await open(p,BASE,l,u);const x=await caps(p);const r=x.filter(y=>y[1]==='ripa1603');if(!x.length){if(s==='all')console.log('     нет мотива '+m);break;}
     const wr=r.filter(y=>!y[3].endsWith(by[y[0]]));ok(T+'«Мотивы» '+s+'/'+m+', Рипы '+r.length+' из '+x.length,r.length>0&&!wr.length,wr);
     if(q){await open(q,OLD,l,u);const o=await caps(q);ok(T+'  другие книги те же',x.length===o.length&&x.every((y,i)=>y[1]==='ripa1603'?y[2]===o[i][2]:JSON.stringify(y)===JSON.stringify(o[i])));}}}
   if(q)for(const u of ['#/ripa1603/list','#/ripa1603/r2','#/ripa1603/r646','#/iconologie/plates','#/audran/plates','#/alciato/plates','#/grosson/plates']){await open(p,BASE,l,u);await open(q,OLD,l,u);const a=await text(p),o=await text(q);ok(T+u+' без изменений',a.length>200&&a===o,a.length);}
  }
  if(q){const f=async(P,B)=>{await open(P,B,'ru','#/ripa1603/list');await P.click('.ic-bt-search');await P.waitForTimeout(800);await P.keyboard.type('Лень');await P.waitForTimeout(1200);return P.evaluate(()=>document.querySelector('.ic-sr').innerText);};const a=await f(p,BASE),o=await f(q,OLD);ok(w+': поиск без изменений',a.length>20&&a===o,a.length);}
  ok(w+': консоль',!p.er.length,p.er);}
 await b.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
