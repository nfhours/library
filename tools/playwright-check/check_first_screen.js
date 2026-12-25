/* Первый экран новой страницы: видимые картинки загружены и нарисованы в первом же кадре (покадрово по видео, WebKit и Chromium, 390 и 1180).
 * 1) возврат в сетки и списки всех книг и «Мотивов» с прокрученного места: кнопкой меню и history.back() (кнопка браузера) — ни одной пустой плитки;
 * 2) гравюра приходит за 150 мс — страница показана уже с ней; не приходит — старая видна не дольше ≈300 мс, место занято, гравюра проявляется.
 * Сервер — serve_local.py --cache (max-age, как у GitHub Pages). BASE=… [ONLY=webkit-390] node check_first_screen.js  (нужен ffmpeg) */
const pw=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const BASE=process.env.BASE||'http://localhost:8986/index.html', ONLY=process.env.ONLY||''; const W=ms=>new Promise(r=>setTimeout(r,ms));
let n=0,bad=0; const ok=(a,c,x)=>{ n++; if(!c){ bad++; console.log('FAIL '+a+' '+JSON.stringify(x===undefined?'':x).slice(0,300)); } };
const G=['#/ripa1603/plates','#/iconologie/plates','#/cartari/plates','#/audran/plates','#/alciato/plates','#/grosson/plates','#/motifs/all/wreath'];
function frames(file,w,h){ const fw=w>>1,fh=h>>1,b=execFileSync('ffmpeg',['-v','error','-i',file,'-vf',`scale=${fw}:${fh}`,'-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:1<<30}),out=[]; for(let i=0;i+fw*fh<=b.length;i+=fw*fh) out.push(b.subarray(i,i+fw*fh)); return {out,fw,fh}; }
(async()=>{ for(const bn of ['webkit','chromium']){ const br=await pw[bn].launch(); for(const [w,h] of [[390,844],[1180,820]]){ const tag=bn+'-'+w; if(ONLY&&ONLY!==tag) continue;
  for(const u of G) for(const how of ['меню','браузер']){ const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs')); const c=await br.newContext({viewport:{width:w,height:h},recordVideo:{dir,size:{width:w,height:h}}}); await c.addInitScript(()=>localStorage.setItem('ic-lang','ru'));
    const p=await c.newPage(); await p.goto(BASE+u); await p.waitForLoadState('networkidle').catch(()=>{}); await W(1200); await p.evaluate(async()=>{ for(let y=0;y<=1500;y+=100){ scrollTo(0,y); await new Promise(r=>setTimeout(r,25)); } const it=[...document.querySelectorAll('.ic-gal-item')].find(e=>e.getBoundingClientRect().bottom>innerHeight); it&&it.scrollIntoView({block:'end'}); }); await W(1500);
    const pos=await p.evaluate(()=>{ const a=[...document.querySelectorAll('.ic-gal-item')].filter(e=>{ const r=e.getBoundingClientRect(); return r.top>160&&r.top<innerHeight-60; })[0], r=a.getBoundingClientRect(); return [r.left+r.width/2,r.top+30]; });
    const y0=await p.evaluate(()=>scrollY); await p.mouse.click(...pos); await W(1500); const hash=await p.evaluate(()=>location.hash); await p.evaluate(()=>scrollTo(0,0)); await W(300);
    await p.evaluate(()=>{ const m=document.createElement('div'); m.id='mk'; m.style.cssText='position:fixed;left:0;bottom:0;width:100%;height:24px;background:#000;z-index:99'; document.body.appendChild(m); }); await W(250); await p.evaluate(()=>document.getElementById('mk').remove()); await W(100);
    await W(800);   // «назад» браузера: без нажатия в последние 700 мс
    if(how==='меню') await p.evaluate(()=>document.querySelector('.ic-bt-back').click()); else await p.evaluate(()=>history.back()); await W(1600);
    const T=await p.evaluate(()=>({y:scrollY,h:location.hash,t:[...document.querySelectorAll('.ic-gal-img img')].map(i=>i.getBoundingClientRect()).filter(r=>r.width>20&&r.bottom>270&&r.top<innerHeight-100).map(r=>{ const t=Math.max(170,r.top), b=Math.min(innerHeight-5,r.bottom); return [r.left,t,r.width,b-t]; })}));
    ok(tag+' '+u+' '+how+': вернулись на место',hash!==u&&T.h===u&&Math.abs(T.y-y0)<5&&T.t.length>0,[hash,T.h,T.y,y0,T.t.length]);
    const v=p.video(); await c.close(); const {out,fw,fh}=frames(await v.path(),w,h); let m0=-1; out.forEach((f,i)=>{ let s=0; for(let x=0;x<fw;x++) s+=f[(fh-4)*fw+x]; if(s/fw<8) m0=i; });
    // «чернила» плитки: доля тёмных точек; кадр новой страницы — когда подписи/фон уже как в конце (левый столбец совпал)
    const last=out[out.length-1], ink=(f,r)=>{ let k=0; for(let y=(r[1]>>1)+2;y<((r[1]+r[3])>>1)-2;y++) for(let x=(r[0]>>1)+2;x<((r[0]+r[2])>>1)-2;x++) if(f[y*fw+x]<150) k++; return k; };
    const capDiff=f=>{ let d=0,k=0; for(const r of T.t) for(let y=(r[1]+r[3]+8)>>1;y<Math.min(fh-2,(r[1]+r[3]+34)>>1);y++) for(let x=r[0]>>1;x<(r[0]+r[2])>>1;x+=2){ d+=Math.abs(f[y*fw+x]-last[y*fw+x]); k++; } return k?d/k:99; };
    const empty=[]; let shown=0; for(let i=m0+1;i<out.length;i++){ if(capDiff(out[i])>3) continue; shown++; T.t.forEach((r,j)=>{ const a=ink(last,r), b=ink(out[i],r); if(a>150&&b<a*0.5) empty.push([i-m0,j,b,a]); }); }
    ok(tag+' '+u+' '+how+': пустых плиток нет',shown>5&&!empty.length,{shown,empty:empty.slice(0,4)}); fs.rmSync(dir,{recursive:true,force:true}); }
  // медленная гравюра статьи
  for(const [d,name] of [[150,'успела'],[1200,'не успела']]){ const c=await br.newContext({viewport:{width:w,height:h}}); await c.addInitScript(()=>localStorage.setItem('ic-lang','ru')); const p=await c.newPage(); await p.goto(BASE+'#/ripa1603/list'); await W(2000);
    await c.route(/_display\.webp/,async r=>{ await W(d); r.continue().catch(()=>{}); });
    const s=await p.evaluate(async()=>{ const de=document.documentElement; window.dispatchEvent(new Event('click')); const t0=performance.now(); let hold=null, first=null; const o=document.startViewTransition.bind(document); document.startViewTransition=cb=>{ const v=o(()=>{ const x=cb(); return x; }); v.ready.then(()=>{ hold=performance.now()-t0; const i=document.querySelector('.ic-fig img'); first={done:i.complete&&i.naturalWidth>0,h:Math.round(i.getBoundingClientRect().height),fade:i.classList.contains('ic-fade-img')&&!i.classList.contains('ic-img-in')}; }); return v; };
      location.hash='#/ripa1603/r137'; await new Promise(r=>setTimeout(r,2600)); const i=document.querySelector('.ic-fig img'); return {hold,first,end:{h:Math.round(i.getBoundingClientRect().height),op:getComputedStyle(i).opacity}}; });
    if(d===150) ok(tag+' гравюра успела: показана вместе со страницей',s.first&&s.first.done&&s.hold<420,s); else ok(tag+' не успела: ждали не дольше ≈300 мс, место занято, проявится',s.first&&!s.first.done&&s.first.fade&&s.hold>=250&&s.hold<480,s);
    ok(tag+' '+name+': высота не меняется, в конце видна',s.first&&s.first.h===s.end.h&&s.end.h>100&&s.end.op==='1',s); await c.close(); }
 } await br.close(); } console.log('passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
