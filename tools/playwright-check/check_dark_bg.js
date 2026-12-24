/* Тёмный фон html/body на всех страницах всех книг (HANDOFF, раздел 10). WebKit, 390×844, 430×932, 820×1180, 1180×820.
 * NEW — проверяемая версия, OLD — версия до правки (serve_local.py --overlay <папка со старыми app.js/app.css/index.html>), необязательно.
 * На каждом типе страниц: html и body #16130f (и во время перехода между страницами), бумага закрывает экран, высота прокрутки и кадр в покое — как в OLD,
 * страница, сдвинутая вниз на 60 px (имитация отскока): сверху только цвет шапки. Кадры сдвига — OUT/<w>-<страница>-shift.png.
 * NEW=http://localhost:8982/index.html OLD=http://localhost:8981/index.html node check_dark_bg.js   [ONLY=рег.выражение] [SIZES=390,1180] */
const { webkit } = require('playwright'); const path=require('path'), fs=require('fs'), cp=require('child_process');
const NEW=process.env.NEW||'http://localhost:8982/index.html', OLD=process.env.OLD||''; const W=ms=>new Promise(r=>setTimeout(r,ms));
const OUT=process.env.OUT||path.join(__dirname,'out','dark-bg'); fs.mkdirSync(OUT,{recursive:true});
const ONLY=process.env.ONLY?new RegExp(process.env.ONLY):null, SZ=[[390,844],[430,932],[820,1180],[1180,820]].filter(s=>!process.env.SIZES||process.env.SIZES.split(',').includes(String(s[0])));
const PAGES=[['lib','#/'],['motifs','#/motifs'],['motif','#/motifs/all/wreath'],
 ['icon-cover','#/iconologie'],['icon-list','#/iconologie/list'],['icon-plates','#/iconologie/plates'],['icon-card','#/iconologie/p1-1'],['icon-card-noimg','#/iconologie/p1-3'],['icon-search','#/iconologie/search'],
 ['r3-cover','#/ripa1603'],['r3-list','#/ripa1603/list'],['r3-plates','#/ripa1603/plates'],['r3-card','#/ripa1603/r184'],['r3-card-short','#/ripa1603/r527'],['r3-search','#/ripa1603/search'],
 ['cart-cover','#/cartari'],['cart-text','#/cartari/text'],['cart-chapter','#/cartari/ch/saturno'],['cart-plates','#/cartari/plates'],['cart-plate','#/cartari/plate/10'],['cart-index','#/cartari/index'],['cart-names','#/cartari/names'],['cart-search','#/cartari/search'],['cart-about','#/cartari/about'],
 ['aud-cover','#/audran'],['aud-plates','#/audran/plates'],['aud-preface','#/audran/preface'],['aud-search','#/audran/search'],
 ['alc-cover','#/alciato'],['alc-list','#/alciato/list'],['alc-plates','#/alciato/plates'],['alc-card','#/alciato/alc15'],['alc-search','#/alciato/search'],
 ['gro-cover','#/grosson'],['gro-plates','#/grosson/plates'],['gro-items','#/grosson/items'],['gro-text','#/grosson/text'],['gro-search','#/grosson/search'],
 ['ver-cover','#/verrien'],['ver-plates','#/verrien/plates'],['ver-search','#/verrien/search']].filter(p=>!ONLY||ONLY.test(p[0]));
const CARD={'aud-card':'audran','gro-card':'grosson','ver-card':'verrien'};
const DARK='rgb(22, 19, 15)'; let bad=0,n=0; const ok=(a,c,x)=>{ n++; if(!c) bad++; if(!c||process.env.V) console.log((c?'ok  ':'FAIL ')+a+(x!==undefined?' '+x:'')); };
const st=()=>({html:getComputedStyle(document.documentElement).backgroundColor,body:getComputedStyle(document.body).backgroundColor,sh:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,ih:innerHeight,iw:innerWidth,rb:Math.round(document.getElementById('iconologie').getBoundingClientRect().bottom+scrollY),err:!!document.querySelector('.ic-empty.ic-error'),hash:location.hash});
(async()=>{ const br=await webkit.launch(), errs=[], short=[], px=[];
 for(const [w,h] of SZ){ const mk=async()=>{ const c=await br.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900}); await c.addInitScript(()=>{ localStorage.setItem('ic-lang','ru'); window.__bg={}; const f=()=>{ if(document.body){ const a=getComputedStyle(document.documentElement).backgroundColor+'/'+getComputedStyle(document.body).backgroundColor; window.__bg[a]=1; } requestAnimationFrame(f); }; requestAnimationFrame(f); }); const p=await c.newPage(); p.on('pageerror',e=>errs.push(w+' '+e.message)); return p; };
  const p=await mk(), q=OLD?await mk():null; await p.goto(NEW+'#/'); if(q) await q.goto(OLD+'#/'); await W(1500);
  const list=PAGES.slice(); for(const k in CARD) if(!ONLY||ONLY.test(k)){ const id=await p.evaluate(async s=>{ const j=await (await fetch('books/'+s+'/entries.json')).json(); return (j.items||j)[4].id; },CARD[k]).catch(()=>null); if(id) list.push([k,'#/'+CARD[k]+'/'+id]); }
  for(const [nm,hash] of list){ const tag=nm+' @'+w; const go=async x=>{ await x.evaluate(z=>{ location.hash=z; },hash); await W(900); await x.waitForLoadState('networkidle').catch(()=>{}); await x.evaluate(()=>scrollTo(0,0)); await W(700); };
   await Promise.all([go(p),q?go(q):0]); const a=await p.evaluate(st);
   ok(tag+': html и body тёмные',a.html===DARK&&a.body===DARK,a.html+'/'+a.body); ok(tag+': бумага закрывает экран',a.rb>=a.ih,JSON.stringify(a)); ok(tag+': нет горизонтальной прокрутки',a.sw<=a.iw,a.sw);
   if(a.sh<=a.ih+1) short.push(tag);
   if(q){ const b=await q.evaluate(st); ok(tag+': высота прокрутки как до правки',a.sh===b.sh,a.sh+' / '+b.sh); ok(tag+': адрес тот же',a.hash===b.hash,a.hash+' '+b.hash);
     const A=path.join(OUT,w+'-'+nm+'-new.png'),B=path.join(OUT,w+'-'+nm+'-old.png'); for(let k=0;k<4;k++){ await p.screenshot({path:A}); await q.screenshot({path:B}); if(fs.readFileSync(A).equals(fs.readFileSync(B))) break; await W(500); if(k){ await p.reload(); await q.reload(); await W(2000); } } px.push([tag,A,B]); }   // WebKit сглаживает большие картинки двумя способами: до 4 попыток
   if(q&&!/^(gro|ver)-card$/.test(nm)){ const tr=async x=>{ const o=[]; const g=()=>x.evaluate(()=>['.back-bar','#ic-booktabs','.ic-rbar'].map(s=>{ const e=document.querySelector(s); return e?Math.round(e.getBoundingClientRect().top):null; }).concat(Math.round(scrollY)).join(',')); await x.evaluate(()=>window.dispatchEvent(new Event('touchstart')));
      for(const [d,k] of [[40,12],[-40,3],[40,6],[-60,14]]){ for(let i=0;i<k;i++){ await x.evaluate(v=>scrollBy(0,v),d); await W(25); } await W(500); o.push(await g()); } await x.evaluate(()=>scrollTo(0,0)); await W(400); o.push(await g()); return o.join(' ; '); };
     const [t1,t2]=await Promise.all([tr(p),tr(q)]); const P=s=>s.split(' ; ').map(x=>x.split(',')), A1=P(t1), A2=P(t2); ok(tag+': прокрутка вниз/вверх — шапка и меню ведут себя как до правки',A1.every((x,i)=>x.slice(0,3).join()===A2[i].slice(0,3).join()&&Math.abs(x[3]-A2[i][3])<=60),t1+'  <>  '+t2); }
   await p.evaluate(()=>{ document.body.style.paddingTop='60px'; }); await W(120); const S=path.join(OUT,w+'-'+nm+'-shift.png'); await p.screenshot({path:S}); await p.evaluate(()=>{ document.body.style.paddingTop=''; }); px.push([tag+' сдвиг',S,null]); }
  const bg=await p.evaluate(()=>Object.keys(window.__bg)); ok('@'+w+': за все переходы фон ни разу не был светлым',bg.length===1&&bg[0]===DARK+'/'+DARK,bg.join(' | '));
  if(w===390){ await p.setViewportSize({width:430,height:h}); await W(80); let a=await p.evaluate(st); ok('поворот: фон на миг бумажный',a.html!==DARK,a.html); await W(600); a=await p.evaluate(st); ok('поворот: снова тёмный',a.html===DARK,a.html); } }
 fs.writeFileSync(path.join(OUT,'px.json'),JSON.stringify(px));
 const r=JSON.parse(cp.execFileSync('python3',['-c',`
import json,sys
from PIL import Image,ImageChops
o=[]
for t,a,b in json.load(open(sys.argv[1])):
    A=Image.open(a).convert('RGB')
    if b is None: o.append([t,max(sum(A.getpixel((x,y)))//3 for x in range(0,A.width,7) for y in range(0,58,5))]); continue
    B=Image.open(b).convert('RGB'); d=ImageChops.difference(A,B); o.append([t,-sum(1 for p in d.convert('L').getdata() if p>12)])
print(json.dumps(o))`,path.join(OUT,'px.json')],{maxBuffer:1e8}).toString());
 for(const [t,v] of r) if(/сдвиг$/.test(t)){ if(!/^ver-card/.test(t)) ok(t+': сверху только цвет шапки',v<=24,v); } else ok(t+': кадр в покое как до правки',v===0||(/^(icon-plates|(aud|r3|icon)-(cover|search)) /.test(t)&&-v<4000),(-v)+' px');
 ok('ошибок на страницах нет',!errs.length,errs.slice(0,4).join(' | '));
 console.log('короткие страницы (одна высота экрана): '+(short.join(', ')||'нет')); await br.close(); console.log('passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
