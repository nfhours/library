/* Listy — книга листами: вкладки, ряд групп под ними, страницы, которые листаются вбок, рамки групп, список и плитка, конец части.
   Один набор настроек на книгу, описание и снимки видов — _docs/shablon-knigi.md. Про конкретные книги модуль ничего не знает.
   Грузится только для книги, которая им пользуется (app.js, camLib), вместе с listy.css. Классы ic-kl-*.

   Как устроено листание. Уходит сама страница, рядом едет лист: такая же разметка соседней группы, собранная и нарисованная заранее за краем экрана,
   поэтому пустого места не бывает. Лист прозрачный, бумага одна, позади всего, и относительно экрана стоит (listy.css): шва нет. Когда лист встал, страница под ним переходит
   на то же место (она в это время не видна), и лист снимается: на экране не меняется ни одной точки. */
(function(){
  "use strict";
  var EASE = "cubic-bezier(.3,.7,.2,1)", PAD = 12, EDGE = 24, GAP = 14, B = 150;
  function clamp(v, a, b){ return Math.min(b, Math.max(a, v)); }
  function mix(a, b, p){ return a + (b - a)*p; }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function all(s, e){ return [].slice.call(e.querySelectorAll(s)); }
  function halt(e){ if(e && e.getAnimations) e.getAnimations().forEach(function(a){ a.cancel(); }); }
  function topOf(e){ var y = 0; while(e){ y += e.offsetTop; e = e.offsetParent; } return y; }   // место на странице; сдвиг идущей анимации в него не входит
  function VW(){ return document.documentElement.clientWidth; }                                  // не innerWidth: он меняется, пока сбоку едет лист

  window.Listy = function(C){
    var H = C.host, root = H.root, D = null, key = null, m = null, tab = "", leaf = false;
    var view = "list", hs = [], lock = -1, rest = 0, sized = 0;
    var seen = {t:null, k:0}, want = {t:null, k:0};
    var P = {}, fl = null, cover = null, G = null, tch = null, skip = -1e9, idleT = 0;
    var W = {el:null, c:[], w:[], n:0, full:0, x:0, s:0, tx:0, ts:0, near:-1, raf:0, soft:0, fling:0, drag:null};
    try{ view = localStorage.getItem(C.viewKey) === "grid" ? "grid" : "list"; }catch(e){}

    // ---------- данные ----------
    function data(){ if(key !== H.key()){ key = H.key(); D = C.data(); D.by = {}; D.tabs.forEach(function(t, i){ t.i = i; D.by[t.id] = t; if(t.wall) t.groups = [{name:t.label, bare:true, html:wall(t)}]; }); } return D; }
    function navT(t){ return D.by[t].under || t; }                                          // вкладка в шапке: у темы это вкладка со стеной
    function vw(t){ return D.by[t].view || view; }                                          // у вкладки может быть один вид, без переключателя
    function names(t){ return D.by[t].groups; }
    function listed(t){ return !!D.by[t].groups[0].items; }
    function ids(t){ var o = []; names(t).forEach(function(g){ (g.items||[]).forEach(function(x){ o.push(x.id); }); }); return o; }
    function vars(){ var s = "", k; for(k in C.colors) s += "--kl-"+k+":"+C.colors[k]+";"; return s+cut_; }
    // рамка 5, «вырезанные углы»: двойная линия, внешняя 1,5, внутренняя 1. Рисунок для border-image, углы по 20 точек, сверху пустые 5: почему — listy.css. Цвет — настройка corner
    var cut_ = '--kl-cut:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="65" fill="none" stroke="'+(C.colors.corner || C.colors.line)+'"><g transform="translate(0 5)"><path stroke-width="1.5" d="M15 1H45A14 14 0 0 0 59 15V45A14 14 0 0 0 45 59H15A14 14 0 0 0 1 45V15A14 14 0 0 0 15 1Z"/><path stroke-width="1" d="M18 5H42A13 13 0 0 0 55 18V42A13 13 0 0 0 42 55H18A13 13 0 0 0 5 42V18A13 13 0 0 0 18 5Z"/></g></svg>')+'");';
    function frame(t){ return D.by[t].frame || C.frame; }                                   // у вкладки может быть свой вид рамки
    function end(t){ return C.end === 5 && frame(t) === 5 ? 2 : C.end; }                    // картина на нижней линии: у рамки 5 линию не разорвать, картина встаёт под рамкой

    // ---------- разметка: одна и та же для страницы и для листа ----------
    // строка-картинка: полоса, вырезанная из книги, кусками по словам, чтобы переносилась. Куски [x, ширина, пробел] — в точках скана, высота полосы 122; масштаб --s в listy.css
    var strips = {};   // id -> {im, ok}
    function strip(x){
      var s = x.strip, o = strips[x.id];
      return '<span class="ic-kl-or" data-r="'+esc(x.id)+'" role="img" aria-label="'+esc(s.alt)+'" style="--W:'+s.w+(o && o.ok ? ";--u:url("+esc(o.im.src)+")" : "")+'">'+s.p.map(function(a){ return '<u style="--x:'+a[0]+';--w:'+a[1]+';--g:'+Math.min(a[2], 44)+'"></u>'; }).join("")+'</span>';
    }
    function stripLoad(i){
      if(!C.strip || strips[i]) return; var o = strips[i] = {im:new Image(), ok:false};
      o.im.onload = function(){ o.ok = true; all('.ic-kl-or[data-r="'+i+'"]', document).forEach(function(e){ e.style.setProperty("--u", "url("+o.im.src+")"); }); };
      o.im.onerror = function(){ delete strips[i]; o.n = 1; setTimeout(function(){ if(document.querySelector('.ic-kl-or[data-r="'+i+'"]')) stripLoad(i); }, 2500); };
      o.im.src = C.strip(i);
    }
    // стена: большие гравюры-двери, по одной на тему
    function wall(t){
      return '<div class="ic-kl-wl"><h1 data-anchor="h">'+esc(t.title)+'</h1><p class="ic-kl-lead">'+esc(t.lead)+'</p><div class="ic-kl-wall">'+t.wall.map(function(x){
        return '<a href="'+esc(x.href)+'" data-anchor="w'+esc(x.id)+'" draggable="false"><img src="'+esc(x.src)+'" width="'+x.w+'" height="'+x.h+'" alt="" decoding="sync"><b>'+esc(x.title)+'</b><span>'+esc(x.text)+'</span></a>'; }).join("")+'</div></div>';
    }
    function row(x){
      if(x.strip) return '<a class="ic-kl-row ic-kl-srow" href="'+esc(x.href)+'" data-id="'+esc(x.id)+'" data-anchor="r'+esc(x.id)+'" draggable="false"><span class="ic-kl-pic"></span>'+
        '<span class="ic-kl-tx">'+strip(x)+'<b>('+esc(x.title)+')'+(x.mark ? '<small>'+esc(x.mark)+'</small>' : "")+'</b><i>'+esc(x.text)+'</i></span></a>';
      return '<a class="ic-kl-row" href="'+esc(x.href)+'" data-id="'+esc(x.id)+'" data-anchor="r'+esc(x.id)+'" draggable="false"><span class="ic-kl-pic"></span>'+
        '<span class="ic-kl-tx"><b>'+esc(x.title)+'</b>'+(x.motto ? '<i>'+esc(x.motto)+'</i>' : "")+'<span>'+esc(x.text)+'</span></span></a>';
    }
    function group(g, k, cap, sh){
      if(sh) return '<fieldset role="group" class="ic-kl-sec" data-g="'+k+'" data-anchor="g'+k+'" data-sh style="min-height:'+sh+'px"><legend><h2>'+esc(g.title || g.name)+'</h2></legend><div class="ic-kl-rows"></div></fieldset>';
      var b = g.items ? '<div class="ic-kl-rows">'+(cap ? g.items.slice(0, cap) : g.items).map(row).join("")+'</div>' : g.html;
      if(g.bare) return '<section class="ic-kl-sec ic-kl-bare" data-g="'+k+'">'+b+'</section>';
      return '<fieldset role="group" class="ic-kl-sec" data-g="'+k+'" data-anchor="g'+k+'"><legend><h2>'+esc(g.title || g.name)+'</h2></legend>'+b+'</fieldset>';
    }
    function head(t){
      var T = D.by[t]; if(!listed(t)) return "";
      return '<div class="ic-kl-hd"><h1 data-anchor="h">'+esc(T.title)+'</h1><p class="ic-kl-lead">'+esc(T.lead)+'</p>'+
        (T.view ? "" : '<div class="ic-kl-sw" role="group" aria-label="'+esc(D.viewsLabel)+'"><i class="ic-kl-pl"></i>'+["list","grid"].map(function(v, n){ return '<button type="button" data-v="'+v+'" aria-pressed="'+(v === view)+'">'+esc(D.views[n])+'</button>'; }).join("")+'</div>')+'</div>';
    }
    function pic(e, cls){ return '<img class="'+cls+'" src="'+esc(e.src)+'" width="'+e.w+'" height="'+e.h+'" alt="'+esc(e.alt||"")+'" decoding="sync">'; }
    function fin(t){
      var T = D.by[t], e = T.end, n = D.tabs[T.i+1], v = end(t), h = "";
      if(v === 6){ if(!n) return ""; h = '<a class="ic-kl-next" href="'+esc(n.href)+'">'+(n.end && n.end.src ? pic({src:n.end.src, w:n.end.w, h:n.end.h}, "") : "")+'<span><small>'+esc(D.next)+'</small>'+esc(n.title || n.label)+'</span></a>'; }
      else if(v === 4 || e && e.wide && v !== 1){ var o = e && e.wide ? e : D.pattern; if(o) h = pic(o, "ic-kl-wide"); }
      else if(e && v !== 1) h = pic(e, "ic-kl-med")+(v === 3 && e.text ? '<p>'+esc(D.q[0]+e.text+D.q[1])+'</p>' : "");
      return h ? '<div class="ic-kl-fin">'+h+'</div>' : "";
    }
    // Очень длинная вкладка (lazy и один вид, view): раз построенная, дальше она собирается с пустыми рамками вдали от экрана. Высоты рамок запомнены, страница той же длины;
    // рамка наполняется, когда до неё остаётся экран-другой (hydrate)
    var HC = {};   // язык|вкладка|ширина -> {h: высоты, y: места заголовков}
    function hk(t){ return key+"|"+t+"|"+VW(); }
    function virt(t){ return C.lazy && D.by[t].view ? HC[hk(t)] : null; }
    function close_(c, k, y){ var h = window.innerHeight; return c.y[k] < y + h*2.5 && (k + 1 >= c.y.length || c.y[k+1] > y - h*1.5); }
    function secsV(t, y, i){
      var c = virt(t), f = i ? item(t, i) : null; if(!c) return secs(t, 0, names(t).length);
      return names(t).map(function(g, k){ return group(g, k, 0, close_(c, k, y || 0) || f && Math.abs(k - f.k) < 3 ? 0 : c.h[k]); }).join("");
    }
    function secs(t, a, b, cap){ return names(t).slice(a, b).map(function(g, i){ return group(g, a+i, cap); }).join(""); }
    function open_(t){ return '<div class="ic-wrap ic-kl '+(D.by[t].cls||"")+'" data-frame="'+frame(t)+'" data-end="'+end(t)+'" style="'+esc(vars())+'">'; }
    function page(t, y, i, full){ return open_(t)+(D.pre||"")+head(t)+'<div class="ic-kl-secs ic-kl-'+vw(t)+'">'+(full ? secs(t, 0, names(t).length) : secsV(t, y, i))+'</div>'+fin(t)+'</div>'; }

    // ---------- шапка ----------
    function stack(){ return root.querySelector(":scope > .ic-stack"); }
    function TOP(){ var s = stack(); return s ? s.offsetHeight + (W.el ? W.el.offsetHeight - 1 : 0) : 0; }   // низ ряда: край на 1px заходит под вкладки
    function shell(){
      return '<div class="ic-stack ic-kl-stack" id="ic-stack" style="'+esc(vars())+'"><nav class="ic-booktabs ic-kl-nav" id="ic-booktabs" aria-label="'+esc(D.navLabel)+'"><div class="ic-bt-tabs"><i class="ic-kl-pl"></i>'+
        D.tabs.filter(function(t){ return !t.under; }).map(function(t){ return '<a href="'+esc(t.href)+'" data-t="'+esc(t.id)+'" draggable="false"><span class="ic-bt-label">'+esc(t.label)+'</span></a>'; }).join("")+
        '</div></nav><nav class="ic-kl-gr ic-kl-off" aria-label="'+esc(D.rowLabel)+'"><div class="ic-kl-gin"><div class="ic-kl-grs"></div><div class="ic-kl-lens" aria-hidden="true"><div class="ic-kl-grs"></div></div></div></nav></div><div id="ic-rb-dim"></div>';
    }
    // подложка едет к выбранному сразу, в момент нажатия
    function pill(box, b, now){
      var p = box && box.querySelector(".ic-kl-pl"); if(!p || !b) return;
      if(now) p.style.transition = "none";
      p.style.width = b.offsetWidth+"px"; p.style.transform = "translateX("+b.offsetLeft+"px)";
      if(now){ void p.offsetWidth; p.style.transition = ""; }
    }
    function navOn(t, now){
      var box = stack().querySelector(".ic-bt-tabs"), on, n = navT(t);
      all("a", box).forEach(function(a){ var y = a.getAttribute("data-t") === n; if(y) on = a; a.classList.toggle("on", y); if(y) a.setAttribute("aria-current", n === t ? "page" : "true"); else a.removeAttribute("aria-current"); });
      pill(box, on, now);
    }
    function rowShow(on){ if(!W.el) return; W.el.classList.toggle("ic-kl-off", !on); stack().classList.toggle("ic-kl-gron", on); }
    // новые слова в ряду: d — откуда приезжают, 0 — сразу
    function mark(t, d, now){
      var k = key+"|"+t, fresh = W.k !== k; tab = t; navOn(t, now); rowShow(!D.by[t].wall);
      if(fresh){
        W.k = k; stopRow(); clearTimeout(rest); W.drag = null;
        W.trk.innerHTML = names(t).map(function(g, i){ return '<button type="button" data-g="'+i+'">'+esc(g.name)+'</button>'; }).join("");
        W.tr2.innerHTML = names(t).map(function(g){ return '<span>'+esc(g.name)+'</span>'; }).join("");
        size(); W.near = -1; put(W.c[0]);
        if(d && !now && !H.still()){ halt(W.inn); W.inn.animate({opacity:[0,1], translate:[d*46+"px 0", "0 0"]}, {duration:380, easing:EASE}); }   // обёртка шириной в экран, не длинная лента
      }
    }
    function bindNav(nav){
      // Вкладка открывается по отпусканию пальца, не дожидаясь click: Safari на iPhone его не присылает, если считает, что страница сдвинулась (HANDOFF, v314)
      var s = null, box = nav.querySelector(".ic-bt-tabs");
      nav.addEventListener("touchstart", function(e){ var a = e.target.closest("a"), p = e.touches[0]; s = a && e.touches.length === 1 ? {a:a, x:p.clientX, y:p.clientY, at:performance.now()} : null; }, {passive:true});
      nav.addEventListener("touchmove", function(e){ var p = e.touches[0]; if(s && (Math.abs(p.clientX-s.x) > 10 || Math.abs(p.clientY-s.y) > 10)) s = null; }, {passive:true});
      nav.addEventListener("touchcancel", function(){ s = null; }, {passive:true});
      nav.addEventListener("touchend", function(e){ var q = s; s = null; if(!q || e.touches.length || performance.now()-q.at > 600 || !e.cancelable) return; e.preventDefault(); press(q.a.getAttribute("data-t")); });
      nav.addEventListener("click", function(e){ var a = e.target.closest("a"); if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); press(a.getAttribute("data-t")); });
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(!nav.isConnected){ ro.disconnect(); return; } pill(box, box.querySelector("a.on"), true); if(rowOn() && !fl && !G && left() !== W.l){ size(); put(W.c[here()]); } }); all("a", box).forEach(function(a){ ro.observe(a); }); }   // шрифт и стили пришли позже, поворот экрана
    }

    // ---------- ряд групп ----------
    // x — где выделение, s — насколько сдвинут ряд. Ряд прижат к левому краю, в середине выделение стоит по центру, в конце уходит вправо.
    // Выделение — слой во всю ширину со второй, белой копией ряда; двигается только его clip-path: менять ширину по кадрам нельзя, на iPhone ползунок тормозит.
    // Лента названий намного шире экрана, поэтому своего слоя у неё нет (ни will-change, ни translate3d): Safari рисует такой слой плитками и при скачке прокрутки
    // на 1–2 кадра роняет слова. Слой только у самого ряда, он шириной в экран.
    function left(){ var a = VW() < 760 ? null : stack().querySelector(".ic-bt-tabs a"); return a ? Math.round(a.getBoundingClientRect().left) : PAD; }   // широкий экран: ряд начинается ровно под первой вкладкой
    function fit(x){ return clamp(x - VW()/2, -W.l, Math.max(-W.l, W.full - VW() + PAD)); }
    function size(){ var b = all("button", W.trk); W.l = left(); W.n = b.length; W.w = b.map(function(e){ return e.offsetWidth; }); W.c = b.map(function(e, i){ return e.offsetLeft + W.w[i]/2; }); W.full = W.c[W.n-1] + W.w[W.n-1]/2; }
    function at(f){ var i = clamp(Math.floor(f), 0, W.n-1), j = Math.min(i+1, W.n-1); return mix(W.c[i], W.c[j], f-i); }
    function draw(){
      var i = 0, p, w, k, a; while(i < W.n-2 && W.x > W.c[i+1]) i++;
      p = W.n > 1 ? clamp((W.x - W.c[i])/((W.c[i+1] - W.c[i])||1), 0, 1) : 0; w = mix(W.w[i], W.w[W.n > 1 ? i+1 : i], p); k = p > .5 ? i+1 : i; a = W.x - w/2 - W.s;
      W.trk.style.transform = W.tr2.style.transform = "translateX("+(-W.s)+"px)";
      W.lens.style.clipPath = "inset(0 "+(VW() - a - w).toFixed(2)+"px 0 "+a.toFixed(2)+"px round 12px)";
      if(k !== W.near){ W.near = k; all("button", W.trk).forEach(function(b, n){ if(n === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
    }
    function stopRow(){ cancelAnimationFrame(W.raf); W.raf = W.soft = W.fling = 0; }
    function put(x){ stopRow(); W.x = W.tx = x; W.s = W.ts = fit(x); draw(); }
    function anim(step){ cancelAnimationFrame(W.raf); var p = performance.now(); W.raf = requestAnimationFrame(function f(t){ if(step(t, clamp(t-p, 0, 50))){ p = t; W.raf = requestAnimationFrame(f); } else W.raf = 0; }); }
    // go — мягко догнать (прокрутка страницы), spin — доехать за заданное время (нажатие, листание)
    function go(x){
      W.tx = x; W.ts = fit(x); if(H.still()){ put(x); return; } if(W.raf && W.soft) return; stopRow(); W.soft = 1;
      anim(function(t, d){ var q = 1 - Math.exp(-d/45), on; W.x += (W.tx - W.x)*q; W.s += (W.ts - W.s)*q; on = Math.abs(W.tx - W.x) > .3 || Math.abs(W.ts - W.s) > .3; if(!on){ W.x = W.tx; W.s = W.ts; W.soft = 0; } draw(); return on; });
    }
    function spin(x, ms){
      if(H.still()){ put(x); return; } stopRow(); W.tx = x; W.ts = fit(x); var a = W.x, b = W.s, t0 = 0;
      anim(function(t){ t0 = t0 || t - 8; var p = clamp((t - t0)/ms, 0, 1), e = 1 - Math.pow(1 - p, 3.4); W.x = mix(a, W.tx, e); W.s = mix(b, W.ts, e); draw(); return p < 1; });
    }
    function bindRow(el){
      W.el = el; W.inn = el.firstChild; W.trk = W.inn.firstChild; W.lens = W.inn.lastChild; W.tr2 = W.lens.firstChild; W.k = ""; W.drag = null;
      [el, W.inn, W.lens].forEach(function(e){ e.addEventListener("scroll", function(){ e.scrollLeft = 0; }); });   // где нет overflow:clip
      el.addEventListener("pointerdown", function(e){
        if(e.button || !rowOn()) return; var b = e.target.closest("button");
        W.drag = {id:e.pointerId, x0:e.clientX, s:W.s, on:false, px:e.clientX, pt:e.timeStamp, v:0, k:b && !W.fling ? +b.getAttribute("data-g") : -1}; if(W.fling) stopRow();
      });
      el.addEventListener("click", function(e){ var b = e.target.closest("button"); if(b && performance.now() - W.skip > 700) jump(+b.getAttribute("data-g")); });   // клавиатура и помощники чтения; палец и мышь — по pointerup
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(W.el !== el || !el.isConnected){ ro.disconnect(); return; } if(!rowOn() || fl || G) return; size(); put(W.c[here()]); }); ro.observe(W.trk); }
    }
    W.skip = -1e9;
    window.addEventListener("pointermove", function(e){
      var g = W.drag, d, a, b, s; if(!g || e.pointerId !== g.id) return;
      if(!g.on){ if(Math.abs(e.clientX - g.x0) < 7) return; g.on = true; g.x0 = e.clientX; g.s = W.s; stopRow(); W.x = W.tx; }
      d = e.timeStamp - g.pt; if(d > 0){ g.v = mix(g.v, (g.px - e.clientX)/d, .5); g.px = e.clientX; g.pt = e.timeStamp; }
      a = -W.l; b = Math.max(a, W.full - VW() + PAD); s = g.s - (e.clientX - g.x0); if(s < a) s = a - (a - s)*.3; if(s > b) s = b + (s - b)*.3; W.s = s; draw();
    });
    // ряд только просматривается: страница стоит, пока не нажали на название
    function rowUp(e){
      var g = W.drag, v, a, b; if(!g || e.pointerId !== g.id) return; W.drag = null; if(!rowOn()) return;
      if(!g.on){ if(e.type === "pointerup"){ W.skip = performance.now(); if(g.k >= 0) jump(g.k); } return; }
      W.skip = performance.now(); v = e.timeStamp - g.pt > 80 ? 0 : g.v; a = -W.l; b = Math.max(a, W.full - VW() + PAD);
      if(H.still()){ W.s = W.ts = clamp(W.s, a, b); draw(); return; }
      W.fling = 1; anim(function(t, d){
        if(W.s < a || W.s > b){ var to = W.s < a ? a : b; v = 0; W.s += (to - W.s)*(1 - Math.exp(-d/80)); if(Math.abs(to - W.s) < .4) W.s = to; } else { W.s += v*d; v *= Math.exp(-d/325); }
        draw(); var go = Math.abs(v) > .02 || W.s < a || W.s > b; if(!go) W.fling = 0; return go; });
    }
    window.addEventListener("pointerup", rowUp); window.addEventListener("pointercancel", rowUp);

    // ---------- место на странице ----------
    function on(){ return !!m && m.isConnected && !leaf && !!W.el; }
    function rowOn(){ return !!m && m.isConnected && !!W.el && (!leaf || !!art); }
    function heads(e){ return all(".ic-kl-sec", e); }
    // длинное название: чуть меньше буквы именно у него; если и так тесно — две строки
    function fitNames(r){
      var h = all("legend h2", r); h.forEach(function(e){ e.style.fontSize = ""; e.classList.remove("ic-kl-two"); });
      h.map(function(e){ var f = e.closest("fieldset"), c = getComputedStyle(e), p = e.offsetWidth - e.clientWidth + parseFloat(c.paddingLeft)*2; return [e, f.clientWidth - 48, e.offsetWidth, parseFloat(c.fontSize), p]; })
        .forEach(function(x){ if(x[2] <= x[1]) return; var fs = Math.floor(x[3]*(x[1] - x[4])/(x[2] - x[4])*2)/2; if(fs >= 21) x[0].style.fontSize = fs+"px"; else { x[0].style.fontSize = Math.min(x[3], 24)+"px"; x[0].classList.add("ic-kl-two"); } });
    }
    // высоты кусков целые: заголовок на странице и на листе стоит точка в точку, снятие листа не видно
    function whole(r){
      fitNames(r); var s = all(".ic-kl-hd,.ic-kl-sec:not([data-sh]),.ic-kl-fin", r); s.forEach(function(e){ e.style.minHeight = ""; });
      s.map(function(e){ return Math.ceil(e.getBoundingClientRect().height - .01); }).forEach(function(v, i){ s[i].style.minHeight = v+"px"; });
    }
    function tall(){ return Math.max(window.innerHeight, parseFloat(document.documentElement.style.getPropertyValue("--ic-vh")) || 0); }   // наибольшая высота окна: адресная строка Safari запас внизу не меняет
    function measure(){
      if(!on()) return; if(m.klH && m.klH !== hk(tab)) hydrate(true); whole(m); hs = heads(m).map(topOf);
      if(C.lazy && D.by[tab].view && !m.querySelector("[data-sh]")) HC[hk(tab)] = {h:heads(m).map(function(e){ return e.offsetHeight; }), y:hs};
      var e = m.lastElementChild; m.style.paddingBottom = Math.max(70, Math.ceil(tall() - TOP() - GAP - (topOf(e) + e.offsetHeight - hs[hs.length-1])))+"px";   // последняя группа тоже встаёт под шапку
      sized = sig();
    }
    function hydrate(every){
      if(!m || !m.klH) return; var c = {y:hs}, y = window.scrollY, n = 0;
      all("[data-sh]", m).forEach(function(e){
        var k = +e.getAttribute("data-g"); if(every !== true && every !== k && !close_(c, k, y)) return; n++;
        e.querySelector(".ic-kl-rows").innerHTML = names(m.klT)[k].items.map(row).join(""); e.removeAttribute("data-sh"); pics_(e, m.klT);
      });
      if(!m.querySelector("[data-sh]")) m.klH = ""; if(n) sized = sig();
    }
    // размеры того, что внутри рамок: свои высоты (whole) снаружи прячут, что шрифт пришёл позже разметки
    function parts(){ return all(".ic-kl-sec > *,.ic-kl-sec > legend > h2,.ic-kl-hd > *", m); }
    function sig(){ return m.offsetWidth+parts().map(function(e){ return "|"+e.offsetWidth+","+e.offsetHeight; }).join(""); }
    // стена помнит своё место, пока ходят по её темам; ушли на другую вкладку — снова с верха
    var wallY = 0;
    function wallKeep(t){ var w = D.by[tab]; if(D.by[t].wall) return; if(!D.by[t].under) wallY = 0; else if(w && w.wall && !leaf && on()) wallY = window.scrollY; }
    function Y(k){ return k ? Math.max(0, Math.round(hs[k] - TOP() - GAP)) : 0; }
    function place(){   // где мы: число с дробью; последние 150 точек перед новым заголовком его название плавно въезжает на место
      var y = window.scrollY + TOP() + 30, i = 0, b, p; while(i < hs.length-1 && hs[i+1] <= y) i++; if(i >= hs.length-1) return i;
      b = Math.min(B, (hs[i+1] - hs[i])*.6); p = clamp((y - hs[i+1] + b)/b, 0, 1); return i + p*p*(3 - 2*p);
    }
    var fedAt = 0;
    function here(){ return lock >= 0 ? lock : clamp(W.near, 0, W.n-1); }   // группа, от которой листаем, — та, что выделена
    window.addEventListener("scroll", function(){
      if(!on()) return; if(m.klH && hs.length) hydrate(); if(cover && Math.abs(window.scrollY - cover.y) > 1 && !cover.hush) uncover();
      if(!hs.length || fl || G || W.drag && W.drag.on) return; clearTimeout(rest);
      rest = setTimeout(function(){ if(!on() || fl || G) return; if(lock < 0 && !W.drag && !W.fling) go(W.c[Math.round(place())]); feed(8); idle(); }, 170);
      if(lock < 0) go(at(place())); if(C.lazy && performance.now() - fedAt > 120){ fedAt = performance.now(); feed(8); }
    }, {passive:true});
    ["touchmove","wheel","keydown"].forEach(function(n){ window.addEventListener(n, function(e){ if(!fl && !G && !(e.target && e.target.closest && e.target.closest(".ic-stack"))) lock = -1; }, {passive:true}); });

    // ---------- гравюры списка ----------
    // Каждая живёт одним узлом на всё время книги: вернулись к части — она уже нарисована. Нажатий загрузка не держит: первые восемь сразу, остальные по четыре,
    // видимые раньше прочих, потом первый экран соседних листов, остаток части и начало других вкладок. Пока гравюры нет, на её месте мягкий круг.
    var pics = {}, near_ = [], cur = [], armed = false;
    function thumb(id){
      var im = pics[id]; if(im) return im; im = pics[id] = new Image(); im.width = im.height = C.thumbSize || 400; im.decoding = "sync"; im.draggable = false; im.st = 0; im.klId = id;   // 0 — ждёт, 1 — грузится, 2 — есть, 3 — сбой
      im.addEventListener("load", function(){
        if(im.st !== 1) return; im.st = 2; if(im.parentNode) im.parentNode.classList.add("ic-kl-ok");
        for(var p in P) all('.ic-kl-row[data-id="'+id+'"] .ic-kl-pic', P[p].el).forEach(copy); feed(4);
      });
      im.addEventListener("error", function(){ if(im.st !== 1) return; im.st = 3; im.tries = (im.tries||0) + 1; feed(4); if(im.tries < 4) setTimeout(function(){ if(im.st === 3){ im.st = 0; feed(4); } }, 1500*im.tries); });   // связь сорвалась — ещё три попытки
      return im;
    }
    function copy(s){ var o = pics[s.parentNode.getAttribute("data-id")], im; if(!o || o.st !== 2 || s.firstChild) return; im = new Image(); im.width = im.height = o.width; im.alt = ""; im.decoding = "sync"; im.src = o.src; s.appendChild(im); s.classList.add("ic-kl-ok"); }
    // lazy: в работе только группы рядом с экраном (длинная вкладка не грузится целиком)
    function around(){
      if(!C.lazy || !cur.length || !hs.length) return cur; var y = window.scrollY, h = window.innerHeight, o = [];
      names(tab).forEach(function(g, k){ if(hs[k] < y + h*3 && (k + 1 >= hs.length || hs[k+1] > y - h)) (g.items || []).forEach(function(x){ o.push(x.id); }); }); return o;
    }
    function feed(max){
      var L, run, wait, vis, far, h = window.innerHeight, q;
      L = around().map(thumb); far = D.tabs.reduce(function(o, t){ return t.id === tab || !t.groups[0].items || t.under && !D.by[tab].wall ? o : o.concat(ids(t.id).slice(0, 5)); }, []).map(thumb), q = near_.map(thumb).concat(far).filter(function(x){ return L.indexOf(x) < 0; });
      if(document.readyState !== "complete"){ q = []; max = Math.min(max, 8 - L.filter(function(x){ return x.st === 2; }).length); if(!armed){ armed = true; window.addEventListener("load", function(){ setTimeout(function(){ feed(4); }, 0); }); } }   // прямой заход: только первый экран, чтобы браузер не показывал бесконечную загрузку
      run = L.concat(q).filter(function(x){ return x.st === 1; }).length; if(run >= max) return;
      wait = L.filter(function(x){ return !x.st; });
      vis = wait.filter(function(x){ var r = x.parentNode && x.parentNode.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < h + 200; });
      near_.map(thumb).forEach(function(x){ if(!x.st && vis.indexOf(x) < 0 && document.readyState === "complete") vis.push(x); });
      vis.concat(wait.concat(far.filter(function(x){ return !x.st && document.readyState === "complete"; })).filter(function(x, i, a){ return vis.indexOf(x) < 0 && a.indexOf(x) === i; })).slice(0, max - run).forEach(function(x){ x.st = 1; x.src = C.thumb(x.klId); stripLoad(x.klId); });
    }
    function fill(t){
      var L = ids(t);
      cur.forEach(function(id){ var x = thumb(id); if(x.st === 1 && L.indexOf(id) < 0){ x.st = 0; x.removeAttribute("src"); } });   // ушли из части: её очередь новой не мешает
      cur = L; near_ = [];
      pics_(m, t);
    }
    function pics_(e, t){
      var alt = {}; names(t).forEach(function(g){ (g.items||[]).forEach(function(x){ alt[x.id] = x.alt; }); });
      all(".ic-kl-pic", e).forEach(function(s){ var im = thumb(s.parentNode.getAttribute("data-id")); if(im.st === 3){ im.st = 0; im.tries = 0; } im.className = ""; im.alt = alt[im.klId] || ""; if(im.st === 2) s.classList.add("ic-kl-ok"); s.appendChild(im); });
    }

    // ---------- листы ----------
    var bay = null;   // обрезанный слой во весь экран: лист за краем не расширяет страницу
    function id(t, k){ return t+":"+k; }
    function wide(){ return VW() + 24; }
    function shift(p, x){ p.el.style.transform = "translate3d("+x+"px,0,0)"; }
    function near(t, k, d){ k += d; if(k >= 0 && k < names(t).length) return [t, k]; var o = D.tabs[D.by[t].i + d]; if(d < 0 && o && o.under) o = D.by[o.under]; return o ? [o.id, d > 0 ? 0 : o.groups.length-1] : null; }
    function pane(t, k, d){
      var i = id(t, k), p = P[i], el, mm, box, n = names(t).length, b, y, top = TOP(), h = window.innerHeight;
      if(!p){
        if(!bay){ bay = document.createElement("div"); bay.className = "ic-kl-bay"; bay.setAttribute("aria-hidden", "true"); bay.inert = true; document.body.appendChild(bay); }
        el = document.createElement("div"); el.className = "ic ic-kl-pane"; el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop; b = Math.min(n, k+2);
        el.innerHTML = open_(t)+(k ? "" : (D.pre||"")+head(t))+'<div class="ic-kl-secs ic-kl-'+vw(t)+'">'+secs(t, k, b, 24)+'</div></div>';
        all("img[loading]", el).forEach(function(x){ x.loading = "eager"; }); all("[data-anchor],[id]", el).forEach(function(x){ x.removeAttribute("data-anchor"); x.removeAttribute("id"); });
        el.style.transform = "translate3d("+d*wide()+"px,0,0)"; bay.appendChild(el); mm = el.firstChild; box = mm.querySelector(".ic-kl-secs");
        while(b < n && box.getBoundingClientRect().bottom < h + (k ? 400 : 60)) box.insertAdjacentHTML("beforeend", secs(t, b, ++b, 24));
        if(b === n) mm.insertAdjacentHTML("beforeend", fin(t));
        var sw = mm.querySelector(".ic-kl-sw"); if(sw) pill(sw, sw.querySelector('[aria-pressed="true"]'), true);
        whole(mm); all(".ic-kl-pic", mm).forEach(copy);
        if(k){ y = mm.querySelector(".ic-kl-sec").getBoundingClientRect().top; mm.style.transform = "translateY("+(top + GAP - y)+"px)"; }
        var first_ = all(".ic-kl-pic", mm).filter(function(s){ var r = s.getBoundingClientRect(); return r.top < h && !s.firstChild; }).map(function(s){ return s.parentNode.getAttribute("data-id"); });
        p = P[i] = {el:el, t:t, k:k, ids:first_};
        p.ready = Promise.all(all("img", mm).filter(function(x){ return x.getBoundingClientRect().top < h; }).map(function(x){ return x.decode ? x.decode().catch(function(){}) : 0; }))
          .then(function(){ return new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(r); }); }); });
      }
      if(D.by[t].wall) p.el.firstChild.style.transform = "translateY("+(-wallY)+"px)";
      shift(p, d*wide()); return p;
    }
    function drop(keep){ for(var i in P) if((!keep || keep.indexOf(i) < 0) && P[i] !== cover){ P[i].el.remove(); delete P[i]; } }
    // соседние листы собираются, когда всё стоит
    function idle(){
      clearTimeout(idleT); idleT = setTimeout(function(){
        if(!on() || fl || G || cover || document.readyState === "loading") return;
        var k = here(), a = [-1, 1].map(function(d){ return [near(tab, k, d), d]; }).filter(function(x){ return x[0]; });
        drop(a.map(function(x){ return id(x[0][0], x[0][1]); })); near_ = [];
        a.forEach(function(x){ near_ = near_.concat(pane(x[0][0], x[0][1], x[1]).ids); }); if(near_.length) feed(4);
      }, 120);
    }
    function uncover(){ if(!cover) return; var c = cover; cover = null; clearTimeout(c.tm); c.el.remove(); delete P[id(c.t, c.k)]; if(m) m.style.opacity = ""; }
    // лист встал: ставим под него страницу
    function land(p){
      var y, c, other = p.t !== seen.t || leaf, old = m; if(leaf){ menuShow(false); stopNear(); }
      fl = null; if(cover && cover !== p) uncover();
      if(other) H.show(function(){ build(p.t); }, p.t); else { halt(old); }
      m.style.transform = ""; m.style.opacity = ".001"; if(other) measure();
      halt(p.el); shift(p, 0); y = D.by[p.t].wall ? wallY : Y(p.k); H.scroll(y); y = window.scrollY; hydrate();
      seen.t = p.t; seen.k = p.k; c = cover = p; c.y = y; c.hush = false;
      if(other && H.touch()){ c.hush = true; requestAnimationFrame(function(){ if(cover !== c) return; window.scrollTo(0, y ? y - 1 : 1); requestAnimationFrame(function(){ if(cover !== c) return; H.scroll(y); requestAnimationFrame(function(){ c.hush = false; }); }); }); }   // Safari: см. camNudge в app.js
      c.tm = setTimeout(function(){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(cover === c){ uncover(); idle(); } }); }); }, 160);
      feed(8); if(H.shown && other) H.shown(p.t); sync();
    }
    function slide(p, d, x0, ms){
      var o = {duration:ms, easing:"cubic-bezier(.22,.8,.2,1)", fill:"forwards"}, w = wide(), done = 0, f, a;
      a = p.el.animate({transform:["translate3d("+(d*w + x0)+"px,0,0)", "translate3d(0,0,0)"]}, o); m.animate({transform:["translate3d("+x0+"px,0,0)", "translate3d("+(-d*w)+"px,0,0)"]}, o);
      f = fl = {end:function(){ if(done) return; done = 1; if(fl === f) land(p); }}; a.onfinish = f.end; setTimeout(f.end, ms + 150);
    }
    function sync(){
      if(fl || G || !leaf && want.t === seen.t && want.k === seen.k) return; uncover();
      var t = want.t, k = want.k, d = t !== seen.t ? Math.sign(D.by[t].i - D.by[seen.t].i) : leaf ? -1 : Math.sign(k - seen.k), p = pane(t, k, d), f, gone = 0; near_ = p.ids.concat(near_); feed(8);
      if(H.still()){ land(p); uncover(); return; }
      f = fl = {end:function(){ if(gone) return; gone = 1; if(fl === f) land(p); }};
      Promise.race([p.ready, new Promise(function(r){ setTimeout(r, 120); })]).then(function(){
        if(gone || fl !== f) return; gone = 1; if(want.t !== t || want.k !== k){ fl = null; shift(p, d*wide()); sync(); } else slide(p, d, 0, 400);   // передумали, пока лист готовился
      });
    }
    function jump(k){
      if(!on() && !fl){ if(rowOn()) H.toGroup(tab, clamp(k, 0, W.n-1)); return; } k = clamp(k, 0, W.n-1);
      if(!fl && !leaf && want.t === seen.t) seen.k = here(); lock = k; want.k = k;
      if(!fl && !leaf && want.t === seen.t && k === seen.k){ spin(W.c[k], 380); H.scroll(Y(k), !H.still()); return; }
      spin(W.c[k], 380); sync();
    }
    // нажатие на вкладку: шапка отвечает сразу, адрес меняет сайт (H.go), лист едет
    function press(t){
      if(!D.by[t]) return;
      if(t === tab && !leaf){ if(fl || want.k) jump(0); else { H.scroll(0, !H.still()); lock = -1; } return; }
      if(H.still()){ H.go(D.by[t].href, seen.t); return; }
      show(t); H.go(D.by[t].href, seen.t, true);
    }
    function show(t){
      if(want.t === t && !(leaf && !fl) && tab === t) return; if(!fl && !leaf) seen.k = here(); wallKeep(t);
      var same = W.k === key+"|"+t; mark(t, D.by[tab] ? Math.sign(D.by[t].i - D.by[tab].i) : 0); if(same && leaf) spin(W.c[0], 380); if(leaf){ art = null; queued = 0; stopNear(); menuShow(false); }   /* из статьи на вкладку: соседних у неё больше нет */ lock = 0; want.t = t; want.k = 0; if(!fl) sync();
    }

    // ---------- переход «список, статья, список» ----------
    // Неподвижный слой поверх страницы: бумага (veil), окно размером с экран с копией того, что сейчас появится, и летящая гравюра. Всё в нём загружено,
    // декодировано и два кадра нарисовано почти прозрачным — только тогда движение. Настоящая страница ставится, когда слой уже закрывает экран, и он снимается
    // через 200 мс и два кадра. Анимируются только transform и opacity, прозрачность — у окна, не у длинной страницы.
    var X = null;   // идущий переход: {nodes, timers, turn}
    var FLY_IN = 420, FLY_OUT = 480, IO = "cubic-bezier(.45,.05,.15,1)";
    function two(f){ requestAnimationFrame(function(){ requestAnimationFrame(f); }); }
    function node(cls){ var e = document.createElement("div"); e.className = cls; e.setAttribute("aria-hidden", "true"); e.inert = true; return e; }
    function begin(){
      cancel_(); var x = X = {nodes:[], timers:[], waits:false};
      var shield = node("ic-kl-shield"); shield.inert = false; x.shield = shield; add(x, shield);
      shield.addEventListener("wheel", function(e){ e.preventDefault(); }, {passive:false});
      return x;
    }
    function add(x, e){ x.nodes.push(e); document.body.appendChild(e); return e; }
    function later(x, f, ms){ x.timers.push(setTimeout(function(){ if(X === x) f(); }, ms)); }
    function cancel_(){ var x = X; if(!x) return; X = null; x.timers.forEach(clearTimeout); x.nodes.forEach(function(e){ e.remove(); }); if(x.undo) x.undo(); }
    // страница поставлена под слой: слой снимается, когда она нарисована
    function release(x, swap){
      swap(); if(X !== x) return; x.released = true;
      if(queued && leaf){ var q = queued; queued = 0; cancel_(); turn(q); return; }   // нажали ещё раз, пока ставилась: листаем дальше сразу
      var off = function(){ if(X !== x) return; cancel_(); settled(); };
      later(x, function(){ two(off); }, 190); later(x, off, 450);   // во вкладке без кадров requestAnimationFrame молчит: слой не остаётся
    }
    function settled(){
      var q = queued; queued = 0;
      if(leaf){ if(q) turn(q); else ahead(); } else idle();
    }
    // копия страницы списка: та же разметка, гравюры из памяти
    function listCopy(t, y, i){
      var el = node("ic ic-kl-pane ic-kl-cov"), mm; el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop;
      el.innerHTML = page(t, y, i); all("img[loading]", el).forEach(function(x){ x.loading = "eager"; }); all("[data-anchor],[id]", el).forEach(function(x){ x.removeAttribute("data-anchor"); x.removeAttribute("id"); });
      return el;
    }
    // где встанет список: сохранённое место, а строка emblem вне его — по середине видимой части; y === null — считать с верха
    function listPlace(mm, o){
      var sw = mm.querySelector(".ic-kl-sw"), secs_, e, y = o.y || 0, top = TOP(), h = window.innerHeight, r, at, box, max;
      if(sw) pill(sw, sw.querySelector('[aria-pressed="true"]'), true);
      all(".ic-kl-pic", mm).forEach(copy); whole(mm);
      secs_ = heads(mm); e = mm.lastElementChild; mm.style.paddingBottom = Math.max(70, Math.ceil(tall() - top - GAP - (topOf(e) + e.offsetHeight - topOf(secs_[secs_.length-1]))))+"px";
      if(o.g != null) y = o.g ? Math.max(0, Math.round(topOf(secs_[o.g]) - top - GAP)) : 0;
      else if(o.focus){
        r = mm.querySelector('.ic-kl-row[data-id="'+o.focus+'"]');
        if(r){ at = topOf(r); box = r.offsetHeight;
          if(at < y + top || at + box > y + h) y = Math.max(0, Math.round(at - top - Math.max(12, (h - top - box)/2))); }
      }
      max = Math.max(0, topOf(mm) + mm.offsetHeight - h); return Math.min(y, max);
    }
    function ready(x, el){
      var h = window.innerHeight;
      return Promise.all(all("img", el).filter(function(i){ var r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < h && i.getAttribute("src"); })
        .map(function(i){ return i.decode ? i.decode().catch(function(){}) : 0; })).then(function(){ return new Promise(function(r){ two(r); }); });
    }
    function flyer(x, src, r){
      var f = node("ic-kl-fly"+(C.round ? " ic-kl-round" : "")), im = new Image(); f.style.cssText = "left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px";
      im.alt = ""; im.decoding = "sync"; im.src = src; f.appendChild(im); add(x, f); return f;
    }
    function tr(a, b){ return "translate("+(a.left - b.left)+"px,"+(a.top - b.top)+"px) scale("+a.width/b.width+")"; }
    function anim_(e, k, o){ o.fill = "both"; return e.animate(k, o); }
    // o: {kind:"in"|"out"|"fade", id, t, y, g, focus, html, small, still}; swap() ставит настоящую страницу, ему передаётся место списка
    function go_(o, swap){
      clearTimeout(idleT); clearTimeout(rest); if(fl) fl.end(); G = null; uncover(); stopNear();
      var held = X && X.turn; if(o.kind === "step" && held){ var x0 = X; x0.turn = false; release(x0, function(){ swap(null); }); return; }
      var prev = m, x = begin(), veil = add(x, node("ic-kl-veil")), el, mm, y = null, f = null, small = null, big = null, r0, r1, hero, row_, pic_, land_ = null, still = o.still || H.still();
      var fromLeaf = leaf, shown = !!prev && prev.isConnected;
      if(o.kind === "out" || o.kind === "list"){
        el = listCopy(o.t, o.g != null && virt(o.t) ? virt(o.t).y[o.g] : o.y, o.focus); add(x, el); mm = el.firstChild; y = listPlace(mm, o); mm.style.transform = "translateY("+(-y)+"px)";
      } else {
        el = node("ic ic-kl-pane ic-kl-cov"); el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop; el.innerHTML = o.html; add(x, el); mm = el.firstChild;
        all("[data-anchor],[id]", el).forEach(function(e){ e.removeAttribute("data-anchor"); e.removeAttribute("id"); });
      }
      veil.style.opacity = el.style.opacity = ".001";
      if(shown && !still && o.kind === "in" && !fromLeaf){
        row_ = prev.querySelector('.ic-kl-row[data-id="'+o.id+'"]'); pic_ = row_ && row_.querySelector(".ic-kl-pic"); hero = mm.querySelector(C.leafHero);
        r0 = pic_ && pic_.getBoundingClientRect();
        if(pic_ && hero && loadedPic(o.id) && r0.bottom > TOP() + 8 && r0.top < window.innerHeight){
          r1 = hero.getBoundingClientRect(); small = pics[o.id].src; big = C.leafImg(o.id);
          f = flyer(x, small, r1); f.style.transform = tr(r0, r1); hero.style.visibility = "hidden";
          var sharp = new Image(); sharp.src = big; if(sharp.decode) sharp.decode().then(function(){ if(X !== x) return; var im = f.firstChild; sharp.alt = ""; sharp.decoding = "sync"; f.replaceChild(sharp, im); }, function(){});
        }
      } else if(shown && !still && o.kind === "out"){
        hero = prev.querySelector(C.leafHero); row_ = mm.querySelector('.ic-kl-row[data-id="'+o.id+'"]'); pic_ = row_ && row_.querySelector(".ic-kl-pic");
        r0 = hero && hero.getBoundingClientRect();
        if(hero && pic_ && r0.bottom > TOP() + 30){
          r1 = pic_.getBoundingClientRect(); var hi = hero.querySelector("img"), ok = hi && hi.complete && hi.naturalWidth;
          if(r1.bottom > TOP() && r1.top < window.innerHeight && (ok || loadedPic(o.id))){ f = flyer(x, ok ? hi.src : pics[o.id].src, r0); pic_.style.visibility = "hidden";
            if(ok && loadedPic(o.id)){ land_ = new Image(); land_.src = pics[o.id].src; land_.alt = ""; land_.decoding = "sync"; if(land_.decode) land_.decode().catch(function(){}); } }
        }
      }
      menuShow(o.kind === "in" || o.kind === "leaf" || o.kind === "step");
      // Гравюры прозрачные: две друг на друге темнеют. Поэтому летящая проявляется в том же кадре, в котором прячется та, из которой она вылетает,
      // а гравюра в копии под ней не показывается до конца: летящая снимается вместе со слоем
      var src = f && (o.kind === "in" ? pic_ : hero);
      // садится в строку та же миниатюра, что стоит в списке (уменьшенная большая на вид чуть светлее); подмена — на ходу, пока гравюра движется
      function settle_(){ if(land_ && land_.parentNode !== f) f.replaceChild(land_, f.firstChild); }
      function lift_(){ f.style.opacity = ""; src.style.visibility = "hidden"; }
      if(f){ f.style.opacity = ".001"; x.undo = function(){ src.style.visibility = ""; }; }
      var go = false, done = function(){ if(X !== x || x.done) return; x.done = true; veil.style.opacity = el.style.opacity = "1";
        if(f && !go){ lift_(); f.style.transform = o.kind === "in" ? "none" : tr(r1, r0); }   // нажали ещё раз до начала движения: гравюра сразу на новом месте
        go = true; settle_(); release(x, function(){ swap(y); }); };
      x.finish = done;
      var run = function(){
        if(X !== x || go) return; go = true;
        if(still || !shown){ done(); return; }
        // с гравюрой — движения как в пробе; без неё старая страница прямо переходит в новую, пустой бумаги между ними нет
        var D_ = !f ? 220 : o.kind === "in" ? FLY_IN : FLY_OUT, last;
        if(!f){ anim_(veil, {opacity:[0, 1]}, {duration:D_, easing:"ease-in-out"}); last = anim_(el, {opacity:[0, 1]}, {duration:D_, easing:"ease-in-out"}); }
        else if(o.kind === "in"){
          lift_(); anim_(f, {transform:[f.style.transform, "none"]}, {duration:D_, easing:EASE});
          anim_(veil, {opacity:[0, 1]}, {duration:D_*.5, easing:"ease-out"}); last = anim_(el, {opacity:[0, 1]}, {duration:D_*.62, delay:D_*.38, easing:"ease-out"});
        } else {
          lift_(); anim_(f, {transform:["none", tr(r1, r0)]}, {duration:D_, easing:IO}); later(x, settle_, D_*.55);
          anim_(veil, {opacity:[0, 1]}, {duration:D_*.55, easing:"ease-in-out"}); last = anim_(el, {opacity:[0, 1]}, {duration:D_*.8, delay:D_*.2, easing:"ease-in-out"});
        }
        last.onfinish = done; later(x, done, D_ + 150);
      };
      ready(x, el).then(run); later(x, run, 260);
    }
    function loadedPic(i){ return !!pics[i] && pics[i].st === 2; }

    // ---------- статья: соседние, нижнее меню ----------
    var art = null, near2 = {}, menu = null, queued = 0, aheadT = 0;
    function beside(d){ var L = ids(tab), i = L.indexOf(art); return L[(i + d + L.length) % L.length]; }
    function item(t, i){ var r = null; names(t).forEach(function(g, k){ (g.items||[]).forEach(function(x){ if(x.id === i) r = {x:x, k:k}; }); }); return r; }
    // две маленькие гравюры в конце статьи
    function nb(t, i){
      var L = ids(t), n = L.indexOf(i), u = C.menu();
      return '<div class="ic-kl-nb">'+[-1, 1].map(function(d){ var y = item(t, L[(n + d + L.length) % L.length]).x;
        return '<a href="'+esc(y.href)+'" data-d="'+d+'" aria-label="'+esc((d < 0 ? u.prev : u.next)+": "+y.title.replace(/\u00ad/g, ""))+'" draggable="false"><img src="'+esc(C.thumb(y.id))+'" width="96" height="96" alt="" decoding="sync"><span>'+esc(y.title)+'</span></a>'; }).join("")+'</div>';
    }
    function article(i){ var a = C.article(i); return open_(a.t).replace('class="', 'class="ic-kl-art '+(C.leafCls||"")+' ')+a.html+nb(a.t, i)+'</div>'; }
    function stopNear(){ clearTimeout(aheadT); for(var d in near2) near2[d].el.remove(); near2 = {}; }
    function side(d){
      var p = near2[d]; if(p) return p;
      var i = beside(d), el = node("ic ic-kl-pane ic-kl-cov"), k = item(tab, i).k;
      if(!bay){ bay = node("ic-kl-bay"); document.body.appendChild(bay); }
      el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop; el.innerHTML = article(i); all("[data-anchor],[id]", el).forEach(function(e){ e.removeAttribute("data-anchor"); e.removeAttribute("id"); });
      el.style.transform = "translate3d("+d*wide()+"px,0,0)"; bay.appendChild(el);
      p = near2[d] = {el:el, id:i, k:k, d:d}; p.ready = ready(null, el.firstChild.querySelector(C.leafHero) || el); return p;
    }
    function ahead(){ clearTimeout(aheadT); aheadT = setTimeout(function(){ if(leaf && art && !X && !G && m && m.isConnected){ side(1); side(-1); } }, 200); }
    // соседняя статья: лист уже едет или поехал за пальцем с x0
    function turn(d, x0, ms){
      if(!(leaf && art) && !(X && !X.turn)) return;
      if(X && X.released) cancel_();
      if(X && !X.turn){ queued = d; X.finish(); return; }   // ещё идёт вход: ставим статью, за ней и листаем
      if(X){ if(X.turn) X.finish(); queued = d; return; }
      if(!leaf || !art) return;   // уже уходим из статьи на вкладку
      var p = side(d), x = begin(), still = H.still(), w = wide(), el = m, o; delete near2[d]; stopNear(); x.turn = true; x0 = x0 || 0; ms = ms || 400;
      x.nodes.push(p.el);
      var done = false; x.finish = function(){
        if(done || X !== x) return; done = true;
        var veil = node("ic-kl-veil"); x.nodes.push(veil); bay.insertBefore(veil, p.el); halt(p.el); shift(p, 0);
        later(x, function(){ x.turn = false; cancel_(); settled(); }, 1500);   // адрес так и не сменился: слой не остаётся
        H.step(d);
      };
      spin(W.c[p.k], ms); lock = p.k;
      if(still){ x.finish(); return; }
      later(x, function(){ x.finish(); }, ms + 320);
      Promise.race([p.ready, new Promise(function(r){ setTimeout(r, 200); })]).then(function(){
        if(X !== x || done) return; o = {duration:ms, easing:"cubic-bezier(.22,.8,.2,1)", fill:"forwards"};
        el.animate({transform:["translate3d("+x0+"px,0,0)", "translate3d("+(-d*w)+"px,0,0)"]}, o);
        p.el.animate({transform:["translate3d("+(d*w + x0)+"px,0,0)", "translate3d(0,0,0)"]}, o).onfinish = x.finish;
      });
    }
    // ---------- меню статьи: в body, стоит, пока читают и листают ----------
    function menuShow(on){
      var u;
      if(!on){ if(menu){ var e = menu; menu = null; e.classList.remove("ic-kl-up"); e.classList.add("ic-kl-gone"); setTimeout(function(){ e.remove(); }, FLY_OUT); } return; }
      u = C.menu();
      if(!menu){
        menu = document.createElement("nav"); menu.className = "ic-kl-menu"; menu.style.cssText = vars();
        var sv = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'; };
        menu.innerHTML = '<button type="button" data-d="-1">'+sv("M14.5 5l-7 7 7 7")+'</button><button type="button" class="ic-kl-home">'+sv("M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01")+'</button><button type="button" data-d="1">'+sv("M9.5 5l7 7-7 7")+'</button>';
        menu.addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return; var d = +b.getAttribute("data-d"); if(d) turn(d); else H.back(); });
        document.body.appendChild(menu); var me = menu; if(H.still()) me.classList.add("ic-kl-up"); else { void me.offsetWidth; requestAnimationFrame(function(){ if(menu === me) me.classList.add("ic-kl-up"); }); }
      }
      var b = menu.querySelectorAll("button"); menu.setAttribute("aria-label", u.label);
      b[0].setAttribute("aria-label", u.prev); b[1].setAttribute("aria-label", u.home); b[2].setAttribute("aria-label", u.next);
    }

    // ---------- пальцем по странице ----------
    // только касание: мышью на компьютере текст выделяется, как обычно
    function down(e){
      var p = e.touches[0], q = e.target.closest ? e.target : e.target.parentNode, vv = window.visualViewport; tch = null;
      if(e.touches.length > 1){ if(G) lift({type:"touchcancel"}); return; }
      if(!m || !m.isConnected || leaf && !fl && !art || X && !X.turn && !X.released || !q || !q.closest || !q.closest("#iconologie,.ic-kl-bay,.ic-kl-shield") || q.closest(".ic-stack") || H.busy()) return;
      if(p.clientX < EDGE || p.clientX > VW() - EDGE || vv && vv.scale > 1.02) return;   // у края — жест Safari «назад»
      var cut = !!fl, i; for(i = 0; fl && i < 4; i++) fl.end(); if(fl) return;
      if(X && X.turn) X.finish();   // статья ещё едет: ставим её, а это касание листает дальше
      if(X && q.classList.contains("ic-kl-shield")) follow(e.target);   // щит сейчас снимут   // лист ещё едет: сразу ставим его, за ним и последнее нажатое
      if(!q.isConnected) follow(e.target);   // страницу под пальцем только что сменили: дальше касание приходит лишь на убранный узел
      tch = {id:p.identifier, x:p.clientX, y:p.clientY, px:p.clientX, pt:e.timeStamp, v:0, cut:cut};
    }
    function mine(e){ return tch && [].filter.call(e.changedTouches, function(t){ return t.identifier === tch.id; })[0]; }
    function move(e){
      var p = mine(e), dx, dy, d, x, n, dt, q, s; if(!p) return; dx = p.clientX - tch.x; dy = p.clientY - tch.y;
      if(!G){
        if(Math.sqrt(dx*dx + dy*dy) < 7) return; s = window.getSelection && window.getSelection();
        if(leaf && X){ if(X.released) cancel_(); else { tch.wait = true; return; } }   // соседняя ещё ставится: подождать следующего движения
        if(Math.abs(dy)*1 > Math.abs(dx)/1.1 || fl || !(on() || leaf && art && !X) || s && !s.isCollapsed){ tch = null; return; }   // вверх или вниз: обычная прокрутка
        if(leaf){ clearTimeout(aheadT); stopRow(); G = {art:true, x0:tch.wait ? tch.x : p.clientX, x:0, d:0, cur:null, k:W.near, ox:0, os:0}; }
        else {
        uncover(); clearTimeout(rest); clearTimeout(idleT); stopRow(); var k = here(); seen.k = want.k = k; want.t = seen.t;
        G = {k:k, x0:p.clientX, x:0, d:0, cur:null, ox:W.x - W.c[k], os:W.s - fit(W.c[k])}; lock = k;
        }
      }
      if(e.cancelable) e.preventDefault();
      dt = e.timeStamp - tch.pt; if(dt > 0){ tch.v = mix(tch.v, (p.clientX - tch.px)/dt, .5); tch.px = p.clientX; tch.pt = e.timeStamp; }
      x = p.clientX - G.x0; d = x < 0 ? 1 : -1;
      if(G.art){
        if(G.cur && G.d !== d) shift(G.cur, G.d*wide()); G.d = d; G.cur = side(d); shift(G.cur, d*wide() + x); G.x = x; m.style.transform = "translate3d("+x+"px,0,0)";
        q = clamp(Math.abs(x)/wide(), 0, 1); W.x = W.tx = mix(W.c[G.k], W.c[G.cur.k], q); W.s = W.ts = fit(W.x); draw(); return;
      }
      n = near(seen.t, G.k, d);
      if(G.cur && G.d !== d) shift(G.cur, G.d*wide()); G.d = d;
      if(!n){ x *= .28; G.cur = null; } else { G.cur = pane(n[0], n[1], d); shift(G.cur, d*wide() + x); }
      G.x = x; m.style.transform = "translate3d("+x+"px,0,0)";
      // ряд идёт вместе с пальцем; если он был сдвинут, возвращается к своему месту по ходу
      q = clamp(Math.abs(x)/wide(), 0, 1); s = Math.max(0, 1 - q*4); W.x = W.tx = (n && n[0] === seen.t ? mix(W.c[G.k], W.c[n[1]], q) : W.c[G.k]) + G.ox*s; W.ts = fit(W.x); W.s = W.ts + G.os*s; draw();
    }
    function lift(e){
      var g = G, q = tch, x, d, p, v, w = wide(), yes, ms, o, el = m; tch = null;
      if(!g){ if(q && q.cut) skip = performance.now(); return; }
      G = null; skip = performance.now(); x = g.x; d = g.d; p = g.cur; v = !q || e.timeStamp - q.pt > 80 ? 0 : q.v; m.style.transform = "";
      yes = p && e.type !== "touchcancel" && (Math.abs(x) > w*.3 || -d*v > .3) && -d*v > -.15;
      if(g.art){
        if(yes){ turn(d, x, clamp((w - Math.abs(x))/Math.max(Math.abs(v), 1.1)*1.5, 220, 420)); return; }
        spin(W.c[g.k], 260); if(H.still()){ if(p) shift(p, d*w); return; }
        o = {duration:260, easing:EASE}; el.animate({transform:["translate3d("+x+"px,0,0)", "none"]}, o); if(p){ shift(p, d*w); p.el.animate({transform:["translate3d("+(d*w + x)+"px,0,0)", "translate3d("+d*w+"px,0,0)"]}, o); }
        return;
      }
      if(yes){
        ms = clamp((w - Math.abs(x))/Math.max(Math.abs(v), 1.1)*1.5, 220, 420); want.t = p.t; want.k = p.k; lock = p.k;
        if(p.t !== seen.t){ var was = seen.t; wallKeep(p.t); mark(p.t, d); put(W.c[p.k]); H.go(D.by[p.t].href, was, true); } else spin(W.c[p.k], ms);
        if(H.still()){ land(p); uncover(); } else slide(p, d, x, ms); return;
      }
      spin(W.c[g.k], 260); if(H.still()){ if(p) shift(p, d*w); idle(); return; }
      o = {duration:260, easing:EASE}; el.animate({transform:["translate3d("+x+"px,0,0)", "none"]}, o); if(p){ shift(p, d*w); p.el.animate({transform:["translate3d("+(d*w + x)+"px,0,0)", "translate3d("+d*w+"px,0,0)"]}, o); }
      setTimeout(function(){ if(!G && !fl) idle(); }, 300);
    }
    function follow(n){ n.addEventListener("touchmove", move, {passive:false}); ["touchend","touchcancel"].forEach(function(k){ n.addEventListener(k, up, {passive:true}); }); }
    function up(e){ if(mine(e)) lift(e); }
    document.addEventListener("touchstart", down, {passive:true}); follow(document);
    // смахивание не открывает эмблему, на которой лежал палец; на компьютере — выделение текста мышью внутри строки
    var ms_ = null; window.addEventListener("mousedown", function(e){ ms_ = {x:e.clientX, y:e.clientY}; }, true);
    function drawn(e){ return !!ms_ && e.detail > 0 && Math.abs(e.clientX - ms_.x) + Math.abs(e.clientY - ms_.y) > 8; }
    window.addEventListener("click", function(e){ if((performance.now() - skip < 350 || drawn(e)) && m && m.isConnected && e.target.closest && e.target.closest("#iconologie > .ic-kl")){ e.preventDefault(); e.stopPropagation(); return; }
      var a = e.target.closest && e.target.closest("#iconologie > .ic-kl .ic-kl-nb a"); if(a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button){ e.preventDefault(); e.stopPropagation(); turn(+a.getAttribute("data-d")); } }, true);

    // ---------- список <-> плитка: видимые гравюры сами переезжают на новые места, текст проявляется ----------
    // Смена вида подряд без прокрутки: эмблема выбрана один раз, а в каждом виде помнится своё место. Выбирать заново нельзя: в плитке вверху
    // первая из двух в ряду, и каждая смена уводила бы на шаг вверх. Человек прокрутил (или другая страница, язык, ширина) — отсчёт заново.
    var stay = null;   // {k: страница, y: где её оставила смена вида, a: эмблема, pos: {вид: прокрутка}}
    function anchor(){
      var l = m ? all(".ic-kl-row", m) : [], e = TOP(), y = window.scrollY, i, r; if(!l[0]) return null;
      if(hs[0] - y > e) return {y:y};   // верх страницы: в обоих видах место одно и то же
      for(i = 0; i < l.length; i++){ r = topOf(l[i]) - y; if(r + l[i].offsetHeight*.45 > e) return {id:l[i].getAttribute("data-id"), dy:Math.max(12, r - e)}; }
      return null;
    }
    function anchorY(a){ if(a.y != null) return a.y; var e = m.querySelector('.ic-kl-row[data-id="'+a.id+'"]'); return e ? Math.max(0, Math.round(topOf(e) - TOP() - a.dy)) : 0; }
    function setView(v){
      var was = view, k, s, L, old, E = TOP(), h = window.innerHeight; if(v === was || !on() || G) return; if(fl) fl.end(); uncover();
      k = [tab, key, VW()].join("|"); s = stay = stay && stay.k === k && Math.abs(window.scrollY - stay.y) <= 1 ? stay : {k:k, a:anchor(), pos:{}};
      L = all(".ic-kl-pic", m); old = L.map(function(p){ return p.getBoundingClientRect(); });
      function vis(r){ return r.bottom > E && r.top < h + 80; }
      view = v; try{ localStorage.setItem(C.viewKey, v); }catch(e){} drop();
      all(".ic-kl-sw button", m).forEach(function(b){ var y = b.getAttribute("data-v") === v; b.setAttribute("aria-pressed", y); if(y) pill(b.parentNode, b); });
      s.pos[was] = window.scrollY; var box = m.querySelector(".ic-kl-secs"); box.classList.remove("ic-kl-"+was); box.classList.add("ic-kl-"+v); measure();
      H.scroll(s.pos[v] != null ? s.pos[v] : s.a ? anchorY(s.a) : window.scrollY); s.y = window.scrollY; lock = -1; go(W.c[Math.round(place())]);
      if(!H.still()) L.forEach(function(p, i){
        var o = old[i], tx = p.nextElementSibling, n; halt(p); halt(tx); n = p.getBoundingClientRect(); if(!vis(n)) return;
        if(vis(o)) p.animate([{transform:"translate("+(o.left-n.left)+"px,"+(o.top-n.top)+"px) scale("+o.width/n.width+")"}, {transform:"none"}], {duration:380, easing:EASE});
        else p.animate([{opacity:0}, {opacity:1}], {duration:300, delay:80, fill:"backwards"});
        tx.animate([{opacity:0}, {opacity:0}, {opacity:1}], {duration:380, easing:"ease-out"});
      });
      feed(8); idle();
    }

    // ---------- страница ----------
    // Шапка у книги одна: при смене страницы меняется только содержимое, вкладки и ряд остаются на месте (узел под пальцем не исчезает)
    function insert(html, t, now){
      var st = stack(), nav = st && st.querySelector(".ic-kl-nav"), was = root.querySelector(":scope > .ic-kl-in");
      if(nav && was && nav.klKey === C.name+key){ was.insertAdjacentHTML("afterend", html); m = was.nextElementSibling; was.remove(); H.placed(false); }
      else { root.innerHTML = shell()+html; m = root.querySelector(":scope > .ic-wrap"); nav = root.querySelector(".ic-kl-nav"); nav.klKey = C.name+key; bindNav(nav); bindRow(root.querySelector(".ic-kl-gr")); now = true; H.placed(true); }
      m.classList.add("ic-kl-in"); return now;
    }
    function build(t, full){
      data(); insert(page(t, 0, "", full), t); m.klH = m.querySelector("[data-sh]") ? hk(t) : ""; m.klT = t; leaf = false; hs = []; fill(t);
      var sw = m.querySelector(".ic-kl-sw"), me = m; if(sw){
        sw.addEventListener("click", function(e){ var b = e.target.closest("button"); if(b) setView(b.getAttribute("data-v")); });
        var fix = function(){ pill(sw, sw.querySelector('[aria-pressed="true"]'), true); }; fix();
        if(window.ResizeObserver){ var rp = new ResizeObserver(function(){ if(m !== me) rp.disconnect(); else fix(); }); all("button", sw).forEach(function(b){ rp.observe(b); }); }
      }
      function ok(){ return !(fl || G || cover || leaf || sig() === sized); }
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(m !== me){ ro.disconnect(); return; } if(!ok()) return; requestAnimationFrame(function(){ if(m !== me || !ok()) return; var k = lock; drop(); if(m.klH) hydrate(true); measure(); if(k > 0) H.scroll(Y(k)); put(k >= 0 ? W.c[k] : at(place())); idle(); }); }); parts().forEach(function(e){ ro.observe(e); }); }   // шрифт пришёл позже разметки
    }
    function halt_(){ clearTimeout(idleT); clearTimeout(rest); stopNear(); fl = null; G = null; tch = null; uncover(); if(m){ halt(m); m.style.transform = m.style.opacity = ""; } drop(); near_ = []; }
    var W0 = VW(); window.addEventListener("resize", function(){
      if(VW() === W0) return; W0 = VW(); queued = 0;
      if(X && !X.turn && !X.released && X.finish) X.finish();   // поворот посреди перехода: сначала ставим страницу, потом убираем слой
      cancel_(); if(m) halt(m); stopNear(); if(!m || !m.isConnected) return; if(leaf && art){ size(); put(W.c[W.near < 0 ? 0 : W.near]); ahead(); } if(fl) fl.end(); G = tch = null; uncover(); m.style.transform = ""; drop(); if(!on()) return;
      var k = here(), sw = m.querySelector(".ic-kl-sw"); if(sw) pill(sw, sw.querySelector('[aria-pressed="true"]'), true); size(); measure(); if(k) H.scroll(Y(k)); lock = k ? k : -1; put(W.c[k]); idle();
    });

    return {
      // страница вкладки целиком и сразу: прямой заход, «назад», возврат, смена языка. Место ставит сайт, потом settle()
      mount:function(t, full){ var d; data(); wallKeep(t); halt_(); d = D.by[tab] && D.by[t] ? Math.sign(D.by[t].i - D.by[tab].i) : 0; var had = !!stack() && !!W.el && W.el.isConnected; art = null; queued = 0; menuShow(false); build(t, full); mark(t, d, !had); lock = -1; seen = {t:t, k:0}; want = {t:t, k:0}; measure(); feed(8); },
      settle:function(){ if(!on() || fl) return; if(!hs.length) measure(); hydrate(); lock = -1; put(at(Math.round(place()))); seen.k = W.near; feed(8); idle(); },
      // статья (эмблема i): вкладка выбрана, ряд групп на месте, выделена её группа, внизу меню
      leaf:function(i){ data(); halt_(); var t = C.article(i).t, was = leaf && tab === t, now = insert(article(i), t); leaf = true; art = i; tab = t; hs = []; cur.forEach(function(i){ var x = thumb(i); if(x.st === 1){ x.st = 0; x.removeAttribute("src"); } }); cur = []; var k = item(t, i).k; seen = {t:t, k:k}; want = {t:t, k:k}; mark(t, 0, now); lock = k; if(was) spin(W.c[k], 300); else put(W.c[k]); menuShow(true); if(!X) ahead(); },
      // переход: что показать (o) и чем поставить настоящую страницу (swap)
      go:function(o, swap){ data(); if(o.kind === "in" || o.kind === "leaf" || o.kind === "step") o.html = article(o.id); go_(o, swap); },
      turn:function(d){ turn(d); },
      exit:function(){ cancel_(); queued = 0; stopNear(); menuShow(false); halt_(); },
      show:function(t){ data(); show(t); },
      stop:halt_,
      row:function(i){ var r = item(tab, i); if(r) hydrate(r.k); return m.querySelector('.ic-kl-row[data-id="'+i+'"]'); },
      strip:function(x){ stripLoad(x.id); return strip(x); },   // та же строка-картинка для статьи
      jump:jump, setView:setView, anchor:anchor, anchorY:anchorY,
      view:function(){ return view; }, tab:function(){ return tab; }, seen:function(){ return leaf ? null : seen.t; }, isLeaf:function(){ return leaf; }, loaded:function(i){ return !!pics[i] && pics[i].st === 2; }, top:TOP, el:function(){ return m; }
    };
  };
})();
