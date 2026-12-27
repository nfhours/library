/* Номера страниц 19 статей Рипы 1603 (HANDOFF, «Рипа 1603: список, «Мотивы», гравюры»): список, порядок по страницам, статья, поиск, первый скан кнопки «Скан». WebKit.
 * Все прочие статьи и подписи гравюр — как в прежних данных OLD (по умолчанию метка backup-before-r3-nomera в ~/Projects/ripa-1603).
 * BASE=http://localhost:8993/index.html [SIZES=390,1440] [LANGS=ru,en,fr] node check_r3_nomera.js */
const pw=require('playwright'),{execFileSync}=require('child_process');const BASE=process.env.BASE||'http://localhost:8993/index.html',SZ=(process.env.SIZES||'390,1440').split(',').map(Number),LG=(process.env.LANGS||'ru,en,fr').split(',');
const WANT={r2:[2,27],r101:[73,98],r159:[110,135],r160:[111,136],r161:[111,136],r162:[111,136],r165:[120,141],r166:[120,141],r167:[120,141],r175:[130,151],r272:[189,210],r273:[189,210],r274:[189,210],r341:[239,260],r362:[284,305],r410:[335,356],r433:[354,375],r517:[419,440],r590:[468,489]};
const old=JSON.parse(execFileSync('git',['-C',process.env.HOME+'/Projects/ripa-1603','show',(process.env.OLD||'backup-before-r3-nomera')+':entries.json'],{maxBuffer:2**28})).items;const exp=x=>WANT[x.id]?WANT[x.id][0]:x.page;
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+a+(c?'':' '+JSON.stringify(x).slice(0,500)));};
(async()=>{const b=await pw.webkit.launch();for(const w of SZ)for(const l of LG){const T=l+' '+w+': ',p=await(await b.newContext({viewport:{width:w,height:w<600?664:900},hasTouch:w<600})).newPage(),er=[];p.on('pageerror',e=>{if(!/insecure/.test(e.message))er.push(e.message);});p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g/.test(m.text()+m.location().url))er.push(m.text());});
 await p.goto(BASE+'?lang='+l+'#/ripa1603/list');await p.waitForSelector('.ic-row-item',{timeout:40000});await p.waitForTimeout(500);
 const rows=()=>p.evaluate(()=>[...document.querySelectorAll('.ic-row-item')].map(r=>[r.dataset.id,r.querySelector('.ic-rp-pg').textContent.trim()]));
 let r=await rows();const E={};old.forEach(x=>E[x.id]=String(exp(x)));let wr=r.filter(x=>x[1]!==E[x[0]]);ok(T+'список, '+r.length+' статей',r.length===old.length&&!wr.length,wr);
 const pg=async o=>{await p.evaluate(o=>document.querySelector('[data-sort-opt="'+o+'"]').click(),o);await p.waitForTimeout(900);return rows();};
 r=await pg('page');const want=old.map((x,i)=>[x.id,exp(x),i]).sort((a,c)=>a[1]-c[1]||a[2]-c[2]).map(x=>x[0]);ok(T+'порядок по страницам',r.map(x=>x[0]).join()===want.join(),r.find((x,i)=>x[0]!==want[i]));
 r=await pg('book');ok(T+'порядок «Как в книге» прежний, номера только растут',r.map(x=>x[0]).join()===old.map(x=>x.id).join()&&r.every((x,i)=>!i||+x[1]>=+r[i-1][1]),0);
 wr=[];for(const id in WANT){await p.evaluate(h=>{location.hash=h;},'#/ripa1603/'+id);await p.waitForFunction(id=>location.hash.endsWith('/'+id)&&document.querySelector('[data-rb="scan"]')&&document.querySelector('.ic-rbar-pos-pg'),id);await p.waitForTimeout(650);const q=await p.evaluate(()=>{document.querySelector('[data-rb="scan"]').click();return document.querySelector('.ic-rbar-pos-pg').textContent;});await p.waitForTimeout(250);
  const sc=await p.evaluate(()=>[...document.querySelectorAll('.ic-original img')].map(i=>i.src)[0]||'');const m=/(\d{4})\.webp/.exec(sc);if(q!==(l==='ru'?'с. ':'p. ')+WANT[id][0]||!m||+m[1]!==WANT[id][1])wr.push([id,q,sc.slice(-30)]);}
 ok(T+'19 статей: номер и первый скан',!wr.length,wr);
 await p.evaluate(()=>{location.hash='#/ripa1603/list';});await p.waitForTimeout(1200);await p.click('.ic-bt-search');await p.waitForTimeout(700);wr=[];const by={};old.forEach(x=>by[x.id]=x);
 for(const id in WANT){const x=by[id];await p.evaluate(v=>{const i=document.querySelector('.ic-rb-sheet .ic-search');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));},x.title_printed.replace(/[.,].*$/,''));await p.waitForTimeout(450);
  const s=await p.evaluate(id=>{const a=[...document.querySelectorAll('.ic-sr a')].find(a=>new RegExp('/ripa1603/'+id+'($|\\?)').test(a.getAttribute('href')));return a?a.querySelector('.ic-rp-srp').textContent:null;},id);if(s!==(l==='ru'?'с. ':'p. ')+WANT[id][0])wr.push([id,s]);}
 ok(T+'поиск',!wr.length,wr);ok(T+'консоль',!er.length,er);await p.close();}
 await b.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
