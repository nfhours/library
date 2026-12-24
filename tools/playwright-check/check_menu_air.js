/* Воздух в меню: все промежутки по 9 (видимый край — видимый край), WebKit; 390, 430, 820, 1180; RU/EN/FR.
 * BASE=http://localhost:8985/index.html node check_menu_air.js            — проверка (допуск 0,5)
 * BASE=… MODE=dump OUT=файл.json node check_menu_air.js                  — только замеры и положение содержимого (таблица «до/после») */
const { webkit } = require('playwright'); const fs=require('fs');
const BASE=process.env.BASE||'http://localhost:8985/index.html', DUMP=process.env.MODE==='dump', OUT=process.env.OUT||'';
const W=ms=>new Promise(r=>setTimeout(r,ms));
const PAGES=[['главная','#/'],['Мотивы','#/motifs'],['мотив','#/motifs/all/wreath'],
 ['Картари обложка','#/cartari'],['Картари глава','#/cartari/ch/saturno'],['Картари текст','#/cartari/text'],['Картари гравюры','#/cartari/plates'],['Картари поиск','#/cartari/search'],['Картари указатель','#/cartari/index'],['Картари имена','#/cartari/names'],['Картари гравюра','#/cartari/plate/1'],
 ['1677 обложка','#/iconologie'],['1677 список','#/iconologie/list'],['1677 статья','#/iconologie/p1-61'],['1677 гравюры','#/iconologie/plates'],
 ['1603 обложка','#/ripa1603'],['1603 список','#/ripa1603/list'],['1603 статья','#/ripa1603/r184'],['1603 гравюры','#/ripa1603/plates'],
 ['Альчато обложка','#/alciato'],['Альчато список','#/alciato/list'],['Альчато эмблема','#/alciato/alc15'],['Альчато гравюры','#/alciato/plates'],
 ['Одран гравюры','#/audran/plates'],['Одран предисловие','#/audran/preface'],['Одран таблица','#/audran/aud15'],
 ['Гроссон гравюры','#/grosson/plates'],['Гроссон текст','#/grosson/text'],['Гроссон предметы','#/grosson/items'],['Гроссон таблица','#/grosson/plate/1']];
const SIZES=[[390,844],[430,932],[820,1180],[1180,820]];
function measure(){
  const R=e=>e.getBoundingClientRect(), vis=e=>e&&R(e).height>0&&getComputedStyle(e).visibility!=='hidden', q=s=>[...document.querySelectorAll(s)].find(vis);
  const o={g:{},al:[]}, bb=q('.back-bar'), bt=q('#ic-booktabs'), lang=q('#back-bar-lang button[aria-pressed="true"]')||q('#back-bar-lang button');
  if(!bt) return {none:true, html:document.querySelector('#iconologie').innerHTML.slice(0,200)};
  const line=R(bt).top, tab=q('#ic-booktabs .ic-mot-cap')||q('#ic-booktabs .ic-bt-tabs a.on')||q('#ic-booktabs .ic-bt-tabs a'), t=R(tab);
  o.g['EN–линия']=line-R(lang).bottom; o.g['линия–вкладки']=t.top-(line+1);
  const rbar=q('#ic-rbar'), row=rbar&&rbar.querySelector('.ic-rbar-row'), mot=rbar&&rbar.querySelector('.ic-mot-bar');
  let bottom=R(bt).bottom;
  if(rbar&&(row||mot)){ const c=row||[...mot.querySelectorAll('.ic-mot-tab')].find(vis)||mot; o.g['вкладки–капсула']=R(c).top-t.bottom; o.g['капсула–бумага']=R(rbar).bottom-R(c).bottom; bottom=R(rbar).bottom; }
  else o.g['вкладки–бумага']=R(bt).bottom-t.bottom;
  for(const s of ['.ic-bt-back','.ic-bt-search','.ic-home']){ const e=q('#ic-booktabs '+s); if(e) o.al.push([s,(R(e).top+R(e).bottom)/2-(t.top+t.bottom)/2]); }
  o.bottom=bottom; o.top2=getComputedStyle(document.getElementById('iconologie')).getPropertyValue('--top2').trim();
  // содержимое под меню: положение относительно низа меню
  o.body=[...document.querySelectorAll('.ic-wrap:not(.ic-pane-off) *')].filter(e=>!e.closest('.ic-stack,.ic-rb-sheet,svg')&&vis(e)).slice(0,120).map(e=>{ const r=R(e); return [e.tagName,Math.round(r.left),Math.round(r.top-bottom),Math.round(r.width),Math.round(r.height)].join(' '); });
  return o;
}
function hidden(){   // верхние строки спрятаны: видна одна строка раздела
  const R=e=>e.getBoundingClientRect(), rbar=document.getElementById('ic-rbar'); if(!rbar||!R(rbar).height) return null;
  const c=rbar.querySelector('.ic-rbar-row')||rbar.querySelector('.ic-mot-tab')||rbar.querySelector('.ic-mot-bar'), bt=document.getElementById('ic-booktabs');
  return {btBottom:bt?R(bt).bottom:0, above:R(c).top, below:R(rbar).bottom-R(c).bottom, rbarTop:R(rbar).top, y:scrollY};
}
(async()=>{ const br=await webkit.launch(); let n=0,bad=0; const all={}, errs=[];
 const ok=(a,c,x)=>{ n++; if(!c){ bad++; console.log('FAIL '+a+' '+JSON.stringify(x).slice(0,300)); } };
 for(const [w,h] of SIZES) for(const L of (process.env.LANGS||'ru,en,fr').split(',')){ const c=await br.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,reducedMotion:'reduce'}); await c.addInitScript(l=>localStorage.setItem('ic-lang',l),L); const p=await c.newPage();
  p.on('pageerror',e=>{ if(!/insecure/.test(e.message)) errs.push(e.message); });
  for(const [name,url] of PAGES){ const tag=name+' @'+w+' '+L;
   await p.goto('about:blank'); await p.goto(BASE+url); await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForFunction(()=>document.querySelector('#ic-booktabs')&&!document.querySelector('.ic-loading'),null,{timeout:15000}).catch(()=>{}); await W(500);
   const m=await p.evaluate(measure); all[tag]=m; if(m.none){ ok(tag+': меню есть',false,m.html); continue; }
   if(!DUMP){ for(const k in m.g) ok(tag+' '+k,Math.abs(m.g[k]-9)<=0.5,m.g[k]); for(const [s,d] of m.al) ok(tag+' средняя линия '+s,Math.abs(d)<=0.5,d); }
   // прокрутка: спрятаны верхние строки
   const long=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight>500);
   if(long){ await p.evaluate(async()=>{ window.dispatchEvent(new Event('touchstart')); for(let y=40;y<=400;y+=40){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,40)); } }); await W(900);
     const s=await p.evaluate(hidden); if(s&&s.btBottom<=0.5){ all[tag].hid=s; if(!DUMP){ ok(tag+' спрятано: над капсулой',Math.abs(s.above-9)<=0.5,s); ok(tag+' спрятано: под капсулой',Math.abs(s.below-9)<=0.5,s); } } } }
  await c.close(); }
 await br.close(); if(OUT) fs.writeFileSync(OUT,JSON.stringify(all)); if(errs.length) console.log('ошибки страницы:',[...new Set(errs)].slice(0,5));
 console.log(DUMP?'замерено '+Object.keys(all).length:'passed '+(n-bad)+'/'+n); process.exit(bad?1:0); })();
