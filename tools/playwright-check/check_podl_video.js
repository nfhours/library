/* Полоса под меню РИСУЕТСЯ — по видео (HANDOFF, «Подложка под меню»). Снимок и getBoundingClientRect срыва не показывают. WebKit, ffmpeg.
 * Только в проверке: меню прозрачно, полоса зелёная и на 60px выше ростом. После каждого действия — прокрутка вниз и вверх, смотрятся последние 110 кадров.
 * Пропала (верх окна не зелёный или от полосы осталось меньше 50): один кадр допустим, два подряд — нет. Выглядывает: нижний край полосы ниже нижнего края меню — ни кадра.
 * BASE=http://localhost:8993/index.html [N=2] [ONLY=рег.выражение] node check_podl_video.js */
const pw=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const BASE=process.env.BASE||'http://localhost:8993/index.html',N=+process.env.N||2,ONLY=process.env.ONLY&&new RegExp(process.env.ONLY),W=390,H=664,T=fs.mkdtempSync(path.join(os.tmpdir(),'pv'));
let n=0,bad=0;const ok=(a,c,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+a+' '+JSON.stringify(x));};
const css='\n#ic-stack{opacity:0!important}html body>#ic-podl#ic-podl#ic-podl{height:370px!important;background:#00d43a!important}';
// по кадру: сколько зелёных точек в столбце x=5; минус — верх окна не зелёный
const frames=f=>{const r=execFileSync('ffmpeg',['-v','error','-i',f,'-pix_fmt','rgb24','-f','rawvideo','-'],{maxBuffer:2**30}),o=[],g=(i,y)=>{const q=(i*W*H+y*W+5)*3;return r[q+1]>150&&r[q]<140&&r[q+2]<140;};for(let i=0;i<Math.floor(r.length/(W*H*3));i++){let k=0;for(let y=0;y<H;y++)if(g(i,y))k++;o.push(g(i,2)?k:-k);}return o;};
// колесо, а не scrollBy: страницу двигает сам браузер, как при касании. Прокрутка скриптом на «Веррьене» изредка сбивает полосу на кадр-другой (HANDOFF)
const roll=async(p,j)=>{await p.evaluate(()=>{window.mb=1e4;window.my=0;(function f(){mb=Math.min(mb,document.getElementById('ic-stack').getBoundingClientRect().bottom);my=Math.max(my,scrollY);requestAnimationFrame(f);})();});await p.mouse.move(200,400);for(let n=0;n<150;n++){await p.mouse.wheel(0,j?(n%50<25?160:-90):(n<80?40:-30));await p.waitForTimeout(12);}await p.waitForTimeout(200);const r=await p.evaluate(()=>[mb,my]);if(r[1]<300)throw Error('не прокрутилось '+r[1]);return r[0];};
const w=(p,t)=>p.waitForTimeout(t),hash=(p,h)=>p.evaluate(h=>{location.hash=h;},h);
const A={
 'первая загрузка':['#/ripa1603/list',async p=>{}],
 'высота меняется при прокрутке':['#/verrien',async p=>{}],
 'переход список — статья':['#/ripa1603/list',async p=>{await hash(p,'#/ripa1603/r184');await w(p,1800);}],
 'переход в другую книгу':['#/ripa1603/list',async p=>{await hash(p,'#/cartari/ch/saturno');await w(p,2200);}],
 'переход «Мотивы» — главная':['#/motifs',async p=>{await hash(p,'#/');await w(p,1800);}],
 'после страницы без полосы':['#/alciato/alc15',async p=>{await hash(p,'#/alciato/list');await w(p,1800);}],
 'смена языка':['#/cartari/ch/saturno',async p=>{await p.click('#back-bar-lang [data-lang="en"]',{force:true});await w(p,1800);if(await p.evaluate(()=>document.querySelector('#iconologie').getAttribute('data-lang'))!=='en')throw Error('язык тот же');}],
 'поиск':['#/ripa1603/list',async p=>{await p.click('.ic-bt-search',{force:true});await w(p,900);await p.keyboard.type('Любовь');await w(p,900);await p.keyboard.press('Escape');await w(p,900);}],
 'строка «Найти»':['#/iconologie/list',async p=>{const h=()=>p.evaluate(()=>document.documentElement.scrollHeight),a=await h();await p.locator('.ic-rbar-findin').first().fill('а',{force:true,timeout:3000});await w(p,1200);if(await h()===a)throw Error('список тот же');}],
 'порядок списка':['#/ripa1603/list',async p=>{await p.locator('.ic-rbar-row button').last().click({force:true});await w(p,900);const r=await p.evaluate(()=>{const t=document.getElementById('iconologie').innerText,b=[...document.querySelectorAll('[data-sort-opt]')];b[b.length-1].click();return [t,b.length];});await w(p,1500);if(await p.evaluate(()=>document.getElementById('iconologie').innerText)===r[0])throw Error('порядок тот же '+r[1]);}],
 'назад':['#/ripa1603/list',async p=>{await hash(p,'#/ripa1603/r184');await w(p,1500);await p.evaluate(()=>history.back());await w(p,1800);}],
 'поворот и обратно':['#/cartari/ch/saturno',async p=>{await p.setViewportSize({width:H,height:W});await w(p,1200);await p.evaluate(()=>scrollBy(0,500));await w(p,300);await p.setViewportSize({width:W,height:H});await w(p,1500);}]};
(async()=>{const b=await pw.webkit.launch();for(const nm of Object.keys(A)){if(ONLY&&!ONLY.test(nm))continue;const [u,act]=A[nm];for(let i=0;i<N;i++){
  const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,recordVideo:{dir:T,size:{width:W,height:H}}}),p=await c.newPage();
  await p.route('**/app.css*',async r=>{const x=await r.fetch();r.fulfill({contentType:'text/css',body:await x.text()+css});});
  await p.goto(BASE+'?lang=ru'+u);await w(p,2000);let e='';try{await act(p);}catch(x){e=x.message.slice(0,150);}let mb=0;try{mb=await roll(p,i%2);}catch(x){e=e||x.message;}const f=p.video();await c.close();
  const o=frames(await f.path()).slice(-110),rest=[...o].sort((x,y)=>x-y)[55],low=10+Math.max(...o)-rest,miss=o.map(k=>k<50);let run=0,max=0;miss.forEach(m=>{run=m?run+1:0;max=Math.max(max,run);});
  ok(nm+(i%2?', рывками':''),!e&&o.length===110&&max<2&&rest>=60&&rest<=72&&low<=mb,{низ:[low,Math.round(mb)],нет:miss.filter(Boolean).length,подряд:max,...(e?{e}:{}),...(max>1||low>mb?{o:o.join(' ')}:{})});}}
 await b.close();console.log('passed '+(n-bad)+'/'+n);process.exit(bad?1:0);})();
