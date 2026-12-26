/* Спокойные переходы при ?menu=1 (HANDOFF, «Спокойные переходы»). WebKit; нужен ffmpeg.
 * Приём: html и body красятся в ярко-розовый, переход пишется на видео; розовый пиксель — место, где на iPhone виден фон под страницей.
 * BASE=http://localhost:8986/index.html [SIZE=390x664] [ONLY=часть имени] [PINK=0] [KEEP=папка для кадров] node check_menu_calm.js */
const pw=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');const W=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.BASE||'http://localhost:8986/index.html',KEEP=process.env.KEEP||'',ONLY=process.env.ONLY||'',PINK=process.env.PINK!=='0';const [VW,VH]=(process.env.SIZE||'390x664').split('x').map(Number);const mob=VW<900;
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c){bad++;console.log('FAIL '+a+' '+JSON.stringify(x===undefined?'':x).slice(0,360));}};
// [имя, откуда, прокрутка (null — вверху), куда ('back' — назад, '=…' — адрес), режим: '' | 'edge' (меню спрятано) | 'coast' (страница ещё едет)]
const R='ripa1603';const T=[
 ['обложка — список','#/'+R,0,'#/'+R+'/list'],['обложка (прокручена) — гравюры','#/'+R,400,'#/'+R+'/plates'],['обложка (прокручена) — список','#/'+R,400,'#/'+R+'/list'],
 ['список — статья','#/'+R+'/list',0,'#/'+R+'/r137'],['список (прокручен) — статья','#/'+R+'/list',1500,'#/'+R+'/r137'],['список (едет) — статья','#/'+R+'/list',1500,'#/'+R+'/r137','coast'],
 ['статья (прокручена) — следующая','#/'+R+'/r137',500,'#/'+R+'/r138'],['статья (прокручена) — список','#/'+R+'/r137',500,'#/'+R+'/list'],
 ['гравюры (прокручены) — статья','#/'+R+'/plates',900,'#/'+R+'/r100'],['гравюры (едут) — обложка','#/'+R+'/plates',900,'#/'+R,'coast'],['гравюры — список','#/'+R+'/plates',0,'#/'+R+'/list'],
 ['iconologie','#/iconologie/list',900,'#/iconologie/p1-3'],['cartari глава','#/cartari/text',300,'#/cartari/ch/saturno'],['cartari гравюра','#/cartari/plates',600,'@.ic-gal-item'],['cartari указатель','#/cartari/index',600,'#/cartari/names'],
 ['alciato','#/alciato/list',900,'#/alciato/alc15'],['grosson','#/grosson/plates',600,'#/grosson/plate/3'],['audran','#/audran/plates',500,'#/audran/aud13'],['verrien','#/verrien',300,'#/verrien/plate/3'],
 ['главная — книга','#/',300,'#/'+R],['«Мотивы» — статья','#/motifs/all/wreath',500,'#/'+R+'/r137'],
];
const g=p=>p.evaluate(()=>{const e=document.getElementById('ic-stack');return {y:Math.round(scrollY),top:e.getBoundingClientRect().top,bot:e.getBoundingClientRect().bottom,hid:e.classList.contains('ic-stack-hidden'),flow:e.classList.contains('ic-stack-flow'),h:location.hash};});
const roll=(p,d)=>p.evaluate(d=>new Promise(r=>{window.dispatchEvent(new Event('wheel'));let k=0;(function f(){scrollBy(0,d/10);if(++k<10)requestAnimationFrame(f);else setTimeout(r,900);})();}),d);
const LOG=()=>{window.__l=[];const t0=performance.now(),w=document.querySelector('#iconologie .ic-wrap');(function f(){const c=document.querySelector('#iconologie .ic-wrap:not(.ic-pane-off)'),s=document.getElementById('ic-stack');let o=1;for(let e=c;e&&e.id!=='iconologie';e=e.parentElement)o*=+getComputedStyle(e).opacity;
  window.__l.push([Math.round(performance.now()-t0),Math.round(scrollY),!w.isConnected?(c?1:2):0,+o.toFixed(2),Math.round(s.getBoundingClientRect().top),document.documentElement.className]);if(performance.now()-t0<1500)requestAnimationFrame(f);})();};
function frames(file,dir,from,dur){const raw=execFileSync('ffmpeg',['-loglevel','error','-ss',String(from),'-t',String(dur),'-i',file,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1<<30});const F=[],sz=VW*VH*3;for(let i=0;i+sz<=raw.length;i+=sz)F.push(raw.subarray(i,i+sz));return F;}
(async()=>{const br=await pw.webkit.launch();const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'calm-'));
 for(const [nm,a,y,to,mode] of T){ if(ONLY&&!nm.includes(ONLY)) continue;
  for(const dir of ['туда','назад']){ if(dir==='назад'&&!ctxOk()) break; function ctxOk(){return !!global.__p;}
   let c,p;if(dir==='туда'){ c=await br.newContext({viewport:{width:VW,height:VH},isMobile:mob,hasTouch:mob,recordVideo:{dir:tmp,size:{width:VW,height:VH}}});p=await c.newPage();global.__c=c;global.__p=p;p.t0=Date.now();p.errs=[];p.marks=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message))p.errs.push(e.message);});
     await p.goto(BASE+'?menu=1&lang=en'+a);if(PINK)await p.addStyleTag({content:'html,body{background:#ff00c8!important}'});await W(1900);await p.waitForLoadState('networkidle').catch(()=>{});if(y)await roll(p,y);
   } else {p=global.__p;c=global.__c;await roll(p,350);}
   const b0=await g(p);let y0=b0.y;await p.evaluate(LOG);const at=(Date.now()-p.t0)/1000;
   if(mode==='coast'&&dir==='туда')await p.evaluate(()=>{const h=location.hash;let t=0;(function f(){scrollBy(0,9);if(location.hash===h||t++<4)requestAnimationFrame(f);})();});
   await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'})));   // нажатие: иначе переход считается жестом Safari
   if(dir==='туда'){p.y0=y0;if(to[0]==='@')await p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.getBoundingClientRect().top>150);location.hash=e.getAttribute('href');},to.slice(1));else await p.evaluate(h=>{location.hash=h;},to);}
   else await p.evaluate(()=>{history.back();});
   await W(1700);const l=await p.evaluate(()=>window.__l),b1=await g(p);p.marks.push([dir,at,b0,b1]);const N=nm+' '+dir+': ';
   const i=l.findIndex(x=>x[2]===1);ok(N+'страница сменилась',i>=0,l.slice(-1));
   if(mode!=='coast'||dir==='назад')ok(N+'старая стоит до замены',l.filter(x=>x[2]===0).every(x=>Math.abs(x[1]-y0)<=1),l.slice(Math.max(0,i-4),i+1));
   ok(N+'без замка и временных классов',!l.some(x=>/ic-vt|ic-menu-in|ic-stack-pin|ic-flow-bg/.test(x[5]))&&(mode==='coast'||!l.some(x=>/ic-hs-lock/.test(x[5]))),[...new Set(l.map(x=>x[5]))]);
   if(dir==='туда')ok(N+'место сразу верное',l.slice(i).every(x=>x[1]===b1.y||(mode==='coast'&&x[0]-l[i][0]<100))&&(b1.y===0||/saturno/.test(to)),l.slice(i,i+5));else if(mode!=='coast'&&!/index|verrien/.test(a))/* указатель Картари и Веррьен открываются сверху — так и без ?menu=1 */ ok(N+'прежнее место',Math.abs(b1.y-(/r137|alc|aud|plate/.test(a)&&!/plates/.test(a)?b1.y:p.y0))<=2,[p.y0,b1.y]);
   const vis=l.slice(i).findIndex(x=>x[3]>=.99);ok(N+'проявилось с нуля не дольше 260 мс',i<0||(l[i][3]<.6&&vis>=0&&l[i+vis][0]-l[i][0]<=260),l.slice(i,i+14).map(x=>[x[0],x[3]]));
   ok(N+'меню на месте',b1.flow||b1.top===0,b1);if(b0.hid&&!b1.flow)ok(N+'меню выезжает, а не выскакивает',i<0||(l[i][4]<-15&&l.slice(i).some(x=>x[4]<-2&&x[4]>l[i][4]+2)),l.slice(i,i+10).map(x=>x[4])); }
  const p=global.__p,c=global.__c;if(!p)continue;ok(nm+' без ошибок',!p.errs.length,p.errs);const v=p.video();await c.close();const f=await v.path();global.__p=null;
  for(const [dir,at,b0,b1] of p.marks){ const F=frames(f,tmp,Math.max(0,at-.35),2.1);let pk=0,pkMax=0,hole=0;F.forEach(b=>{let k=0;for(let q=0;q<b.length;q+=3)if(b[q]>190&&b[q+1]<90&&b[q+2]>140)k++;if(k>60){pk++;pkMax=Math.max(pkMax,k);}
     if(!b0.flow&&!b1.flow){let h=0;for(const x of [2,VW-3])for(let yy=2;yy<30;yy++){const q=(yy*VW+x)*3;if(b[q]>60||b[q+1]>60||b[q+2]>60)h++;}if(h>4)hole++;}});
   if(PINK)ok(nm+' '+dir+': нет розового',pk===0,{кадров:pk,из:F.length,площадь:(pkMax/VW/VH*100).toFixed(0)+'%'});ok(nm+' '+dir+': плашка меню цела',hole===0,{кадров:hole,из:F.length});
   if(KEEP){const d=path.join(KEEP,(nm+'_'+dir).replace(/[^\wа-яё]+/gi,'_'));fs.mkdirSync(d,{recursive:true});execFileSync('ffmpeg',['-loglevel','error','-y','-ss',String(Math.max(0,at-.35)),'-t','2.1','-i',f,path.join(d,'%03d.png')]);} }
 }
 await br.close();fs.rmSync(tmp,{recursive:true,force:true});console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
