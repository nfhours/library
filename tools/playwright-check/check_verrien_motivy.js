// Веррьен в «Мотивах»: node check_verrien_motivy.js [адрес] [webkit|chromium] [ширина]
const pw=require('playwright'),fs=require('fs'),path=require('path');
const B=process.argv[2]||'http://localhost:8977/',E=process.argv[3]||'webkit',W=+(process.argv[4]||390),phone=W<600;
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('НЕТ',E,W,m,x===undefined?'':JSON.stringify(x));}};
(async()=>{const br=await pw[E].launch();
const c=await br.newContext({viewport:{width:W,height:phone?844:900},...(phone?{hasTouch:true,...(E==='webkit'?{isMobile:true}:{})}:{})});const p=await c.newPage();
p.on('pageerror',e=>ok(false,'ошибка страницы',e.message));
const J=u=>p.evaluate(async u=>(await fetch(u)).json(),u);
const sel='.ic-mot-grid .ic-gal-item',T={ru:['Веррьен (1685)','Эмблемы, с.\u00a0','Аллегории, с.\u00a0','Гербы, с.\u00a0',' из ','Мотивы'],en:['Verrien (1685)','Emblems, p.\u00a0','Allegories, p.\u00a0','Arms, p.\u00a0',' of ','Motifs'],fr:['Verrien (1685)','Emblèmes, p.\u00a0','Allégories, p.\u00a0','Armes, p.\u00a0',' sur ','Motifs']};
await p.goto(B);const bind=(await J('books/_motifs/motifs_verrien.json')).bindings,set=(await J('books/_motifs/setka.json')).books,lion=bind.lion,N=lion.length;
ok(Object.keys(set).pop()==='verrien','Веррьен последний в указателе');
const cur='.ic-cam-item:not([inert]) ',cap=()=>p.evaluate(()=>{const e=[...document.querySelectorAll('.ic-kl-mcap')].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.left>=0&&r.right<=innerWidth;});return e?e.textContent:'';});
const waitId=id=>p.waitForFunction(id=>location.hash.includes('/verrien/'+id),id,{timeout:8000});
for(const L of ['ru','en','fr']){const t=T[L];
 await p.evaluate(l=>{for(const k of Object.keys(localStorage))if(/lang/i.test(k))localStorage.setItem(k,l);},L);
 await p.goto('about:blank');await p.goto(B+'#/motifs/verrien/lion');await p.waitForSelector(sel);
 const b=p.locator('.ic-lang button,[data-lang]').filter({hasText:new RegExp('^'+L+'$','i')});for(let i=0;i<await b.count();i++)if(await b.nth(i).isVisible()){await b.nth(i).click();break;}
 await p.waitForFunction(x=>{const e=document.querySelector('.ic-mot-grid .ic-gal-pg');return e&&e.textContent.startsWith(x);},t[1],{timeout:6000}).catch(()=>{});
 const g=await p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>({id:e.dataset.id,pg:e.querySelector('.ic-gal-pg').textContent})),sel);
 ok(g.map(x=>x.id).join()===lion.join(),L+' все львы в порядке книги',g.length);
 ok(g.every(x=>x.pg.startsWith(t[x.id[1]])&&/\u00a0\d+$/.test(x.pg)),L+' место: раздел и страница, не разрывается',g.find(x=>!x.pg.startsWith(t[x.id[1]])));
 ok((await p.textContent('.ic-mot-count')).includes(t[0]),L+' имя книги');
 await p.goto(B+'#/motifs/all/lion');await p.waitForTimeout(700);
 const many=await p.evaluate(s=>{const a=[...document.querySelectorAll(s)];return{o:[...new Set(a.map(e=>e.dataset.slug))],l:a.length?a[a.length-1].querySelector('.ic-gal-pg').textContent:''};},sel);
 ok(many.o.pop()==='verrien'&&many.o.length>1&&many.l.startsWith(t[0]+', '+t[3]),L+' среди всех книг последний, с именем',many);
}
const back=async()=>{await p.goto('about:blank');await p.goto(B+'#/motifs/verrien/lion');await p.waitForSelector(sel);await p.waitForTimeout(300);};
const last=k=>lion.filter(i=>i[1]===k);
for(const id of [last('1')[3],last('2')[1],last('3')[0]]){
 await back();const card=p.locator(`.ic-mot-grid [data-id="${id}"]`);await card.scrollIntoViewIfNeeded();await p.waitForTimeout(400);
 const im=await card.locator('img').evaluate(async e=>{await e.decode().catch(()=>{});const r=e.getBoundingClientRect(),q=e.parentNode.getBoundingClientRect();return{w:e.naturalWidth,fit:getComputedStyle(e).objectFit,in:r.left>=q.left&&r.right<=q.right+.5&&r.top>=q.top&&r.bottom<=q.bottom+.5};});
 ok(im.w>0&&im.fit==='contain'&&im.in,id+' в карточке целиком',im);
 await p.evaluate(()=>addEventListener('click',()=>{window.__y=scrollY;},{capture:true,once:true}));await card.click();await waitId(id);
 // рамка полёта той же формы, что картинка
 const F=await p.waitForFunction(()=>{const f=document.querySelector('.ic-fly-pic'),i=f&&f.querySelector('img');return i&&i.naturalWidth?[f.offsetWidth/f.offsetHeight,i.naturalWidth/i.naturalHeight]:0;},null,{timeout:1500}).then(h=>h.jsonValue(),()=>0);
 ok(F&&Math.abs(F[0]-F[1])<.03,id+' вырастает из карточки без искажения',F);
 await p.waitForTimeout(1000);const k=lion.indexOf(id);ok((await cap()).endsWith((k+1)+' из '+N)||/ (of|sur) /.test(await cap()),id+' место в мотиве',await cap());
 const tags=await p.evaluate(s=>[...document.querySelector(s+'.ic-kl-mot').querySelectorAll('.ic-mot-tag')].length,cur);
 const own=Object.values(bind).filter(a=>a.includes(id)).length;ok(tags===own,id+' мотивов внизу статьи',[tags,own]);
 await p.evaluate(()=>scrollTo(0,1e6));await p.waitForTimeout(500);
 const cov=await p.evaluate(()=>{const e=[...document.querySelectorAll('.ic-kl-mcap')].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.left>=0&&r.right<=innerWidth;});const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/2,r.bottom-2);return{b:r.bottom,ok:e===q||e.contains(q)||!!q&&q.contains(e),by:q&&q.className};});
 ok(cov.ok,id+' подпись внизу не закрыта меню',cov);
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);const h0=await p.evaluate(s=>{const e=document.querySelector(s+'h1'),q=document.querySelector(s+'.vr-st');const r=e.getBoundingClientRect();
   window.__h=[];(function f(){const o=document.querySelector('.ic-fly-old h1'),g=document.querySelector('.ic-fly-old .vr-st');if(o)__h.push([o.getBoundingClientRect().top,getComputedStyle(g).textAlign]);if(__h.length<400)requestAnimationFrame(f);})();return r.top;},cur);
 await p.goBack();await p.waitForSelector(sel);await p.waitForTimeout(1100);
 const H=await p.evaluate(()=>__h);ok(H.length>3&&H.every(x=>Math.abs(x[0]-h0)<2&&x[1]==='center'),id+' тающая статья стоит на месте',[h0,H.length,H[0],H[H.length-1]]);ok(await p.evaluate(()=>!document.documentElement.classList.contains('vr-on')),id+' стили книги сняты');

 const [y,y2]=await p.evaluate(()=>[window.__y,scrollY]);ok(Math.abs(y-y2)<3,id+' возврат на то же место',[y,y2]);ok(!(await p.$('.ic-fly-pic,.ic-fly-old')),id+' слои полёта убраны');
}
// листание через границы разделов: последний лев эмблем, аллегорий
for(const k of ['1','2']){const id=last(k).pop(),nx=lion[lion.indexOf(id)+1];await back();await p.locator(`.ic-mot-grid [data-id="${id}"]`).click();await waitId(id);await p.waitForTimeout(1100);
 const b=p.locator('[data-rb=next]:visible,[data-k=next]:visible,.ic-kl-menu button:visible,.ic-rbar button:visible').last();await b.click();
 await waitId(nx).then(()=>ok(true),()=>ok(false,'дальше через границу раздела '+id+' → '+nx));await p.waitForTimeout(900);ok(/motif:/.test(p.url()),'адрес помнит мотив',p.url());
 const q=await cap();ok(q.includes(' '+(lion.indexOf(nx)+1)+' '),'счёт после границы',q);
 await p.keyboard.press('ArrowLeft').catch(()=>{});
}
// монограммы не тронуты
await p.goto('about:blank');await p.goto(B+'#/verrien/m');await p.waitForSelector('.vr-mg');ok(!(await p.$('.vr-mg .ic-kl-mot')),'у монограмм мотивов нет');
// без мотива: блок не показан
await p.goto('about:blank');await p.goto(B+'#/verrien/v1-49-8');await p.waitForSelector(cur+'.ic-kl-mot',{state:'attached'});await p.waitForTimeout(1200);ok(await p.evaluate(s=>document.querySelector(s+'.ic-kl-mot').hidden,cur),'v1-49-8 без блока «Мотивы»');
await br.close();console.log(E,W,'проверок',n,'не прошло',bad);process.exit(bad?1:0);})().catch(e=>{console.log('ОБРЫВ',E,W,e.message.slice(0,400));process.exit(2);});
