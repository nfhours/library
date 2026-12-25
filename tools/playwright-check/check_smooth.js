/* Переходы между страницами (WebKit и Chromium; 390, 820, 1180): меню на месте в каждом кадре видеозаписи, пустых кадров нет; меню
 * видно, даже если sticky на два кадра после замены «не пересчитан» (подменяется на static); после 10 быстрых переходов ничего не
 * остаётся. BASE=… [ONLY=webkit-390] [KEEP=папка — видео и кадры] node check_smooth.js  (нужен ffmpeg) */
const pw = require('playwright'); const fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const BASE=process.env.BASE||'http://localhost:8985/index.html', KEEP=process.env.KEEP||'', ONLY=process.env.ONLY||''; const W=ms=>new Promise(r=>setTimeout(r,ms));
let n=0,bad=0; const ok=(a,c,x)=>{ n++; if(!c){ bad++; console.log('FAIL '+a+' '+JSON.stringify(x===undefined?'':x).slice(0,300)); } };
// сценарии: [имя, начальный адрес, [[что, действие, ожидаемый адрес]]]; перед каждым шагом страница прокручивается вниз
const R=[
 ['меню спрятано прокруткой — статья','#/ripa1603/list',[['в статью','@row',/ripa1603\/r\d+/,'hidden']]],
 ['меню спрятано прокруткой — главная — книга','#/',[['в книгу','.ic-lib-row[data-slug="cartari"]',/cartari/,'hidden']]],
 ['меню спрятано прокруткой — «Мотивы» — статья','#/motifs/all/wreath',[['в статью','@gal',/ripa1603\/r\d+|iconologie\/p|cartari\/plate/,'hidden']]],
 ['обложка — «Гравюры» — обложка','#/ripa1603',[['в «Гравюры»','.ic-bt-tabs a[href$="/plates"]',/ripa1603\/plates/],['на обложку','.ic-bt-back',/ripa1603\/?$/]]],
 ['список — статья — назад','#/ripa1603/list',[['в статью','@row',/ripa1603\/r\d+/],['назад','.ic-bt-back',/ripa1603\/list/]]],
 ['статья — следующая','#/ripa1603/r100',[['следующая','@next',/ripa1603\/r101/]]],
 ['глава Картари — оглавление','#/cartari/text',[['в главу','a[href$="/ch/prefatione"]',/ch\/prefatione/],['к оглавлению','.ic-bt-back',/cartari\/text/]]],
 ['книга — главная — книга','#/iconologie/list',[['по вордмарку','.back-bar a.brand',/^#?\/?$/],['в книгу','.ic-lib-row[data-slug="cartari"]',/cartari/,'top']]],
 ['«Мотивы» — статья — назад','#/motifs/all/wreath',[['в статью','.ic-gal-item[data-slug="ripa1603"]',/ripa1603\/r\d+/],['назад','.ic-bt-back',/motifs\/all\/wreath/]]],
];
// действие: нажатие настоящей мышью по видимому элементу в текущем окне
async function act(p,sel,before){
  const pt=await p.evaluate(sel=>{ const vis=e=>{ const r=e.getBoundingClientRect(); return r.width>0&&r.top>=(document.querySelector('.ic-stack')||document.querySelector('.back-bar')).getBoundingClientRect().bottom-1&&r.bottom<=innerHeight; };
    let el;
    if(sel==='@row') el=[...document.querySelectorAll('.ic-row-item')].find(vis);
    else if(sel==='@gal') el=[...document.querySelectorAll('.ic-gal-item')].find(vis);
    else if(sel==='@next') el=document.querySelector('[data-nav="next"]');
    else el=document.querySelector(sel);
    if(!el) return null;
    let r=el.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight){ el.scrollIntoView({block:'center'}); r=el.getBoundingClientRect(); }
    return [r.left+r.width/2, r.top+Math.min(r.height/2,20)]; },sel);
  if(!pt) return false; await W(500); if(before) await before(); await p.mouse.click(pt[0],pt[1]); return true;
}
const scrollHide=async p=>{ await p.evaluate(async()=>{ window.dispatchEvent(new Event('touchstart')); for(let y=0;y<=900;y+=100){ scrollTo(0,y); await new Promise(r=>setTimeout(r,30)); } }); await W(900); };
const scrollDown=async p=>{ await p.evaluate(async()=>{ window.dispatchEvent(new Event('touchstart')); const max=document.documentElement.scrollHeight-innerHeight; for(let y=0;y<=Math.min(max,900);y+=150){ scrollTo(0,y); await new Promise(r=>setTimeout(r,20)); } });
  // вернуть меню (прокрутка вверх), страница остаётся прокрученной
  await p.evaluate(async()=>{ const y=scrollY; for(let k=1;k<=4;k++){ scrollTo(0,Math.max(0,y-k*30)); await new Promise(r=>setTimeout(r,30)); } }); await W(800); };
// кадры видео -> серые пиксели (ширина w/2)
// WebKit иногда пишет видео уменьшенным, с серыми полями справа и снизу: поля отрезаются по последнему кадру
function frames(file,w,h){ const fw=w>>1, fh=h>>1; const last=execFileSync('ffmpeg',['-v','error','-sseof','-0.2','-i',file,'-frames:v','1','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:1<<28});
  const grey=(x,y)=>Math.abs(last[y*w+x]-128)<10; let cw=w, ch=h; while(cw>w/2&&[5,h>>2,h>>1].every(y=>grey(cw-1,y))) cw--; while(ch>h/2&&[5,w>>2,w>>1].every(x=>grey(x,ch-1))) ch--;
  const buf=execFileSync('ffmpeg',['-v','error','-i',file,'-vf',`crop=${cw}:${ch}:0:0,scale=${fw}:${fh}`,'-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:1<<30});
  const out=[]; for(let i=0;i+fw*fh<=buf.length;i+=fw*fh) out.push(buf.subarray(i,i+fw*fh)); return {out,fw,fh}; }
const meanRow=(f,fw,y,x0,x1)=>{ let s=0; for(let x=x0;x<x1;x++) s+=f[y*fw+x]; return s/(x1-x0); };
(async()=>{
 for(const bn of ['webkit','chromium']){ const br=await pw[bn].launch();
  for(const [w,h] of [[390,844],[820,1180],[1180,820]]){ const tag=bn+'-'+w; if(ONLY&&ONLY!==tag) continue;
   const opt={viewport:{width:w,height:h},hasTouch:false};
   // 1. видео переходов
   for(const [name,start,steps] of R){ if(process.env.SC&&!name.includes(process.env.SC)) continue;
     const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sm')); const c=await br.newContext(Object.assign({recordVideo:{dir,size:{width:w,height:h}}},opt)); await c.addInitScript(()=>localStorage.setItem('ic-lang','ru'));
     const p=await c.newPage(); const t0=Date.now(); const errs=[]; p.on('pageerror',e=>{ if(!/insecure/.test(e.message)) errs.push(e.message); }); p.on('console',m=>{ if(m.type()==='error'&&!/Failed to load|access control|insecure/.test(m.text())) errs.push(m.text()); });
     await p.goto(BASE+start); await p.waitForLoadState('networkidle').catch(()=>{}); await W(2000);
     const marks=[];
     for(const [what,sel,hash,top] of steps){ if(top==='hidden') await scrollHide(p); else if(!top) await scrollDown(p);
       let y0=0; const hit=await act(p,sel,async()=>{ y0=await p.evaluate(()=>scrollY);
         await p.evaluate(()=>{ window.__m=document.createElement('div'); __m.style.cssText='position:fixed;left:0;bottom:0;width:100%;height:24px;background:#000;z-index:99'; document.body.appendChild(__m); }); await W(200);   // метка: с неё считать кадры перехода
         await p.evaluate(()=>__m.remove()); await W(100); }); ok(tag+' '+name+': '+what+' — элемент есть',hit,sel); await W(1500);
       const h2=await p.evaluate(()=>location.hash); ok(tag+' '+name+': '+what+' — адрес',hash.test(h2),h2); marks.push([what,y0]);
       const left=await p.evaluate(()=>({mh:Math.round((document.querySelector('.ic-stack:not(.ic-stack-flow)')||document.querySelector('.back-bar')).getBoundingClientRect().height),pin:!!document.querySelector('.ic-stack-pin'),pad:document.getElementById('iconologie').style.paddingTop,cls:document.documentElement.className}));
       marks[marks.length-1].push(left.mh); ok(tag+' '+name+': '+what+' — после перехода ничего не осталось',!left.pin&&!left.pad&&!/ic-vt|ic-menu-in/.test(left.cls),left); }
     ok(tag+' '+name+': нет ошибок',!errs.length,errs.slice(0,2));
     const v=p.video(); await c.close(); const file=await v.path(); const {out,fw,fh}=frames(file,w,h);
     // переходы — от исчезновения метки (чёрная полоса внизу) и 1 с (25 кадров)
     let spans=[], on=false; out.forEach((f,i)=>{ const m=meanRow(f,fw,fh-4,0,fw)<8; if(on&&!m) spans.push(i); on=m; });
     ok(tag+' '+name+': метки в видео найдены',spans.length===steps.length,[spans.length,steps.length]);
     const barRows=16;   // обе точки (4 и 26 px) лежат и в полном меню, и в одной строке разделов
     spans.forEach((s,k)=>{ const badMenu=[], empty=[];
       for(let i=s;i<Math.min(out.length,s+32);i++){ const f=out[i];
         // строка LIBRARY: тёмная по краям (x 0–6 и у правого края) на двух высотах
         const v=[2,barRows-3].map(y=>[meanRow(f,fw,y,0,5),meanRow(f,fw,y,fw-5,fw)].map(Math.round)); if(v.flat().some(x=>x>=70)) badMenu.push([i-s,v.flat().join('/')]);
         // содержимое ниже меню не пустое: есть тёмные пиксели
         let ink=0; for(let y=70;y<fh-20;y+=2) for(let x=4;x<fw-4;x+=2) if(f[y*fw+x]<150) ink++; if(ink<60) empty.push([i-s,ink]); }
       if(name.startsWith('меню спрятано')){ 
         // плашка появляется целиком за один кадр по всей высоте нового меню: полутонов (просвечивает) нет, после появления не гаснет
         const mh=marks[k][2], sq=[]; for(let i=s;i<Math.min(out.length,s+32);i++) sq.push(Math.max(meanRow(out[i],fw,(mh-6)>>1,0,3),meanRow(out[i],fw,(mh-6)>>1,fw-3,fw))|0); const first=sq.findIndex(v=>v<34);
         ok(tag+' '+name+': '+marks[k][0]+' — плашка меню непрозрачна с первого кадра',mh>60&&first>=0&&sq.slice(first).every(v=>v<34)&&sq.slice(0,first).every(v=>v>190||v<34),[mh,sq.slice(0,16)]);
         badMenu.length=0; }
       ok(tag+' '+name+': '+marks[k][0]+' (с прокрутки '+Math.round(marks[k][1])+') — меню в каждом кадре',!badMenu.length,badMenu.slice(0,5));
       ok(tag+' '+name+': '+marks[k][0]+' — пустых кадров нет',!empty.length,empty.slice(0,5)); });
     if(KEEP){ fs.mkdirSync(KEEP,{recursive:true}); fs.copyFileSync(file,path.join(KEEP,tag+'-'+R.findIndex(r=>r[0]===name)+'.webm')); }
     fs.rmSync(dir,{recursive:true,force:true});
   }
   if(process.env.SC){ continue; }
   // 2. sticky «не пересчитан» два кадра после замены: меню всё равно видно
   { const c=await br.newContext(opt); await c.addInitScript(()=>localStorage.setItem('ic-lang','ru')); const p=await c.newPage();
     for(const [name,start,steps] of R){ await p.goto('about:blank'); await p.goto(BASE+start); await p.waitForLoadState('networkidle').catch(()=>{}); await W(1500);
       for(const [what,sel,hash,top] of steps){ if(top==='hidden') await scrollHide(p); else await scrollDown(p);
         await p.evaluate(()=>{ window.__s={seen:0,bad:[]}; const root=document.getElementById('iconologie');
           const mo=new MutationObserver(()=>{ mo.disconnect(); const st=[...document.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='sticky'); st.forEach(e=>e.style.setProperty('position','static','important')); let k=0;
             (function t(){ const bb=document.querySelector('.back-bar'), r=bb.getBoundingClientRect(), top=document.elementFromPoint(3,Math.max(1,r.top+3)); __s.seen++;
               const flowDown=!!bb.closest('.ic-stack-flow')&&scrollY>1;   // возврат на прокрученную главную: строка там уехала законно
               if(!flowDown&&!(r.top>-0.5&&r.top<0.5&&r.height>30)) __s.bad.push([r.top,r.height,scrollY]);
               if(++k<2) requestAnimationFrame(t); else st.forEach(e=>e.style.removeProperty('position')); })(); });
           mo.observe(root,{childList:true,subtree:true}); });
         await act(p,sel); await W(1500); const s=await p.evaluate(()=>window.__s);
         ok(tag+' без sticky: '+name+': '+what,s.seen>=1&&!s.bad.length,s); } }
     // 3. десять быстрых переходов подряд
     await p.goto('about:blank'); await p.goto(BASE+'#/ripa1603/list'); await W(1500);
     const hs=['#/ripa1603/plates','#/ripa1603','#/cartari','#/','#/motifs','#/iconologie/list','#/ripa1603/r100','#/ripa1603/r101','#/cartari/ch/saturn','#/ripa1603/list'];
     await p.evaluate(async hs=>{ for(const h of hs){ window.dispatchEvent(new Event('click')); location.hash=h; await new Promise(r=>setTimeout(r,60)); } },hs); await W(2500);
     const e=await p.evaluate(()=>({h:location.hash,pin:document.querySelectorAll('.ic-stack-pin').length,pad:document.getElementById('iconologie').style.paddingTop,cls:document.documentElement.className,bars:document.querySelectorAll('.back-bar').length,rows:document.querySelectorAll('.ic-row-item').length,vt:document.getAnimations().filter(a=>a.effect&&a.effect.pseudoElement).length}));
     ok(tag+' 10 быстрых: на месте и чисто',e.h==='#/ripa1603/list'&&!e.pin&&!e.pad&&!/ic-vt|ic-menu-in|ic-hs-lock/.test(e.cls)&&e.bars===1&&e.rows>100&&!e.vt,e);
     await p.mouse.move(w/2,h/2); await p.mouse.wheel(0,600); await W(700); ok(tag+' после них прокрутка работает',await p.evaluate(()=>scrollY>100));
     ok(tag+' после них нажатие работает',await act(p,'@row')); await W(800); ok(tag+' … открылась статья',/ripa1603\/r\d+/.test(await p.evaluate(()=>location.hash)));
     // нажатие во время перехода не теряется
     await p.goto('about:blank'); await p.goto(BASE+'#/ripa1603/plates'); await W(1500);
     const at=await p.evaluate(()=>{ const r=document.querySelector('.ic-bt-back').getBoundingClientRect(), r2=document.querySelector('.ic-bt-tabs a[href$="/list"],.ic-bt-tabs a').getBoundingClientRect(); return [[r.left+r.width/2,r.top+r.height/2],[r2.left+r2.width/2,r2.top+r2.height/2]]; });
     await p.mouse.click(...at[0]); await W(90); const h1=await p.evaluate(()=>location.hash); await p.mouse.click(...at[1]); await W(1200);
     ok(tag+' нажатие во время перехода не теряется',await p.evaluate(h=>location.hash!==h,h1),[h1,await p.evaluate(()=>location.hash)]);
     await c.close(); }
  }
  await br.close(); }
 console.log('passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
