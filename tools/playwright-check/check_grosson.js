/* Гроссон (books/grosson) в общем каркасе. В меню «Находки» и «О книге» (40 вещей, books/grosson/finds.json); «Таблицы» открываются из конца ленты; «Предметы», «Текст» — по прямым адресам.
 * Блок finds: 40 плиток и картинок, высота ленты не меняется при загрузке, три входа в конце («Монеты», «Надписи», «Все таблицы»), лупа ведёт в вещь, путь, полный текст знак в знак с entries.json, примечания, «Предыдущая»/«Следующая», возврат на место, RU/EN/FR, ширина, просмотр гравюры.
 * Блок page: кнопка «‹ 17 из 40 ›» (размер, место, не гаснет при переходе, спрятана при гравюре, лупе), листание пальцем (события касания собраны вручную) и клавишами,
 *   по кругу, «Назад» в ленту на место; прокрутка 20 раз, край экрана, два пальца, выделение — не листают.
 * 390×844 и 1180×820: обложка и плитки; «Таблицы» (шторка «Часть», плитки без пустых полей); «Предметы» (249 строк, поиск по списку, открытие и «назад» на то же место);
 * лупа находит предмет и абзац предисловия (переход + подсветка); шторка предмета одинакова на обоих размерах, заголовок «Таблица N, № M» + название; note и flag на RU/EN/FR;
 * «Как в книге»; нет зелёного; язык по умолчанию как у Картари; смена языка в «Тексте»; консоль чиста.
 * BASE=http://localhost:8975/index.html node check_grosson.js   (части для параллельного запуска: SIZE=390|1180, PART=finds|rest|page) */
const { webkit } = require('playwright'); const BASE=process.env.BASE||'http://localhost:8975/index.html'; const W=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs'), BK=require('path').join(__dirname,'../../books/grosson/');
let bad=0,n=0; const ok=(a,c,x)=>{ n++; if(!c) bad++; if(!c||process.env.V) console.log((c?'ok  ':'FAIL ')+a+(x!==undefined?' '+x:'')); };
const errs=[];
const info=p=>p.evaluate(()=>({hash:location.hash,h1:(document.querySelector('h1')||{}).textContent||'',tabs:[...document.querySelectorAll('.ic-bt-tabs a')].map(a=>a.textContent.trim()+(a.classList.contains('on')?'*':'')).join('|'),
  items:document.querySelectorAll('.ic-gal-item').length,heads:document.querySelectorAll('.ic-gro-grid .ic-pl-h').length,rows:document.querySelectorAll('.ic-row-item').length,tiles:document.querySelectorAll('.ic-home-tile').length,paras:document.querySelectorAll('.ic-ch-body [data-n]').length,
  marks:document.querySelectorAll('mark.ic-ch-mark').length,sw:document.scrollingElement.scrollWidth,cw:document.scrollingElement.clientWidth,y:Math.round(scrollY),loupe:!!document.querySelector('[data-rb="booksearch"]')}));
const greenCount=p=>p.evaluate(()=>{ const bad=[]; document.querySelectorAll('.ic-hotspot, .ic-hotspot span, .ic-obj-dot, .ic-gro-seg *, .ic-rbar *, #ic-gro-obj *, .ic-gro-note').forEach(e=>{ const cs=getComputedStyle(e); [cs.color,cs.backgroundColor,cs.borderTopColor].forEach(c=>{ const m=/rgba?\((\d+), (\d+), (\d+)/.exec(c); if(m&&+m[2]>+m[1]+20&&+m[2]>+m[3]+20) bad.push(c); }); }); return bad.length; });
// ---- «Находки», страница вещи, «О книге» ----
const FD=JSON.parse(fs.readFileSync(BK+'finds.json')).items, EN={}; JSON.parse(fs.readFileSync(BK+'entries.json')).items.forEach(x=>EN[x.id]=x); const nz=x=>String(x).replace(/\s+/g,' ').trim();
async function finds(br,[w,h]){
 const tag=w+' находки: ', open=async()=>{ const ctx=await br.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600}), p=await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errs.push(tag+e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/access control|cancelled/i.test(m.text())) errs.push(tag+m.text().slice(0,140)); });
  const hash=async(hh,sel)=>{ await p.evaluate(h=>{location.hash=h;},hh); await p.waitForFunction(([h,s])=>location.hash===h&&document.querySelector(s),[hh,sel]); await W(sel==='.ic-gf-item h1'?650:900); };
  return {ctx,p,hash,wide:()=>p.evaluate(()=>document.scrollingElement.scrollWidth<=document.scrollingElement.clientWidth)}; };
 ok(tag+'в данных 40 вещей, у всех ru/en/fr, без длинных тире',FD.length===40&&new Set(FD.map(x=>x.slug)).size===40&&FD.every(x=>EN[x.id]&&['ru','en','fr'].every(l=>x.name[l]&&x.line[l]&&x.meta[l]&&x.path.length>1&&x.path.every(s=>s.step[l]&&s.text[l])))&&!/[—–!]/.test(JSON.stringify(FD)));
 await Promise.all(['ru','en','fr'].map(async L=>{ const {ctx,p,hash,wide}=await open();
  await p.goto(BASE+'?lang='+L+'&f'+w+'#/grosson/finds'); await p.waitForSelector('.ic-gf-card'); await W(1200);
  const H0=await p.evaluate(()=>[document.documentElement.scrollHeight,[...document.querySelectorAll('.ic-gf-card img')].filter(i=>i.loading!=='lazy').length]);
  await p.evaluate(async()=>{ for(let y=0;y<document.documentElement.scrollHeight;y+=600){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,60)); } }); await p.waitForFunction(()=>[...document.querySelectorAll('.ic-gf-card img')].every(i=>i.complete&&i.naturalWidth)).catch(()=>{});
  const H1=await p.evaluate(()=>document.documentElement.scrollHeight); ok(tag+L+' лента не прыгает: высота та же после загрузки картинок, сразу грузятся только первые 6',H0[0]===H1&&H0[1]===6,H0+' '+H1);
  const f=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.ic-bt-tabs a')].map(a=>a.textContent.trim()+(a.classList.contains('on')?'*':'')).join('|'),cols:document.querySelectorAll('.ic-gf-feed > div').length,cards:[...document.querySelectorAll('.ic-gf-card')].map(a=>({s:a.dataset.slug,href:a.getAttribute('href'),n:a.querySelector('b').textContent,l:a.querySelector('span').textContent,ok:a.querySelector('img').complete&&a.querySelector('img').naturalWidth>0})),rest:[(document.querySelector('.ic-gf-resth')||{}).textContent,...[...document.querySelectorAll('.ic-gf-rest .ic-home-tile')].map(a=>a.querySelector('b').textContent+' '+a.getAttribute('href'))].join('|'),low:Math.max(...[...document.querySelectorAll('.ic-gf-feed > div')].map(d=>d.lastElementChild.getBoundingClientRect().bottom))<=document.querySelector('.ic-gf-resth').getBoundingClientRect().top}));
  ok(tag+L+' меню',f.tabs==={ru:'Находки*|О книге',en:'Finds*|About',fr:'Trouvailles*|Le livre'}[L],f.tabs);
  const RT={ru:['Остальное в книге','Монеты и медали','Надписи','Все таблицы'],en:['The rest of the book','Coins and medals','Inscriptions','All plates'],fr:['Le reste du livre','Monnaies et médailles','Inscriptions','Toutes les planches']}[L]; ok(tag+L+' конец ленты: заголовок и три входа',f.low&&f.rest===RT[0]+['1','5','all'].map((k,i)=>'|'+RT[i+1]+' #/grosson/plates/'+k).join(''),f.rest);
  ok(tag+L+' 40 плиток, картинки загружены, ссылки, имена и строки из данных',f.cards.length===40&&FD.every(x=>{const c=f.cards.find(c=>c.s===x.slug);return c&&c.ok&&c.href==='#/grosson/finds/'+x.slug&&c.n===x.name[L]&&c.l===x.line[L];}),JSON.stringify(f.cards.filter(c=>!c.ok)));
  ok(tag+L+' колонок '+(w<600?2:3),f.cols===(w<600?2:3)); ok(tag+L+' лента по ширине',await wide());
  for(const x of FD){ await hash('#/grosson/finds/'+x.slug,'.ic-gf-item h1');
   const v=await p.evaluate(()=>{const q=s=>document.querySelector(s),i=q('.ic-gf-img img'),t=q('.ic-gf-txt');return {h1:q('.ic-gf h1').textContent,m:q('.ic-gf-meta').textContent,path:[...document.querySelectorAll('.ic-gf-path li')].map(l=>[l.querySelector('b').textContent,l.querySelector('span').textContent]),txt:[...document.querySelectorAll('.ic-gf-orig > p')].map(e=>e.textContent),notes:[...t.querySelectorAll('.ic-gro-note')].map(e=>e.textContent),img:i.complete&&i.naturalWidth>0,cut:t.scrollHeight>t.clientHeight+20||(getComputedStyle(t).maskImage!=='none'&&t.scrollHeight>100),btn:[...document.querySelectorAll('.ic-gf-bt')].map(b=>b.getBoundingClientRect().height),y:scrollY};});
   const e=EN[x.id], src=L==='fr'?e.text_fr:e['text_'+L], nt=[e['note_'+L]||'',L==='ru'?e.flag||'':e['flag_'+L]||e.flag||''].filter(Boolean);
   ok(tag+L+' '+x.slug+': имя, meta, путь',v.h1===x.name[L]&&v.m===x.meta[L]&&JSON.stringify(v.path)===JSON.stringify(x.path.map(s=>[s.step[L],s.text[L]])),v.h1);
   ok(tag+L+' '+x.slug+': полный текст знак в знак',JSON.stringify(v.txt)===JSON.stringify(src),v.txt.length+'/'+src.length);
   ok(tag+L+' '+x.slug+': примечания',v.notes.length===nt.length&&nt.every((q,i)=>v.notes[i].endsWith(q)),JSON.stringify(v.notes).slice(0,120));
   ok(tag+L+' '+x.slug+': гравюра, свёрнуто, кнопка ≥ 44, верх страницы, ширина',v.img&&v.cut&&v.btn.length===1&&v.btn.every(b=>b>=44)&&v.y===0&&await wide(),JSON.stringify([v.img,v.cut,v.btn,v.y]));
   await p.click('.ic-gf-more'); const o=await p.evaluate(()=>{const t=document.querySelector('.ic-gf-txt');return {all:t.scrollHeight<=t.clientHeight+1&&getComputedStyle(t).maskImage==='none',more:!!document.querySelector('.ic-gf-more')};}); ok(tag+L+' '+x.slug+': «Читать полностью» открывает всё',o.all&&!o.more,JSON.stringify(o)); }
  await hash('#/grosson/about','.ic-gf-pref'); const ab=await p.evaluate(()=>[document.querySelectorAll('.ic-gf-p').length,document.querySelector('.ic-gf-pref').getBoundingClientRect().height]); ok(tag+L+' «О книге»: 4 абзаца, кнопка ≥ 44, ширина',ab[0]===4&&ab[1]>=44&&await wide(),ab.join());
  await p.tap('.ic-gf-pref'); await W(1300); ok(tag+L+' «Предисловие» ведёт в текст',/#\/grosson\/text$/.test(await p.evaluate(()=>location.hash))&&await p.evaluate(()=>document.querySelectorAll('.ic-ch-body [data-n]').length)===39);
  await p.tap('[data-rb="back"]'); await W(1100); ok(tag+L+' из предисловия назад в «О книге»',/#\/grosson\/about$/.test(await p.evaluate(()=>location.hash)));
  await ctx.close();
 }));
 const {ctx,p,hash,wide}=await open();
 // возврат на место: кнопкой меню, кнопкой браузера, после «Следующей»
 await p.goto(BASE+'?lang=ru&b'+w+'#/grosson/finds'); await p.waitForSelector('.ic-gf-card'); await W(1200);
 for(const [nm,mid,back,sl] of [['кнопка меню, конец',null,'menu','seandilla'],['кнопка меню, середина',null,'menu','drakon'],['браузер, середина',null,'hist','drakon'],['после «Следующей» и «Предыдущей»','step','menu','seandilla']]){
  await p.evaluate(s=>{window.dispatchEvent(new Event('touchstart'));document.querySelector('.ic-gf-card[data-slug="'+s+'"]').scrollIntoView({block:'center'});},sl); await W(500); const y0=await p.evaluate(()=>scrollY);
  await p.tap('.ic-gf-card[data-slug="'+sl+'"]'); await W(1200); const a=await p.evaluate(()=>[location.hash,scrollY]);
  if(mid){ await p.tap('.ic-gf-pager [data-d="1"]'); await W(1200); const s1=await p.evaluate(()=>[location.hash,scrollY]); await p.tap('.ic-gf-pager [data-d="-1"]'); await W(1200); await p.tap('.ic-gf-pager [data-d="-1"]'); await W(1200); const s2=await p.evaluate(()=>[location.hash,scrollY]); ok(tag+'«Следующая» и «Предыдущая»: по порядку, сверху',/voin$/.test(s1[0])&&s1[1]===0&&/klyuch$/.test(s2[0])&&s2[1]===0,JSON.stringify([s1,s2])); }
  if(back==='menu') await p.tap('[data-rb="back"]'); else await p.evaluate(()=>history.back()); await W(1500);
  const b=await p.evaluate(()=>[location.hash,scrollY]); ok(tag+'назад на то же место ('+nm+')',a[0]==='#/grosson/finds/'+sl&&a[1]===0&&b[0]==='#/grosson/finds'&&y0>200&&Math.abs(b[1]-y0)<=1,JSON.stringify([y0,a,b])); }
 // три входа в конце ленты: нужная часть, «Находки» выбраны, «Назад» — в конец ленты; прямой адрес и смена части в шторке
 const pl=()=>p.evaluate(()=>({h:location.hash,n:document.querySelectorAll('.ic-gal-item').length,heads:document.querySelectorAll('.ic-gro-grid .ic-pl-h').length,tab:[...document.querySelectorAll('.ic-bt-tabs a')].map(a=>a.textContent.trim()+(a.classList.contains('on')?'*':'')).join('|'),y:Math.round(scrollY),end:document.documentElement.scrollHeight-innerHeight,sw:document.scrollingElement.scrollWidth<=document.scrollingElement.clientWidth}));
 for(const [k,cnt,hd] of [['1',9,1],['5',11,1],['all',47,5]]){ await p.evaluate(()=>{window.dispatchEvent(new Event('touchstart'));window.scrollTo(0,1e6);}); await W(700); const y0=await p.evaluate(()=>scrollY);
  await p.tap('.ic-gf-rest [data-go="plates/'+k+'"]'); await W(1300); const a=await pl(); ok(tag+'вход plates/'+k+': '+cnt+' таблиц, меню, верх, ширина',a.h==='#/grosson/plates/'+k&&a.n===cnt&&a.heads===hd&&a.tab==='Находки*|О книге'&&a.y===0&&a.sw,JSON.stringify(a));
  if(k==='5'){ await p.tap('[data-rb="part"]'); await W(600); await p.tap('#ic-gro-part [data-f="3"]'); await W(900); const q=await pl(); ok(tag+'смена части в шторке меняет адрес',q.h==='#/grosson/plates/3'&&q.n===5,JSON.stringify(q)); }
  await p.tap('[data-rb="back"]'); await W(1500); const b=await pl(); ok(tag+'plates/'+k+': назад в конец ленты',b.h==='#/grosson/finds'&&Math.abs(b.y-y0)<=1&&y0>1000,JSON.stringify([y0,b.y,b.h])); }
 await p.goto(BASE+'?lang=ru&d'+w+'#/grosson/plates/5'); await p.waitForSelector('.ic-gal-item'); await W(1200); const d0=await pl(); await p.tap('[data-rb="back"]'); await W(1800); const d1=await pl(); ok(tag+'прямой адрес plates/5: 11 таблиц, назад в конец ленты',d0.n===11&&d1.h==='#/grosson/finds'&&Math.abs(d1.y-d1.end)<=2,JSON.stringify([d0,d1]));
 // лупа: предмет из «Находок» — его страница, прочий — карточка таблицы
 for(const x of [FD[Math.floor(FD.length/2)],FD.find(f=>f.slug==='krab')]){ await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(700); await p.fill('#ic-rb-sheet .ic-search',String(EN[x.id].title_ru||EN[x.id].ru||'').replace(/[«».,()\/;:]/g,' ').trim().split(/\s+/).slice(0,4).join(' ')); await W(1000);
  const g=await p.evaluate(id=>{const a=document.querySelector('#ic-rb-sheet a.ic-sr-a[data-id="'+id+'"]');if(!a)return null;a.click();return a.getAttribute('href');},x.id); await W(1500); const v=await p.evaluate(()=>[location.hash,!!document.querySelector('.ic-gf-item')]); ok(tag+'лупа ведёт в «Находки»: '+x.slug,g==='#/grosson/finds/'+x.slug&&v[0]===g&&v[1],JSON.stringify([g,v])); }
 // смена языка не сворачивает раскрытый текст; просмотр гравюры
 await hash('#/grosson/finds/milon','.ic-gf-more'); await p.tap('.ic-gf-more'); await p.evaluate(()=>{const l=document.querySelector('.ic-lang-b[data-lang="en"],#back-bar-lang [data-lang="en"]');l.click();}); await W(1300);
 ok(tag+'смена языка: текст остаётся раскрытым',await p.evaluate(()=>!document.querySelector('.ic-gf-cut')&&/^Milo/.test(document.querySelector('.ic-gf h1').textContent)));
 await p.evaluate(()=>window.scrollTo(0,0)); await W(400); await p.tap('.ic-gf-img'); await W(900); const sv=await p.evaluate(()=>{const i=document.querySelector('.ic-big-fig img');return i?[i.naturalWidth,Math.round(i.getBoundingClientRect().height)]:null;}); ok(tag+'гравюра открывается крупно',sv&&sv[0]>0&&sv[1]>300,JSON.stringify(sv)); if(process.env.OUT) await p.screenshot({path:process.env.OUT+'/prosmotr_'+w+'.png'});
 await p.tap('.ic-big-x'); await W(700); ok(tag+'просмотр закрывается, вещь на месте',await p.evaluate(()=>!document.querySelector('.ic-big')&&/finds\/milon$/.test(location.hash)));
 await p.evaluate(()=>{location.hash='#/grosson/finds/net-takoj';}); await W(1500); ok(tag+'незнакомый адрес ведёт в ленту',await p.evaluate(()=>location.hash==='#/grosson/finds'&&document.querySelectorAll('.ic-gf-card').length===40));
 await ctx.close();
}
async function paging(br,[w,h]){
 const tag=w+' листание: ', ctx=await br.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600}), p=await ctx.newPage(); p.setDefaultTimeout(20000);
 p.on('pageerror',e=>errs.push(tag+e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/access control|cancelled/i.test(m.text())) errs.push(tag+m.text().slice(0,140)); });
 const N=FD.length, S=FD.map(x=>x.slug), at=()=>p.evaluate(()=>location.hash.replace('#/grosson/finds/','')), pg=()=>p.evaluate(()=>{const e=document.querySelector('.ic-gf-pager');if(!e)return null;const c=getComputedStyle(e),r=e.getBoundingClientRect(),b=[...e.querySelectorAll('button')];return {t:e.querySelector('span').textContent,vis:c.visibility==='visible'&&+c.opacity===1,l:r.left,r:innerWidth-r.right,b:innerHeight-r.bottom,w:r.width,fs:parseFloat(getComputedStyle(e.querySelector('span')).fontSize),bt:b.map(x=>[x.getBoundingClientRect().width,x.getBoundingClientRect().height]),al:b.map(x=>x.getAttribute('aria-label'))};});
 // палец: pts — точки пути; f2 — второй палец; scroll — страница едет вместе с пальцем
 const drag=(pts,o={})=>p.evaluate(async([pts,o])=>{const el=document.elementFromPoint(Math.min(innerWidth-1,pts[0][0]),pts[0][1])||document.body;const ev=(n,t,c)=>{const e=new Event(n,{bubbles:true,cancelable:true});const mk=q=>({clientX:q[0],clientY:q[1],identifier:0,target:el});e.touches=t.map(mk);e.changedTouches=c.map(mk);el.dispatchEvent(e);};
  const two=q=>o.f2?[q,[q[0]+60,q[1]+60]]:[q];ev('touchstart',two(pts[0]),two(pts[0]));for(let i=1;i<pts.length;i++){if(o.scroll)scrollBy(0,pts[i-1][1]-pts[i][1]);ev('touchmove',two(pts[i]),two(pts[i]));await new Promise(r=>setTimeout(r,o.step||12));}ev('touchend',[],two(pts[pts.length-1]));},[pts,o]);
 const line=(x0,y0,x1,y1,n=8)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]), mx=w/2, L=line(mx+90,400,mx-70,412), R=line(mx-70,400,mx+90,408);
 const open=async s=>{ await p.goto(BASE+'?lang=ru&p'+w+Math.random()+'#/grosson/finds/'+s); await p.waitForSelector('.ic-gf-pager'); await W(900); };
 await open('minerva'); const i0=S.indexOf('minerva'); let v=await pg();
 ok(tag+'кнопка: число, по центру, не во всю ширину, размеры, подписи',v.t===(i0+1)+' из '+N&&v.vis&&Math.abs(v.l-v.r)<=1&&v.w<260&&v.b>=14&&v.b<=40&&v.fs>=17&&v.bt.every(x=>x[0]>=60&&x[1]>=52)&&v.al.join()==='Предыдущая вещь,Следующая вещь',JSON.stringify(v));
 ok(tag+'старого ряда кнопок нет',await p.evaluate(()=>!document.querySelector('.ic-gf-pn')));
 await p.tap('.ic-gf-more'); await p.evaluate(()=>scrollTo(0,1e6)); await W(700); ok(tag+'в конце страницы кнопка не закрывает текст',await p.evaluate(()=>{const a=document.querySelector('.ic-gf-txt').getBoundingClientRect().bottom,b=document.querySelector('.ic-gf-pager').getBoundingClientRect().top;return a<=b-4;}));
 // кнопка стоит на месте и не гаснет, пока меняется страница
 await p.evaluate(()=>{const e=document.querySelector('.ic-gf-pager');window.__e=e;window.__f=[];const t0=performance.now();(function k(){const q=document.querySelector('.ic-gf-pager'),r=q&&q.getBoundingClientRect(),w=document.querySelector('.ic-gf');window.__f.push([q===e?+getComputedStyle(q).opacity:0,r?Math.round(r.left)+','+Math.round(r.top):'',w?+getComputedStyle(w).opacity:0]);if(performance.now()-t0<1300)requestAnimationFrame(k);})();});
 await p.tap('.ic-gf-pager [data-d="1"]'); await W(1500); const fr=await p.evaluate(()=>window.__f);
 ok(tag+'при переходе кнопка не гаснет и не двигается, страница меняется',fr.length>10&&fr.every(x=>x[0]===1)&&new Set(fr.map(x=>x[1])).size===1&&fr.some(x=>x[2]<.2),JSON.stringify([fr.length,[...new Set(fr.map(x=>x[1]))]]));
 ok(tag+'кнопка: следующая, число, верх страницы',await at()===S[i0+1]&&(await pg()).t===(i0+2)+' из '+N&&await p.evaluate(()=>scrollY)===0); await p.tap('.ic-gf-pager [data-d="-1"]'); await W(900); ok(tag+'кнопка: предыдущая',await at()==='minerva');
 // палец
 await drag(L); await W(900); ok(tag+'палец влево — следующая',await at()===S[i0+1],await at()); await drag(R); await W(900); ok(tag+'палец вправо — предыдущая',await at()==='minerva',await at());
 await p.tap('.ic-gf-more'); await p.evaluate(()=>scrollTo(0,900)); await W(400); const ym=await p.evaluate(()=>scrollY); await drag(L); await W(1000); ok(tag+'из середины длинного текста: следующая, сверху',ym>400&&await at()===S[i0+1]&&await p.evaluate(()=>scrollY)===0,JSON.stringify([ym,await at()]));
 await open(S[N-1]); await drag(L); await W(900); ok(tag+'с последней на первую',await at()===S[0]&&(await pg()).t==='1 из '+N,await at()); await drag(R); await W(900); ok(tag+'с первой на последнюю',await at()===S[N-1]);
 // не листает
 await open('minerva'); await p.tap('.ic-gf-more'); await W(300); let y1=0; for(let i=0;i<20;i++){ const up=i%4<3, dx=[14,-22,35,-48,60,-75,8,-90][i%8]; await drag(up?line(mx-dx/2,640,mx+dx/2,260,10):line(mx-dx/2,260,mx+dx/2,640,10),{scroll:true,step:6}); y1=Math.max(y1,await p.evaluate(()=>scrollY)); } await W(500);
 ok(tag+'прокрутка вверх и вниз 20 раз не листает',await at()==='minerva'&&y1>600,await at()+' '+y1);
 await drag([[mx,600],[mx+4,560],[mx+10,500],[mx-60,490],[mx-160,485]]); await W(300); ok(tag+'сначала прокрутка, потом вбок — не листает',await at()==='minerva');
 await drag(line(10,400,220,404)); await drag(line(w-10,400,w-220,404)); await W(300); ok(tag+'от края экрана не листает',await at()==='minerva');
 await drag(L,{f2:true}); await W(300); ok(tag+'два пальца не листают',await at()==='minerva');
 await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('.ic-gf-path span'));const s=getSelection();s.removeAllRanges();s.addRange(r);}); await drag(L); await W(300); ok(tag+'при выделенном тексте не листает',await at()==='minerva'); await p.evaluate(()=>getSelection().removeAllRanges());
 // крупная гравюра, лупа
 const hid=async()=>!(await pg()).vis; await p.evaluate(()=>scrollTo(0,0)); await W(400); await p.tap('.ic-gf-img'); await W(800); await p.keyboard.press('ArrowRight'); await drag(L); await W(400); ok(tag+'крупная гравюра: кнопка под бумагой, не листает',await p.evaluate(()=>{const r=document.querySelector('.ic-gf-pager').getBoundingClientRect();return !!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('.ic-big')})&&await at()==='minerva'); await p.tap('.ic-big-x'); await W(700); ok(tag+'после гравюры кнопка на месте',(await pg()).vis);
 await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(900); await p.keyboard.press('ArrowRight'); await W(300); ok(tag+'лупа: кнопки не видно, стрелки не листают',await hid()&&await at()==='minerva'); await p.keyboard.press('Escape'); await W(800); ok(tag+'после лупы кнопка на месте',(await pg()).vis&&await at()==='minerva');
 // клавиши
 await p.keyboard.press('ArrowRight'); await W(900); const k1=await at(); await p.keyboard.press('ArrowLeft'); await W(900); ok(tag+'стрелки клавиатуры',k1===S[i0+1]&&await at()==='minerva',k1);
 // язык
 await p.evaluate(()=>{const e=document.querySelector('.ic-gf-pager');window.__f=[];const t0=performance.now();(function k(){const q=document.querySelector('.ic-gf-pager');window.__f.push(q===e&&+getComputedStyle(q).opacity===1);if(performance.now()-t0<1200)requestAnimationFrame(k);})();document.querySelector('#back-bar-lang [data-lang="en"],.ic-lang-b[data-lang="en"]').click();}); await W(1400); v=await pg();
 ok(tag+'смена языка: EN, кнопка не мигает',v.t===(i0+1)+' of '+N&&v.al[1]==='Next find'&&await p.evaluate(()=>window.__f.every(Boolean)),JSON.stringify(v.t)); await p.evaluate(()=>document.querySelector('.ic-lang-b[data-lang="fr"],#back-bar-lang [data-lang="fr"]').click()); await W(1300); ok(tag+'FR',(await pg()).t===(i0+1)+' sur '+N);
 // «Назад» после листания пальцем — в ленту на то же место; вне страницы вещи кнопки нет
 await p.goto(BASE+'?lang=ru&q'+w+'#/grosson/finds'); await p.waitForSelector('.ic-gf-card'); await W(1000); ok(tag+'в ленте кнопки нет',await pg()===null); await p.evaluate(()=>{window.dispatchEvent(new Event('touchstart'));document.querySelector('[data-slug="drakon"]').scrollIntoView({block:'center'});}); await W(500); const y0=await p.evaluate(()=>scrollY);
 await p.tap('.ic-gf-card[data-slug="drakon"]'); await W(1100); for(let i=0;i<3;i++){ await drag(L); await W(700); } const e3=await at(); await p.tap('[data-rb="back"]'); await W(1500); const b=await p.evaluate(()=>[location.hash,scrollY]); ok(tag+'«Назад» после трёх листаний: лента, то же место, кнопки нет',e3===S[S.indexOf('drakon')+3]&&b[0]==='#/grosson/finds'&&Math.abs(b[1]-y0)<=1&&await pg()===null,JSON.stringify([e3,y0,b]));
 await p.tap('.ic-gf-card[data-slug="drakon"]'); await W(1100); for(let i=0;i<3;i++) await p.tap('.ic-gf-pager [data-d="1"]'); await W(1300); ok(tag+'три быстрых нажатия — на три вещи вперёд',await at()===S[S.indexOf('drakon')+3]&&await p.evaluate(()=>document.querySelector('.ic-gf h1').textContent)===FD[S.indexOf('drakon')+3].name.ru,await at());
 await p.evaluate(()=>{location.hash='#/grosson/about';}); await W(1100); ok(tag+'в «О книге» кнопки нет',await pg()===null); await ctx.close();
}
const SZ=[[390,844],[1180,820]].filter(z=>!process.env.SIZE||+process.env.SIZE===z[0]), PT=process.env.PART||'';
(async()=>{ const br=await webkit.launch();
 await Promise.all([...(PT&&PT!=='rest'?[]:SZ).map(async([w,h])=>{   // оба размера сразу
  const ctx=await br.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600}), p=await ctx.newPage(); const tag=w+': '; let nav=0;
  p.on('pageerror',e=>errs.push(tag+e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/access control|cancelled|503|404/i.test(m.text())) errs.push(tag+m.text().slice(0,140)); });
  const go=async hh=>{ await p.goto(BASE+'?r='+(++nav)+hh); await W(2600); return info(p); };
  const setLang=l=>p.evaluate(l=>{ try{localStorage.setItem('ic-lang',l);}catch(e){} },l);
  const sheet=()=>p.evaluate(()=>{ const s=document.querySelector('#ic-gro-obj'); if(!s) return null; const pn=s.querySelector('.ic-rb-sheet-panel'), r=pn.getBoundingClientRect(), t=s.querySelector('.ic-rb-sheet-head-title'); return {open:s.classList.contains('ic-rb-sheet-open'),bg:getComputedStyle(pn).backgroundColor,left:Math.round(r.left),w:Math.round(r.width),ref:(t.querySelector('.ic-gro-ref')||{}).textContent,ttl:(t.querySelector('.ic-gro-ttl')||{}).textContent,refFs:t.querySelector('.ic-gro-ref')?parseFloat(getComputedStyle(t.querySelector('.ic-gro-ref')).fontSize):0,ttlFs:t.querySelector('.ic-gro-ttl')?parseFloat(getComputedStyle(t.querySelector('.ic-gro-ttl')).fontSize):0,inline:!!document.querySelector('.ic-obj-d[open]'),old:!!document.querySelector('.ic-sheet'),nv:[...s.querySelectorAll('.ic-gro-nv')].map(b=>Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height))}; });
  const closeSheet=async()=>{ await p.evaluate(()=>{ const s=document.querySelector('#ic-gro-obj .ic-rb-sheet-close'); if(s) s.click(); }); await W(500); };
  await p.goto(BASE+'#/cartari'); await W(2200); const lc=await p.evaluate(()=>document.querySelector('.ic-lang-b[aria-pressed="true"]')?.dataset.lang); await go('#/grosson'); const lg=await p.evaluate(()=>document.querySelector('.ic-lang-b[aria-pressed="true"]')?.dataset.lang);
  ok(tag+'язык по умолчанию как у Картари',lc===lg,lc+'/'+lg);
  await setLang('ru');
  // ---- обложка ----
  const cv=await go('#/grosson');
  const cov=await p.evaluate(()=>({tiles:[...document.querySelectorAll('.ic-home-tile b')].map(b=>b.textContent.trim()),hero:!!document.querySelector('.ic-home-fig img'),heroOk:(()=>{const i=document.querySelector('.ic-home-fig img'); return !!i&&i.naturalWidth>0;})(),blurb:(document.querySelector('.ic-home-blurb')||{}).textContent||'',author:(document.querySelector('.ic-home-author')||{}).textContent,ed:(document.querySelector('.ic-home-ed')||{}).textContent,tabs:[...document.querySelectorAll('.ic-bt-tabs a')].map(a=>a.textContent.trim())}));
  ok(tag+'обложка: титул, автор, издание, описание',cov.hero&&cov.heroOk&&/Гроссон/.test(cov.author)&&/1773/.test(cov.ed)&&cov.blurb.length>40,JSON.stringify([cov.hero,cov.heroOk,cov.author,cov.ed,cov.blurb.length]));
  ok(tag+'обложка: плитки-входы «Находки» и «О книге»; вкладки книги те же',cov.tiles.join()==='Находки,О книге'&&cov.tabs.join()==='Находки,О книге',JSON.stringify([cov.tiles,cov.tabs]));
  ok(tag+'обложка: адрес остаётся #/grosson, есть лупа',/#\/grosson$/.test(cv.hash)&&cv.loupe,cv.hash);
  for(const [i,exp] of [[0,'finds'],[1,'about']]){ await go('#/grosson'); await p.evaluate(i=>document.querySelectorAll('.ic-home-tile')[i].click(),i); await W(2200); ok(tag+'плитка '+i+' ведёт в '+exp,new RegExp('#/grosson/'+exp+'$').test(await p.evaluate(()=>location.hash))); }
  // ---- «Таблицы» ----
  const a=await go('#/grosson/plates'), b=await go('#/grosson/items'), c=await go('#/grosson/text');
  ok(tag+'«Таблицы»: 47 плиток, 5 частей; в меню выбраны «Находки»',a.tabs==='Находки*|О книге'&&a.items===47&&a.heads===5,JSON.stringify(a));
  ok(tag+'«Предметы»: 249 строк',b.tabs==='Находки|О книге'&&b.rows===249,JSON.stringify([b.tabs,b.rows]));
  ok(tag+'«Текст»: 39 абзацев, подсвечена «О книге»',c.tabs==='Находки|О книге*'&&c.paras===39,JSON.stringify([c.tabs,c.paras]));
  ok(tag+'три раздела различаются',new Set([a.h1,b.h1,c.h1]).size===3,[a.h1,b.h1,c.h1].join(' / '));
  ok(tag+'вкладки «Поиск» нет, лупа на всех разделах',!/Поиск/.test(a.tabs+b.tabs+c.tabs)&&a.loupe&&b.loupe&&c.loupe);
  ok(tag+'нет горизонтальной прокрутки',a.sw<=a.cw&&b.sw<=b.cw&&c.sw<=c.cw);
  await go('#/grosson/plates');
  const bars=await p.evaluate(()=>{ const r=document.querySelector('.ic-rbar'), t=document.getElementById('ic-booktabs'); const g=e=>e?[Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().width)]:null; return {rb:g(r),bt:g(t)}; });
  ok(tag+'полосы шапки во всю ширину',bars.rb&&bars.rb[0]===0&&bars.rb[1]===w&&bars.bt&&bars.bt[1]===w,JSON.stringify(bars));
  const lb0=await p.$eval('[data-rb="part"]',e=>e.textContent.trim()); ok(tag+'строка раздела показывает значение («Все части ▾»)',/Все части/.test(lb0)&&/▾/.test(lb0),lb0);
  const empt=await p.$$eval('.ic-gal-img',e=>Math.max(...e.map(g=>{ const r=g.getBoundingClientRect(),i=g.querySelector('img').getBoundingClientRect(); return 1-(i.height+6)/r.height; })));   // 6 px — рамка и отступ плитки (у очень узких вырезок они сами дают > 15%)
  ok(tag+'плитки без пустых полей > 15% высоты',empt<=0.15,empt.toFixed(3));
  await p.tap('[data-rb="part"]'); await W(600);
  const rows=await p.$$eval('#ic-gro-part [data-f]',e=>e.map(x=>x.textContent.trim()+(x.getAttribute('aria-pressed')==='true'?'*':''))); const rh=await p.$$eval('#ic-gro-part [data-f]',e=>e.map(x=>Math.round(x.getBoundingClientRect().height)));
  ok(tag+'шторка «Часть»: все + 5 частей, строки ≥ 44',rows.length===6&&rh.every(x=>x>=44),rows.join(' | '));
  await p.tap('#ic-gro-part [data-f="3"]'); await W(900); const s3=await info(p), lbl=await p.$eval('[data-rb="part"]',e=>e.textContent.trim());
  ok(tag+'часть III переключает сетку (5 таблиц, 1 заголовок), в строке — название части',s3.items===5&&s3.heads===1&&/Часть третья/.test(lbl)&&/▾/.test(lbl),JSON.stringify([s3.items,s3.heads,lbl]));
  await p.tap('[data-rb="part"]'); await W(600); await p.tap('#ic-gro-part [data-f="all"]'); await W(900); ok(tag+'«Все части»: 47 таблиц',(await info(p)).items===47);
  // ---- «Предметы» ----
  await go('#/grosson/items');
  const li=await p.evaluate(()=>{ const r=document.querySelector('.ic-row-item'); const ref=r.querySelector('.ic-gro-ref'), t=r.querySelector('.ic-tv-ru'); return {ref:ref.textContent,ttl:t.textContent,refFs:parseFloat(getComputedStyle(ref).fontSize),ttlFs:parseFloat(getComputedStyle(t).fontSize),h:Math.round(r.getBoundingClientRect().height),parts:document.querySelectorAll('.ic-rp-part').length,secs:document.querySelectorAll('.ic-rp-sec').length}; });
  ok(tag+'строка: сверху мелко «Таблица I, № 1», ниже крупно название',/^Таблица I, № 1$/.test(li.ref)&&li.ttl.length>2&&li.refFs<li.ttlFs&&li.h>=44,JSON.stringify(li));
  ok(tag+'список по порядку книги: 5 частей, 47 таблиц',li.parts===5&&li.secs===47,JSON.stringify([li.parts,li.secs]));
  await p.fill('.ic-rbar-findin','Диана'); await W(900); const f1=await info(p); const cnt=await p.$eval('.ic-rp-count',e=>e.textContent);
  ok(tag+'поиск по списку: строк меньше 249, «Найдено: N»',f1.rows>0&&f1.rows<249&&/Найдено: \d+/.test(cnt),f1.rows+' '+cnt);
  await p.fill('.ic-rbar-findin',''); await W(700); ok(tag+'очистка поиска возвращает 249',(await info(p)).rows===249);
  await p.evaluate(()=>window.dispatchEvent(new Event('touchstart')));
  await p.evaluate(()=>{ const r=document.querySelector('.ic-row-item[data-id="pl20-1"]')||document.querySelectorAll('.ic-row-item')[150]; window.scrollTo(0, r.getBoundingClientRect().top+scrollY-260); }); await W(500);
  const y0=(await info(p)).y; const rid=await p.evaluate(()=>{ const e=[...document.querySelectorAll('.ic-row-item')].find(x=>x.getBoundingClientRect().top>260); return e.getAttribute('data-id'); });
  await p.evaluate(id=>document.querySelector('.ic-row-item[data-id="'+id+'"]').click(),rid); await W(2700);
  const sh0=await sheet(); const hh=await info(p);
  ok(tag+'тап по строке открывает предмет (карточка таблицы + шторка)',/#\/grosson\/plate\/\d+/.test(hh.hash)&&sh0&&sh0.open,JSON.stringify([hh.hash,sh0&&sh0.ttl]));
  await closeSheet(); await p.evaluate(()=>document.querySelector('[data-rb="back"]').click()); await W(2500); const bk=await info(p);
  ok(tag+'«назад» возвращает в «Предметы» на то же место',/#\/grosson\/items/.test(bk.hash)&&Math.abs(bk.y-y0)<=30&&bk.rows===249,JSON.stringify([bk.hash,y0,bk.y]));
  // ---- шторка предмета (одинакова на обоих размерах) ----
  await go('#/grosson/plate/1');
  await p.evaluate(()=>document.querySelector('.ic-hotspot[data-id="pl1-4"]').click()); await W(900);
  const sh=await sheet();
  ok(tag+'шторка предмета: тёмная, открыта, не светлая панель и не раскрытая строка',sh.open&&sh.bg==='rgb(22, 19, 15)'&&!sh.old&&!sh.inline,JSON.stringify([sh.open,sh.bg,sh.old,sh.inline]));
  ok(tag+'заголовок: сверху мелко «Таблица I, № 4», ниже крупно название',sh.ref==='Таблица I, № 4'&&/Диана/.test(sh.ttl)&&sh.refFs<sh.ttlFs,JSON.stringify([sh.ref,sh.ttl,sh.refFs,sh.ttlFs]));
  ok(tag+'кнопки ‹ › ≥ 44',sh.nv.length===2&&sh.nv.every(x=>x.split('x').every(v=>+v>=44)),sh.nv.join(','));
  (global.shapes=global.shapes||{})[w]=[sh.left,sh.bg,sh.ref,sh.refFs,sh.ttlFs];
  await p.evaluate(()=>document.querySelector('#ic-gro-obj .ic-gro-nv[data-d="1"]').click()); await W(300);
  ok(tag+'› переключает на следующий предмет таблицы',(await sheet()).ref==='Таблица I, № 5');
  await closeSheet();
  // примечание и flag на трёх языках
  for(const [L,pat] of [['ru',/^Примечание/],['en',/^Note/],['fr',/^Note/]]){
   await setLang(L); await go('#/grosson/pl4-16'); await p.evaluate(()=>{});
   const nt=await p.evaluate(()=>[...document.querySelectorAll('#ic-gro-obj .ic-gro-note')].map(e=>{const r=e.getBoundingClientRect(); return {t:e.textContent,vis:r.width>0&&r.height>0,fs:parseFloat(getComputedStyle(e).fontSize)}; }));
   ok(tag+L+': note виден, мелко, с пометкой «Примечание/Note»',nt.length>=1&&nt.every(x=>x.vis&&x.fs<16&&pat.test(x.t)),JSON.stringify(nt).slice(0,160));
   await go('#/grosson/pl38-1'); const fl=await p.evaluate(()=>[...document.querySelectorAll('#ic-gro-obj .ic-gro-note')].map(e=>e.textContent));
   const frTxt=/l'outil|ascia = outil/.test(fl.join(' ')), ruTxt=/Толкование орудия/.test(fl.join(' ')), enTxt=/reading of the tool/.test(fl.join(' '));
   ok(tag+L+': flag выведен как примечание на языке интерфейса (pl38-1)',fl.length>=1&&(L==='ru'?ruTxt&&!frTxt:L==='en'?enTxt&&!frTxt:frTxt),fl.map(x=>x.slice(0,50)).join(' || '));
  }
  await setLang('ru');
  // [?] в легенде
  await go('#/grosson/pl37-1'); const qm=await p.evaluate(()=>document.querySelectorAll('#ic-gro-obj .ic-qm').length); ok(tag+'[?] в легенде — кружок-пояснение (pl37-1)',qm>=2,String(qm)); await closeSheet();
  // ---- карточка, «Как в книге», Пред./След. ----
  await go('#/grosson/plate/5');
  await p.evaluate(()=>document.querySelector('.ic-rbar-nv[data-nav="next"]').click()); await W(1800); const nx=await info(p);
  await p.evaluate(()=>document.querySelector('.ic-rbar-nv[data-nav="prev"]').click()); await W(1800); const pv=await info(p);
  ok(tag+'След. → таблица 6, Пред. → таблица 5',/plate\/6$/.test(nx.hash)&&/plate\/5$/.test(pv.hash),nx.hash+' '+pv.hash);
  await go('#/grosson/plate/1'); const first=await p.$eval('.ic-rbar-nv[data-nav="prev"]',e=>e.disabled); await go('#/grosson/plate/47'); const last=await p.$eval('.ic-rbar-nv[data-nav="next"]',e=>e.disabled); ok(tag+'на краях книги кнопки неактивны',first&&last);
  await go('#/grosson/plate/1');
  await p.evaluate(()=>document.querySelector('.ic-gro-seg .ic-chip[data-view="book"]').click()); await W(500);
  const bt=await p.evaluate(()=>({txt:document.querySelectorAll('.ic-book-text p').length,refs:document.querySelectorAll('.ic-numref').length,pressed:document.querySelector('.ic-gro-seg .ic-chip[data-view="book"]').getAttribute('aria-pressed')}));
  ok(tag+'«Как в книге»: сплошной текст с номерами-ссылками',bt.txt>=5&&bt.refs>=5&&bt.pressed==='true',JSON.stringify(bt));
  await p.evaluate(()=>document.querySelectorAll('.ic-numref')[2].click()); await W(800); const nsh=await sheet(); ok(tag+'номер в «Как в книге» открывает шторку предмета',nsh.open&&/№ 3$/.test(nsh.ref),JSON.stringify(nsh&&nsh.ref)); await closeSheet();
  await p.evaluate(()=>document.querySelector('.ic-gro-seg .ic-chip[data-view="list"]').click()); await W(400); ok(tag+'«Список предметов» возвращается',(await p.$$('.ic-obj')).length>=5);
  ok(tag+'на карточке нет зелёного',(await greenCount(p))===0);
  // ---- шторка предмета: вмещает всё содержимое, прокрутка внутри (pl38-1: длинный текст и примечание) ----
  await setLang('ru'); await go('#/grosson/pl38-1');
  const sc1=await p.evaluate(()=>{ const s=document.querySelector('#ic-gro-obj'), pn=s.querySelector('.ic-rb-sheet-panel'), b=s.querySelector('.ic-gro-ob-body'), r=pn.getBoundingClientRect(); const secs=[...b.querySelectorAll('.ic-sec h3')].map(x=>x.textContent); b.scrollTop=b.scrollHeight; const notes=[...b.querySelectorAll('.ic-gro-note')]; const ln=notes[notes.length-1], lr=ln&&ln.getBoundingClientRect(); return {ih:innerHeight,top:Math.round(r.top),bottom:Math.round(r.bottom),canScroll:b.scrollHeight>b.clientHeight,ovy:getComputedStyle(b).overflowY,secs:secs,notes:notes.length,noteVisible:lr?(lr.bottom<=r.bottom+1&&lr.top>=r.top):false,scrolledTo:b.scrollTop>0}; });
  ok(tag+'шторка предмета: до нижнего края экрана (не дальше 12 px)',sc1.bottom<=sc1.ih&&sc1.ih-sc1.bottom<=12,JSON.stringify([sc1.top,sc1.bottom,sc1.ih]));
  ok(tag+'шторка предмета: внутренняя прокрутка, «Сведения», «Перевод» и примечания доступны',sc1.canScroll&&sc1.ovy==='auto'&&sc1.secs.join()==='Сведения,Перевод'&&sc1.notes>=1&&sc1.noteVisible&&sc1.scrolledTo,JSON.stringify(sc1));
  const hd=await p.evaluate(()=>{ const s=document.querySelector('#ic-gro-obj'); const bs=[...s.querySelectorAll('.ic-rb-sheet-head button')]; return {n:bs.length,sz:bs.map(b=>Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height)),border:bs.map(b=>getComputedStyle(b).borderTopWidth),close:!!s.querySelector('.ic-gro-x')}; });
  ok(tag+'шапка шторки: ‹ › × — тонкие знаки без рамок, зоны 44 (как крестик лупы)',hd.n===3&&hd.sz.every(x=>x==='44x44')&&hd.border.every(x=>x==='0px')&&hd.close,JSON.stringify(hd));
  await p.evaluate(()=>document.querySelector('#ic-gro-obj .ic-gro-x').click()); await W(500); ok(tag+'«×» закрывает шторку',!(await sheet()).open);
  await p.evaluate(()=>document.querySelector('.ic-hotspot').click()); await W(600); await p.keyboard.press('Escape'); await W(500); ok(tag+'Esc закрывает шторку',!(await sheet()).open);
  // ---- карточка таблицы: без точек у строк списка ----
  await go('#/grosson/plate/1'); ok(tag+'в списке предметов таблицы нет красных точек',(await p.$$('.ic-obj-dot')).length===0);
  // ---- поиск: начало слова после любого небуквенного знака, ё/е, регистр; RU/EN/FR ----
  for(const L of ['ru','en','fr']){
   await setLang(L); await go('#/grosson/items'); const resI={}, resL={};
   for(const q of ['лев','бык','крест','Apollon','lion','ЛЕВ','Лев']){ await p.fill('.ic-rbar-findin',q); await W(450); resI[q]=await p.evaluate(()=>document.querySelectorAll('.ic-row-item').length); }
   await p.fill('.ic-rbar-findin',''); await W(300); await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(700);
   for(const q of ['лев','бык','крест','Apollon','lion']){ await p.fill('#ic-rb-sheet .ic-search',q); await W(700); resL[q]=await p.evaluate(()=>document.querySelectorAll('#ic-rb-sheet a.ic-sr-a').length); }
   ok(tag+L+': «Предметы» — «лев», «бык», «крест», «Apollon», «lion» находят предметы',Object.values(resI).every(x=>x>0),JSON.stringify(resI));
   ok(tag+L+': лупа — «лев», «бык», «крест», «Apollon», «lion» находят предметы',Object.values(resL).every(x=>x>0),JSON.stringify(resL));
  }
  await setLang('ru'); await go('#/grosson/items'); await p.fill('.ic-rbar-findin','лев'); await W(500);
  ok(tag+'слово после «/» и «(» находится: есть строки «Диана / лев» и «Диана (трезубец) / лев в кирасе»',(await p.evaluate(()=>{ const t=[...document.querySelectorAll('.ic-row-item .ic-tv-ru')].map(e=>e.textContent); return t.some(x=>x.indexOf(' / лев')>=0)&&t.some(x=>x.indexOf('(трезубец) / лев')>=0); })));
  // ---- «Найдено N» — только при запросе; часть в «Предметах» отдельно от «Таблиц» ----
  await go('#/grosson/plates'); await p.tap('[data-rb="part"]'); await W(500); await p.tap('#ic-gro-part [data-f="3"]'); await W(700);
  await go('#/grosson/items'); await p.fill('.ic-rbar-findin',''); await W(500); const lbI=await p.$eval('[data-rb="part"]',e=>e.textContent.trim()); ok(tag+'часть из «Таблиц» не переходит в «Предметы»',/Все части/.test(lbI)&&(await info(p)).rows===249,lbI);
  await p.tap('[data-rb="part"]'); await W(500); await p.tap('#ic-gro-part [data-f="2"]'); await W(700);
  const c1=await p.evaluate(()=>({rows:document.querySelectorAll('.ic-row-item').length,count:document.querySelector('.ic-rp-count').textContent}));
  ok(tag+'выбрана только часть: строки «Найдено» нет',c1.rows>0&&c1.rows<249&&c1.count==='',JSON.stringify(c1));
  await p.fill('.ic-rbar-findin','лев'); await W(500); const c2=await p.$eval('.ic-rp-count',e=>e.textContent); ok(tag+'введён запрос: «Найдено: N»',/Найдено: \d+/.test(c2),c2);
  await p.fill('.ic-rbar-findin','Диана'); await W(500); const emp=await p.evaluate(()=>(document.querySelector('.ic-empty')||{}).textContent||'');
  ok(tag+'в выбранной части нет совпадений: подсказка про «Все части»',/Все части/.test(emp),emp);
  await p.fill('.ic-rbar-findin',''); await W(400); ok(tag+'без запроса «Найдено» пусто',(await p.$eval('.ic-rp-count',e=>e.textContent))==='');
  // ---- заголовок группы: одно название таблицы ----
  await go('#/grosson/items'); const gh=await p.evaluate(()=>{ const h=document.querySelector('.ic-rp-sec h2'); return {t:h.textContent,gfr:!!h.querySelector('.ic-gfr'),spans:h.querySelectorAll('span').length}; });
  ok(tag+'заголовок группы: «Таблица I. Греческие монеты Массалии» один раз',gh.t==='Таблица I. Греческие монеты Массалии'&&!gh.gfr&&gh.spans===1,JSON.stringify(gh));
  // ---- обложка = обложка Рипы по стилю ----
  const cvs=async hh=>{ await p.goto(BASE+'?r='+(++nav)+hh); await W(2800); return p.evaluate(()=>{ const P=['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','color','backgroundColor','borderRadius','boxShadow','paddingTop','paddingBottom','paddingLeft','paddingRight','marginTop','marginBottom','textAlign','gap','display']; const o={}; [['.ic-wrap','wrap'],['.ic-kicker','kicker'],['.ic-title','title'],['.ic-home-author','author'],['.ic-home-ed span','ed'],['.ic-home-tiles','tiles'],['.ic-home-tile','tile'],['.ic-home-tile b','tb'],['.ic-home-tile span','ts'],['.ic-home-fig','fig'],['.ic-home-blurb','blurb']].forEach(([s,n])=>{ const e=document.querySelector(s); if(!e){o[n]=null;return;} const cs=getComputedStyle(e),x={}; P.forEach(k=>x[k]=cs[k]); o[n]=x; }); const t=document.querySelector('.ic-home-tile').getBoundingClientRect(); o.tileH=Math.round(t.height); o.tileX=[Math.round(t.left),Math.round(t.width)]; o.titleLines=Math.round(document.querySelector('.ic-title').getBoundingClientRect().height/parseFloat(getComputedStyle(document.querySelector('.ic-title')).lineHeight)); return o; }); };
  const cg=await cvs('#/grosson'), cr=await cvs('#/iconologie'); const diffs=[]; for(const k of Object.keys(cr)){ if(typeof cr[k]!=='object'||!cr[k]) continue; if(!cg[k]){ diffs.push(k+': нет'); continue; } for(const q of Object.keys(cr[k])) if(cg[k][q]!==cr[k][q]) diffs.push(k+'.'+q+': '+cg[k][q]+' ≠ '+cr[k][q]); }
  ok(tag+'обложка Гроссона и Рипы: те же шрифты, цвета, отступы, радиусы',diffs.length===0,diffs.slice(0,4).join(' | '));
  ok(tag+'обложка: плитки одинаковой высоты и ширины',cg.tileH===cr.tileH&&cg.tileX.join()===cr.tileX.join(),JSON.stringify([cg.tileH,cr.tileH,cg.tileX,cr.tileX]));
  ok(tag+'обложка: название не длиннее 3 строк',cg.titleLines<=3,String(cg.titleLines));
  // ---- лупа ----
  await go('#/grosson/items'); await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(700);
  await p.fill('#ic-rb-sheet .ic-search','ascia'); await W(900);
  const r1=await p.$$eval('#ic-rb-sheet a.ic-sr-a',e=>e.map(x=>x.getAttribute('data-kind')+':'+x.getAttribute('data-plate')));
  ok(tag+'лупа находит предметы по слову «ascia»',r1.length>0&&r1.some(x=>x.startsWith('e:')),r1.slice(0,4).join(','));
  await p.evaluate(()=>document.querySelector('#ic-rb-sheet a.ic-sr-a[data-kind="e"]').click()); await W(2800); const hl=await info(p), shl=await sheet();
  ok(tag+'результат ведёт в карточку, шторка предмета открыта, слово подсвечено',/#\/grosson\/plate\/\d+/.test(hl.hash)&&shl.open&&(await p.evaluate(()=>document.querySelectorAll('#ic-gro-obj mark.ic-ch-mark').length))>=1,JSON.stringify([hl.hash,shl&&shl.open]));
  await go('#/grosson/plates'); await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(700); await p.fill('#ic-rb-sheet .ic-search','цитадел'); await W(900);
  ok(tag+'лупа находит абзац предисловия',(await p.$$('#ic-rb-sheet a.ic-sr-a[data-kind="p"]')).length>0);
  await p.evaluate(()=>document.querySelector('#ic-rb-sheet a.ic-sr-a[data-kind="p"]').click()); await W(2800); const ph=await info(p);
  ok(tag+'переход в «Текст» с подсветкой слова',/grosson\/text/.test(ph.hash)&&ph.marks>=1,JSON.stringify([ph.hash,ph.marks]));
  await go('#/grosson/plates'); await p.evaluate(()=>document.querySelector('[data-rb="booksearch"]').click()); await W(700); await p.fill('#ic-rb-sheet .ic-search','Таблица XXXIX'); await W(900);
  ok(tag+'лупа находит таблицу',(await p.$$('#ic-rb-sheet a.ic-sr-a[data-kind="t"]')).length>0||(await p.$$('#ic-rb-sheet a.ic-sr-a')).length>0);
  // ---- языки ----
  for(const L of ['ru','en','fr']){
   await setLang(L); const g=await go('#/grosson/plates'), t0=await go('#/grosson/text'); const tl=await p.$eval('.ic-ch-body',e=>e.getAttribute('lang')); const it=await go('#/grosson/items'); const cc=await go('#/grosson/plate/1'); const cv2=await go('#/grosson');
   const exp={ru:'Таблицы',en:'Plates',fr:'Planches'}[L], expI={ru:'Предметы',en:'Objects',fr:'Objets'}[L];
   ok(tag+L+': «Таблицы» и «Предметы» на языке интерфейса',g.h1===exp&&it.h1===expI&&it.rows===249,[g.h1,it.h1].join('/'));
   ok(tag+L+': «Текст» 39 абзацев, lang='+L,t0.paras===39&&tl===L);
   ok(tag+L+': карточка и обложка открываются',cc.h1.length>3&&cv2.tiles===2,cc.h1);
  }
  // ---- смена языка в «Текст» — на то же место ----
  await setLang('ru'); await go('#/grosson/text'); await p.evaluate(()=>window.dispatchEvent(new Event('touchstart')));
  await p.evaluate(()=>{ const e=document.querySelector('.ic-ch-body [data-n="22"]'); window.scrollTo(0, e.getBoundingClientRect().top+scrollY-200); }); await W(600);
  const top=async()=>p.evaluate(()=>{ let edge=0; ['ic-stack'].forEach(id=>{const e=document.getElementById(id); if(e) edge=Math.max(edge,e.getBoundingClientRect().bottom);}); const rb=document.querySelector('.ic-rbar'); if(rb) edge=Math.max(edge,rb.getBoundingClientRect().bottom); const els=[...document.querySelectorAll('.ic-ch-body [data-n]')]; for(const e of els){ const r=e.getBoundingClientRect(); if(r.bottom>edge+1) return {n:e.dataset.n,dy:Math.round(r.top-edge)}; } return null; });
  const t0=await top(); await p.evaluate(()=>document.querySelector('.ic-lang-b[data-lang="en"]').click()); await W(2500); const t1=await top();
  await p.evaluate(()=>document.querySelector('.ic-lang-b[data-lang="fr"]').click()); await W(2500); const t2=await top();
  ok(tag+'смена языка в «Тексте» — тот же абзац на том же месте',t0&&t1&&t2&&t0.n===t1.n&&t1.n===t2.n&&Math.abs(t0.dy-t1.dy)<=6&&Math.abs(t1.dy-t2.dy)<=6,JSON.stringify([t0,t1,t2]));
  await go('#/grosson/text'); await setLang('ru'); await go('#/grosson/text'); const sc=await p.$('[data-rb="scan"]');
  if(sc){ await sc.tap(); await W(900); const svx=await p.evaluate(()=>({imgs:document.querySelectorAll('.ic-svx-feed img').length})); ok(tag+'«Скан» открывает страницы предисловия',svx.imgs===22,JSON.stringify(svx)); await p.evaluate(()=>{ const b=document.querySelector('.ic-svx-back'); if(b) b.click(); }); } else ok(tag+'кнопка «Скан» есть',false);
  await ctx.close();
 }),...(PT&&PT!=='finds'?[]:SZ).map(z=>finds(br,z)),...(PT&&PT!=='page'?[]:SZ).map(z=>paging(br,z))]);
 await br.close();
 const sh=global.shapes||{}; if(sh[390]||sh[1180]) if(!process.env.SIZE) ok('шторка предмета одинакова на 390 и 1180 (цвет, заголовок «Таблица I, № 4», пропорция кеглей)',sh[390]&&sh[1180]&&sh[390][1]===sh[1180][1]&&sh[390][2]===sh[1180][2]&&Math.abs(sh[390][3]/sh[390][4]-sh[1180][3]/sh[1180][4])<0.02,JSON.stringify(sh));
 ok('консоль без ошибок',errs.length===0,errs.slice(0,5).join(' | '));
 console.log(bad?('FAIL: '+bad+' из '+n):('OK ('+n+' проверок)')); process.exit(bad?1:0); })();
