/* Рипа 1603 «готово»: меню как в Рипе 1677, кнопка «Буква», «Мотивы» с тремя книгами, поиск «стул». WebKit; 390, 430, 820, 1180; RU/EN/FR.
 * BASE=http://localhost:8982/index.html [DATA=…] node check_ripa1603_ready.js   (сервер — tools/serve_local.py --ripa1603 ~/Projects/ripa-1603; или живой сайт) */
const { webkit } = require('playwright'); const path=require('path'), fs=require('fs'), cp=require('child_process');
const BASE=process.env.BASE||'http://localhost:8982/index.html', DATA=process.env.DATA||BASE.replace(/[^/]*$/,'')+'_ripa1603/'; const W=ms=>new Promise(r=>setTimeout(r,ms));
const OUT=process.env.OUT||path.join(__dirname,'out','r3-ready'); fs.mkdirSync(OUT,{recursive:true});
let bad=0,n=0; const ok=(a,c,x)=>{ n++; if(!c) bad++; if(!c||process.env.V) console.log((c?'ok  ':'FAIL ')+a+(x!==undefined?' '+(typeof x==='string'?x:JSON.stringify(x)):'').slice(0,500)); };
const MID={ru:'Буква',en:'Letter',fr:'Lettre'};
const geo=()=>[...document.querySelectorAll('.back-bar, .back-bar *, #ic-booktabs, #ic-booktabs *, #ic-rbar, #ic-rbar .ic-rbar-row, #ic-rbar .ic-rbar-row *')].filter(e=>!e.closest('svg, .ic-rb-sheet')).map(e=>{ const r=e.getBoundingClientRect(), c=getComputedStyle(e); return {k:e.tagName+'.'+String(e.className).replace(/ ic-(on|active)\b/g,''),x:Math.round(r.left*10)/10,y:Math.round(r.top*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,f:c.fontFamily+'/'+c.fontSize+'/'+c.fontWeight+'/'+c.letterSpacing+'/'+c.color+'/'+c.backgroundColor,t:e.children.length?'':e.textContent}; });
(async()=>{ const br=await webkit.launch(), errs=[], px=[]; const items=(await (await fetch(DATA+'entries.json')).json()).items, letters=[...new Set(items.map(i=>i.group))];
 for(const [w,h] of [[390,844],[430,932],[820,1180],[1180,820]]) for(const L of ['ru','en','fr']){ const c=await br.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900}); await c.addInitScript(l=>localStorage.setItem('ic-lang',l),L); const p=await c.newPage(); p.on('pageerror',e=>{ if(!/operation is insecure/.test(e.message)) errs.push(w+L+' '+e.message); });   // about:blank без localStorage
   p.on('console',m=>{ if(m.type()==='error'&&!/access control|cancelled|connection was lost|operation is insecure/i.test(m.text())) errs.push(w+L+' '+m.text()); });
  const go=async(x,ms)=>{ await p.goto('about:blank'); await p.goto(BASE+x); await p.waitForLoadState('networkidle').catch(()=>{}); await W(ms||900); }; const tag=' @'+w+' '+L;
  // --- меню 1603 = меню 1677 ---
  for(const [pg,a,b] of [['обложка','#/iconologie','#/ripa1603'],['список','#/iconologie/list','#/ripa1603/list'],['статья','#/iconologie/p1-61','#/ripa1603/r184'],['гравюры','#/iconologie/plates','#/ripa1603/plates']]){
   await go(a); const g1=await p.evaluate(geo); const s1=path.join(OUT,w+L+pg+'-77.png'); await p.screenshot({path:s1}); await go(b); const g2=await p.evaluate(geo); const s2=path.join(OUT,w+L+pg+'-03.png'); await p.screenshot({path:s2});
   const own=e=>/ic-rbar-pos-(ch|pg)/.test(e.k)&&pg==='статья';   // название статьи и её страница
   const d=[]; if(g1.length!==g2.length) d.push('элементов '+g1.length+'/'+g2.length); else g1.forEach((e,i)=>{ const f=g2[i]; const words=pg==='список'&&/^(Часть|Part|Partie)$/.test(e.t); if(e.k!==f.k||e.y!==f.y||e.h!==f.h||(!own(e)&&!words&&(e.x!==f.x||e.w!==f.w))||(!own(e)&&e.f!==f.f&&!(pg==='статья'&&/BUTTON|A\./.test(e.k)))||(!own(e)&&!words&&e.t!==f.t)) d.push([e.k,e.t,f.t,e.x,f.x,e.w,f.w,e.y,f.y,e.h,f.h,e.f===f.f]); });
   ok(pg+': меню совпадает с 1677'+tag,!d.length,d.slice(0,3)); const mid=pg==='список'?await p.evaluate(()=>{ const r=document.querySelector('[data-rb="sec"] .ic-rbar-sort-label').getBoundingClientRect(); return [r.left-14,r.top-2,r.right+14,r.bottom+2]; }):null;
   if(pg!=='статья'){ const bot=await p.evaluate(()=>{ const e=document.querySelector('#ic-rbar .ic-rbar-row')||document.querySelector('#ic-booktabs'); return e.getBoundingClientRect().bottom; }); px.push([pg+tag,s1,s2,Math.floor(bot),mid]); } }
  // --- «Буква» ---
  await go('#/ripa1603/list'); const cells=await p.evaluate(()=>[...document.querySelectorAll('#ic-rbar .ic-rbar-row > *')].map(e=>Math.round(e.getBoundingClientRect().width))); ok('три ячейки'+tag,cells.length===3,cells);
  ok('кнопка «Буква»'+tag,(await p.textContent('[data-rb="sec"]')).trim()===MID[L]);
  await p.click('[data-rb="sec"]'); await W(700); let sh=await p.evaluate(()=>[...document.querySelectorAll('#ic-r3-letters [data-sec]')].map(e=>e.textContent)); ok('шторка: 20 букв книги'+tag,sh.join()===letters.join()&&sh.length===20,sh);
  if(L==='ru') await p.screenshot({path:path.join(OUT,w+'-letters.png')});
  const at=async g=>p.evaluate(g=>{ const s=document.querySelector('.ic-rp-sec[data-sec="'+g+'"]'); if(!s) return null; const r=document.querySelector('#ic-rbar').getBoundingClientRect(); return {top:Math.round(s.getBoundingClientRect().top-Math.max(r.bottom,0)),h:s.querySelector('h2').textContent,y:Math.round(scrollY)}; },g);
  await p.click('#ic-r3-letters [data-sec="P"]'); await W(1100); let a=await at('P'); ok('«P» — список прокручен к букве'+tag,a&&a.y>1000&&a.top>=-6&&a.top<60&&/^P/.test(a.h),a);
  await p.click('[data-rb="sort"]'); await W(600); await p.click('#ic-ripa-sort [data-sort-opt="ru"]'); await W(700); await p.click('[data-rb="sec"]'); await W(700); await p.click('#ic-r3-letters [data-sec="S"]'); await W(1100); a=await at('S');
  ok('другой порядок: возвращён «Как в книге», список у «S»'+tag,a&&a.y>1000&&a.top>=-6&&a.top<60&&!(await p.evaluate(()=>document.querySelector('[data-rb="sort"]').classList.contains('ic-rbar-on'))),a);
  await p.evaluate(()=>{ const i=document.querySelector('.ic-rbar-findcell input'); i.value='amor'; i.dispatchEvent(new Event('input',{bubbles:true})); }); await W(500); const cnt=await p.evaluate(()=>document.querySelectorAll('.ic-rp-list .ic-row-item').length); await p.evaluate(()=>document.querySelector('[data-rb="sec"]').click()); await W(700); await p.evaluate(()=>document.querySelector('#ic-r3-letters [data-sec="F"]').click()); await W(1100); a=await at('F');
  ok('поиск очищен, список у «F»'+tag,cnt>0&&cnt<664&&a&&a.top>=-6&&a.top<60&&await p.evaluate(()=>document.querySelectorAll('.ic-rp-list .ic-row-item').length===664&&!document.querySelector('.ic-rbar-findcell input').value),[cnt,a]);
  // --- статья: блок «Мотивы» ---
  await go('#/ripa1603/r184',1500); let m=await p.evaluate(()=>({h:[...document.querySelectorAll('.ic-rp .ic-sec > h3')].map(x=>x.textContent),t:[...document.querySelectorAll('.ic-mot-sec .ic-mot-tag')].map(x=>x.getAttribute('href'))})); ok('r184: блок «Мотивы» между описанием и переводом'+tag,m.h[1]===({ru:'Мотивы',en:'Motifs',fr:'Motifs'})[L]&&m.t.length===items.find(i=>i.id==='r184').motifs.length&&m.t.every(h=>/^#\/motifs\/ripa1603\//.test(h)),m);
  // --- «Мотивы»: три книги, туда и назад ---
  await go('#/motifs/all/wreath',2500); m=await p.evaluate(()=>({n:document.querySelectorAll('.ic-gal-item').length,s:[...new Set([...document.querySelectorAll('.ic-gal-item')].map(a=>a.dataset.slug))],noimg:[...document.querySelectorAll('.ic-gal-item[data-slug="ripa1603"]')].filter(a=>!a.querySelector('img')).length,c:document.querySelector('.ic-mot-count').textContent})); ok('мотив «Венок»: гравюры трёх книг, у Рипы 1603 — все с картинкой'+tag,m.s.length===3&&!m.noimg&&m.c.startsWith(m.n+' '),m);
  await p.evaluate(()=>{ const a=document.querySelector('.ic-gal-item[data-slug="ripa1603"]'); a.scrollIntoView({block:'center'}); }); await W(500); const y0=await p.evaluate(()=>scrollY); await p.evaluate(()=>document.querySelector('.ic-gal-item[data-slug="ripa1603"]').click()); await W(1800); m=await p.evaluate(()=>({h:location.hash,cap:(document.querySelector('.ic-rp-mcap')||{}).textContent})); ok('из мотива в статью Рипы 1603, подпись «N из M»'+tag,/^#\/ripa1603\/r\d+\?from=motif:all:wreath$/.test(m.h)&&/\d+/.test(m.cap||''),m);
  await p.evaluate(()=>document.querySelector('.ic-bt-back').click()); await W(1500); m=await p.evaluate(()=>[location.hash,scrollY]); ok('назад — в мотив, на то же место'+tag,m[0]==='#/motifs/all/wreath'&&Math.abs(m[1]-y0)<=60,[m,y0]);
  // --- поиск «стул» ---
  await go('#/motifs',1800); await p.evaluate(()=>document.querySelector('.ic-pane[data-pane="motifs"] .ic-mot-loupe, .ic-mot-rwrap .ic-mot-loupe').click()); await W(500); await p.evaluate(()=>{ const i=document.querySelector('.ic-mot-findin'); i.value='стул'; i.dispatchEvent(new Event('input',{bubbles:true})); }); await W(700); m=await p.evaluate(()=>[...document.querySelectorAll('.ic-pane[data-pane="motifs"] .ic-mot-tile')].map(a=>a.dataset.id+' '+a.textContent)); ok('поиск «стул» находит chair'+tag,m.some(x=>/^chair /.test(x)),m);
  await c.close(); }
 // все статьи: метки мотивов ведут на непустые страницы; без гравюр нигде — метки нет
 { const p=await (await br.newContext({viewport:{width:1180,height:820}})).newPage(); await p.goto(BASE+'#/motifs/all/wreath'); await W(2500);
   for(const id of ['r231','r8','r399']){ await p.evaluate(x=>{ location.hash='#/ripa1603/'+x; },id); await W(1500); const t=await p.evaluate(()=>[...document.querySelectorAll('.ic-mot-sec .ic-mot-tag')].map(a=>a.getAttribute('href'))); ok(id+' (без гравюры): блок «Мотивы» есть',t.length>0,t.length); for(const h of t.filter(h=>/\/all\//.test(h)).slice(0,2).concat(t.slice(0,1))){ await p.evaluate(x=>{ location.hash=x; },h); await W(1300); const k=await p.evaluate(()=>document.querySelectorAll('.ic-gal-item').length); ok(id+' '+h+' — не пусто',k>0,k); } } }
 const r=JSON.parse(cp.execFileSync('python3',['-c',`
import json,sys
from PIL import Image,ImageChops,ImageDraw
o=[]
for t,a,b,bot,mid in json.load(open(sys.argv[1])):
    A=Image.open(a).convert('RGB');B=Image.open(b).convert('RGB');A=A.crop((0,0,A.width,bot));B=B.crop((0,0,B.width,bot))
    if mid:
        for i in(A,B): ImageDraw.Draw(i).rectangle(mid,fill=0)
    o.append([t,sum(1 for p in ImageChops.difference(A,B).convert('L').getdata() if p>8)])
print(json.dumps(o))`,(fs.writeFileSync(path.join(OUT,'px.json'),JSON.stringify(px)),path.join(OUT,'px.json'))]).toString()); for(const [t,v] of r) ok('пиксели меню = 1677: '+t,v===0,v+' px');
 ok('консоль без ошибок',!errs.length,errs.slice(0,4)); await br.close(); console.log('passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
