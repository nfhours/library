/* Listy — книга листами: вкладки, ряд групп под ними, страницы, которые листаются вбок, рамки групп, список и плитка, конец части.
   Один набор настроек на книгу, описание и снимки видов — _docs/shablon-knigi.md. Про конкретные книги модуль ничего не знает.
   Грузится только для книги, которая им пользуется (app.js, camLib), вместе с listy.css. Классы ic-kl-*.

   Как устроено листание. Уходит сама страница, рядом едет лист: такая же разметка соседней группы, собранная и нарисованная заранее за краем экрана,
   поэтому пустого места не бывает. Лист прозрачный, бумага одна, позади всего, и относительно экрана стоит (listy.css): шва нет. Когда лист встал, страница под ним переходит
   на то же место (она в это время не видна), и лист снимается: на экране не меняется ни одной точки. */
(function(){
  "use strict";
  var PAD = 12, EDGE = 24, GAP = 14, B = 150;
  function clamp(v, a, b){ return Math.min(b, Math.max(a, v)); }
  function mix(a, b, p){ return a + (b - a)*p; }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function all(s, e){ return [].slice.call(e.querySelectorAll(s)); }
  function halt(e){ if(e && e.getAnimations) e.getAnimations().forEach(function(a){ a.cancel(); }); }
  function topOf(e){ var y = 0; while(e){ y += e.offsetTop; e = e.offsetParent; } return y; }   // место на странице; сдвиг идущей анимации в него не входит
  // пружина общая с «Мотивами» (app.js, ICPr): длительности ходов
  var Pr = window.ICPr, T_LIST = 640, T_BACK = 560, T_ROW = 600;
  function xNow(e){ return new DOMMatrix(getComputedStyle(e).transform).m41; }
  function ride(e, a, b, ms, v){ return Pr.run(e, function(p){ return {transform:"translate3d("+(a + (b - a)*p).toFixed(2)+"px,0,0)"}; }, ms, v); }   // v — скорость пальца, доля пути за мс
  function VW(){ return document.documentElement.clientWidth; }                                  // не innerWidth: он меняется, пока сбоку едет лист

  window.Listy = function(C){
    var H = C.host, root = H.root, D = null, key = null, m = null, tab = "", leaf = false;
    var view = "list", hs = [], lock = -1, rest = 0, sized = 0;
    var seen = {t:null, k:0}, want = {t:null, k:0};
    var P = {}, fl = null, cover = null, G = null, tch = null, skip = -1e9, idleT = 0;
    var W = {el:null, c:[], w:[], n:0, full:0, x:0, s:0, tx:0, ts:0, near:-1, raf:0, soft:0, fling:0, drag:null};
    try{ view = localStorage.getItem(C.viewKey) === "grid" ? "grid" : "list"; }catch(e){}

    // ---------- данные ----------
    function data(){ if(key !== H.key()){ key = H.key(); D = C.data(); D.by = {}; D.tabs.forEach(function(t, i){ t.i = i; D.by[t.id] = t; if(t.plates) plates_(t); if(t.wall) t.groups = [{name:t.label, bare:true, html:wall(t)}]; }); } return D; }
    function navT(t){ return D.by[t].under || D.by[t].fam || t; }
    function kin(t){ var f = D.by[t].fam; return f ? D.tabs.filter(function(x){ return x.fam === f; }) : null; }
    function O(t){ var K = kin(t || tab); return K ? K.indexOf(D.by[t || tab]) : 0; }
    function rows(t){ return kin(t) || names(t); }                                          // вкладка в шапке: у темы это вкладка со стеной
    function vw(t){ return D.by[t].view || view; }                                          // у вкладки может быть один вид, без переключателя
    function names(t){ return D.by[t].groups; }
    function listed(t){ return !!D.by[t].groups[0].items; }
    // стена маленьких листов (tabs.plates): в ряду — каждый step-й лист, лист открывается своей страницей (статья особого вида: article). pi — листы, gi — гравюры на них
    function plates_(t){
      var p = t.plates, k; t.groups = []; t.pi = {}; t.gi = {}; t.order = p.list.map(function(x){ return x.id; });
      for(k = 0; k*p.step < p.list.length; k++) t.groups.push({name:p.list[k*p.step].n, items:p.list.slice(k*p.step, (k+1)*p.step)});
      t.groups.forEach(function(g, k){ g.items.forEach(function(x){ t.pi[x.id] = {x:x, k:k}; x.items.forEach(function(y){ t.gi[y.id] = {x:y, k:k, p:x.id}; }); }); }); t.flat = [].concat.apply([], p.list.map(function(x){ return x.items.map(function(y){ return y.id; }); }));
    }
    function plateTab(i){ return D.tabs.filter(function(t){ return t.pi && t.pi[i]; })[0]; }
    function onWall(){ return !leaf && !!m && !!D.by[tab] && !!D.by[tab].plates; }
    function ids(t){ if(D.by[t].flat) return D.by[t].flat; var o = []; names(t).forEach(function(g){ (g.items||[]).forEach(function(x){ o.push(x.id); }); }); return o; }
    function vars(){ var s = "", k; for(k in C.colors) s += "--kl-"+k+":"+C.colors[k]+";"; return s+cut_; }
    // рамка 5, «вырезанные углы»: двойная линия, внешняя 1,5, внутренняя 1. Рисунок для border-image, углы по 20 точек, сверху пустые 5: почему — listy.css. Цвет — настройка corner
    var cut_ = '--kl-cut:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="65" fill="none" stroke="'+(C.colors.corner || C.colors.line)+'"><g transform="translate(0 5)"><path stroke-width="1.5" d="M15 1H45A14 14 0 0 0 59 15V45A14 14 0 0 0 45 59H15A14 14 0 0 0 1 45V15A14 14 0 0 0 15 1Z"/><path stroke-width="1" d="M18 5H42A13 13 0 0 0 55 18V42A13 13 0 0 0 42 55H18A13 13 0 0 0 5 42V18A13 13 0 0 0 18 5Z"/></g></svg>')+'");';
    function frame(t){ return D.by[t].frame || C.frame; }                                   // у вкладки может быть свой вид рамки
    function end(t){ return C.end === 5 && frame(t) === 5 ? 2 : C.end; }                    // картина на нижней линии: у рамки 5 линию не разорвать, картина встаёт под рамкой

    // ---------- разметка: одна и та же для страницы и для листа ----------
    // строка-картинка: полоса, вырезанная из книги, кусками по словам, чтобы переносилась. Куски [x, ширина, пробел] — в точках скана, высота полосы 122; масштаб --s в listy.css
    var strips = {};   // id -> {im, ok}
    function strip(x){
      if(pics[x.id] && pics[x.id].st) stripLoad(x.id); var s = x.strip, o = strips[C.strip(x.id)];
      return '<span class="ic-kl-or" data-r="'+esc(x.id)+'"'+(s.cls ? ' data-st="'+esc(s.cls)+'"' : "")+(s.lang ? ' lang="'+esc(s.lang)+'"' : "")+' role="img" aria-label="'+esc(s.alt)+'" style="--W:'+s.w+';--M:'+Math.max.apply(null, s.p.map(function(a){ return a[1]; }))+(o && o.ok ? ";--u:url("+esc(o.im.src)+")" : "")+'">'+s.p.map(function(a){ return '<u style="--x:'+a[0]+';--w:'+a[1]+';--g:'+Math.min(a[2], 44)+'"></u>'; }).join("")+'</span>';
    }
    function stripLoad(i){
      if(!C.strip || strips[C.strip(i)]) return; var a = C.strip(i), o = strips[a] = {im:new Image(), ok:false};   // у каждого языка своя полоса: ключ — адрес файла
      o.im.onload = function(){ o.ok = true; if(C.strip(i) === a) all('.ic-kl-or[data-r="'+i+'"]', document).forEach(function(e){ e.style.setProperty("--u", "url("+o.im.src+")"); }); };
      o.im.onerror = function(){ delete strips[a]; o.n = 1; setTimeout(function(){ if(document.querySelector('.ic-kl-or[data-r="'+i+'"]')) stripLoad(i); }, 2500); };
      o.im.src = a;
    }
    // стена: большие гравюры-двери, по одной на тему
    function wall(t){
      return '<div class="ic-kl-wl"><h1 data-anchor="h">'+esc(t.title)+'</h1><p class="ic-kl-lead">'+esc(t.lead)+'</p><div class="ic-kl-wall">'+t.wall.map(function(x){
        return '<a href="'+esc(x.href)+'" data-anchor="w'+esc(x.id)+'" draggable="false"><img src="'+esc(x.src)+'" width="'+x.w+'" height="'+x.h+'" alt="" decoding="sync"><b>'+esc(x.title)+'</b><span>'+esc(x.text)+'</span></a>'; }).join("")+'</div></div>';
    }
    function row(x){
      if(x.strip) return '<a class="ic-kl-row ic-kl-srow'+(x.title ? "" : " ic-kl-nob")+'" href="'+esc(x.href)+'" data-id="'+esc(x.id)+'" data-anchor="r'+esc(x.id)+'" draggable="false"><span class="ic-kl-pic"></span>'+
        '<span class="ic-kl-tx">'+strip(x)+(x.title ? '<b>('+esc(x.title)+')'+(x.mark ? '<small>'+esc(x.mark)+'</small>' : "")+'</b>' : "")+'<i>'+esc(x.text)+'</i></span></a>';
      return '<a class="ic-kl-row" href="'+esc(x.href)+'" data-id="'+esc(x.id)+'" data-anchor="r'+esc(x.id)+'" draggable="false"><span class="ic-kl-pic"></span>'+
        '<span class="ic-kl-tx"><b>'+esc(x.title)+'</b>'+(x.motto ? '<i>'+esc(x.motto)+'</i>' : "")+'<span>'+esc(x.text)+'</span></span></a>';
    }
    function plateRow(t, a){ return a ? Math.floor(a*D.by[t].plates.step/cols(t))*cols(t) : 0; }   // лист, с которого начинается строка стены, где стоит лист группы a
    function cols(t){ var p = D.by[t].plates; return window.matchMedia("(min-width:620px)").matches ? p.wide || p.cols : p.cols; }
    function few(t){ return cols(t)*(Math.ceil(tall()/120) + 1); }
    function plates(t, a, n){
      var p = D.by[t].plates;
      return '<section class="ic-kl-sec ic-kl-bare"><div class="ic-kl-pw" data-step="'+p.step+'" style="--pc:'+p.cols+';--pcw:'+(p.wide || p.cols)+'">'+p.list.slice(a, a+n).map(function(x){
        return '<a class="ic-kl-pc" href="'+esc(x.href)+'" data-id="'+esc(x.id)+'" data-anchor="p'+esc(x.id)+'" aria-label="'+esc(x.label)+'" draggable="false"><span class="ic-kl-pb">'+x.items.map(function(y){ return '<span class="ic-kl-pic" data-p="'+esc(y.id)+'"></span>'; }).join("")+'</span><b>'+esc(x.label)+'</b></a>'; }).join("")+'</div></section>';
    }
    // у строки номер гравюры на самой строке, на стене листов — у каждого круга
    function pid(s){ return s.getAttribute("data-p") || s.parentNode.getAttribute("data-id"); }
    function pidSel(i){ return '.ic-kl-row[data-id="'+i+'"] > .ic-kl-pic,.ic-kl-pic[data-p="'+i+'"]'; }
    function rowSel(i){ return '.ic-kl-row[data-id="'+i+'"],.ic-kl-pc[data-id="'+i+'"]'; }
    function group(g, k, cap, sh){
      if(sh) return '<fieldset role="group" class="ic-kl-sec" data-g="'+k+'" data-anchor="g'+k+'" data-sh style="min-height:'+sh+'px"><legend><h2>'+esc(g.title || g.name)+'</h2></legend><div class="ic-kl-rows"></div></fieldset>';
      if(g.subs) return subs_(g, k, cap); var b = g.items ? '<div class="ic-kl-rows">'+(cap ? g.items.slice(0, cap) : g.items).map(row).join("")+'</div>' : g.html;
      if(g.bare) return '<section class="ic-kl-sec ic-kl-bare" data-g="'+k+'">'+b+'</section>';
      return '<fieldset role="group" class="ic-kl-sec" data-g="'+k+'" data-anchor="g'+k+'"><legend><h2>'+esc(g.title || g.name)+'</h2></legend>'+b+'</fieldset>';
    }
    function subs_(g, k, cap){
      var left = cap || 1e9; return '<section class="ic-kl-sec ic-kl-bare ic-kl-big" data-g="'+k+'">'+(g.solo ? "" : '<h2 data-anchor="g'+k+'">'+esc(g.title || g.name)+'</h2><p class="ic-kl-lead">'+esc(g.lead||"")+'</p>')+g.subs.map(function(s){
        if(left <= 0) return ""; var l = s.items.slice(0, left); left -= l.length; return '<fieldset role="group" class="ic-kl-sec ic-kl-sub"><legend><h2>'+esc(s.name)+'</h2></legend><div class="ic-kl-rows">'+l.map(row).join("")+'</div></fieldset>'; }).join("")+'</section>';
    }
    function head(t){
      var T = D.by[t]; if(!listed(t)) return "";
      return '<div class="ic-kl-hd"><h1 data-anchor="h">'+esc(T.title)+'</h1><p class="ic-kl-lead">'+esc(T.lead)+'</p>'+
        (T.view || T.plates ? "" : '<div class="ic-kl-sw" role="group" aria-label="'+esc(D.viewsLabel)+'"><i class="ic-kl-pl"></i>'+["list","grid"].map(function(v, n){ return '<button type="button" data-v="'+v+'" aria-pressed="'+(v === view)+'">'+esc(D.views[n])+'</button>'; }).join("")+'</div>')+'</div>';
    }
    function pic(e, cls){ return '<img class="'+cls+'" src="'+esc(e.src)+'" width="'+e.w+'" height="'+e.h+'" alt="'+esc(e.alt||"")+'" decoding="sync">'; }
    function fin(t){
      var T = D.by[t], e = T.end, n = D.tabs[T.i+1], v = end(t), h = ""; if(T.nofin) return "";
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
    function secs(t, a, b, cap){ if(D.by[t].plates) return plates(t, plateRow(t, a), cap ? few(t) : 1e9); return names(t).slice(a, b).map(function(g, i){ return group(g, a+i, cap); }).join(""); }
    function open_(t){ return '<div class="ic-wrap ic-kl '+(D.by[t].cls||"")+'" data-air="'+(C.air||"")+'" data-frame="'+frame(t)+'" data-end="'+end(t)+'" style="'+esc(vars())+'">'; }
    function page(t, y, i, full){ return open_(t)+(D.pre||"")+head(t)+'<div class="ic-kl-secs ic-kl-'+vw(t)+'">'+(full ? secs(t, 0, names(t).length) : secsV(t, y, i))+'</div>'+fin(t)+'</div>'; }

    // ---------- шапка ----------
    function stack(){ return root.querySelector(":scope > .ic-stack"); }
    function TOP(){ var s = stack(); return s ? s.offsetHeight + (W.el ? W.el.offsetHeight - 1 : 0) : 0; }   // низ ряда: край на 1px заходит под вкладки
    function shell(){
      return '<div class="ic-stack ic-kl-stack" id="ic-stack" style="'+esc(vars())+'"><nav class="ic-booktabs ic-kl-nav" id="ic-booktabs" aria-label="'+esc(D.navLabel)+'"><div class="ic-bt-tabs"><i class="ic-kl-pl"></i>'+
        D.tabs.filter(function(t){ return !t.under && (!t.fam || t.fam === t.id); }).map(function(t){ return '<a href="'+esc(t.href)+'" data-t="'+esc(t.id)+'" draggable="false"><span class="ic-bt-label">'+esc(t.top || t.label)+'</span></a>'; }).join("")+
        '</div></nav><nav class="ic-kl-gr ic-kl-off" aria-label="'+esc(D.rowLabel)+'"><div class="ic-kl-gin"><div class="ic-kl-grs"></div><div class="ic-kl-lens" aria-hidden="true"><div class="ic-kl-grs"></div></div></div></nav></div><div id="ic-rb-dim"></div>';
    }
    // подложка едет к выбранному сразу, в момент нажатия
    function pill(box, b, now){
      var p = box && box.querySelector(".ic-kl-pl"); if(!p || !b) return;
      var rb = b.getBoundingClientRect(), rp = p.offsetParent && p.offsetParent.getBoundingClientRect(), w1 = rp && rb.width || b.offsetWidth, x1 = rp && rb.width ? rb.left - rp.left - p.offsetParent.clientLeft : b.offsetLeft; if(   // доли точки не округляются: подложка ровно по слову
        now && p.klX === x1 && p.klWd === w1 && p.klA) return;   // уже едет туда же: мерку шрифта ход не сбивает
      var had = p.style.width, w0 = had ? p.getBoundingClientRect().width : w1, x0 = had ? xNow(p) : x1; halt(p); p.klA = null; p.klX = x1; p.klWd = w1;
      p.style.width = w1+"px"; p.style.transform = "translateX("+x1+"px)"; if(now || H.still() || !had) return;
      if(w0 !== w1) Pr.run(p, function(q){ return {width:(w0 + (w1 - w0)*q).toFixed(2)+"px"}; }, T_ROW).onfinish = function(){ this.cancel(); };
      var a = p.klA = Pr.run(p, function(q){ return {transform:"translateX("+(x0 + (x1 - x0)*q).toFixed(2)+"px)"}; }, T_ROW); a.onfinish = function(){ a.cancel(); if(p.klA === a) p.klA = null; };
    }
    function navOn(t, now){
      var box = stack().querySelector(".ic-bt-tabs"), on, n = navT(t);
      all("a", box).forEach(function(a){ var y = a.getAttribute("data-t") === n; if(y) on = a; a.classList.toggle("on", y); if(y) a.setAttribute("aria-current", n === t ? "page" : "true"); else a.removeAttribute("aria-current"); });
      pill(box, on, now);
    }
    function rowShow(on){ if(!W.el) return; W.el.classList.toggle("ic-kl-off", !on); stack().classList.toggle("ic-kl-gron", on); }
    // новые слова в ряду: d — откуда приезжают, 0 — сразу
    function mark(t, d, now){
      var k = key+"|"+(D.by[t].fam || t), fresh = W.k !== k; tab = t; navOn(t, now); rowShow(!D.by[t].wall && !D.by[t].norow);
      if(fresh){
        W.k = k; stopRow(); clearTimeout(rest); W.drag = null;
        if(D.by[t].norow && d && !now && W.trk.firstChild) return;   // ряд уходит: слова в нём прежние, пока он гаснет
        W.trk.innerHTML = rows(t).map(function(g, i){ return '<button type="button" data-g="'+i+'">'+esc(g.name)+'</button>'; }).join("");
        W.tr2.innerHTML = rows(t).map(function(g){ return '<span>'+esc(g.name)+'</span>'; }).join("");
        size(); W.near = -1; put(W.c[O(t)]);
        if(d && !now && !H.still()){ halt(W.inn); W.inn.animate({opacity:[0,1]}, {duration:300, easing:"ease"}); Pr.run(W.inn, function(q){ return {transform:"translateX("+(d*46*(1 - q)).toFixed(2)+"px)"}; }, T_ROW).onfinish = function(){ this.cancel(); }; }   // обёртка шириной в экран, не длинная лента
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
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(!nav.isConnected){ ro.disconnect(); return; } pill(box, box.querySelector("a.on"), true); if(rowOn() && !fl && !G && (left() !== W.l || right() !== W.r)){ size(); put(W.c[O() + here()]); } }); all("a", box).forEach(function(a){ ro.observe(a); }); }   // шрифт и стили пришли позже, поворот экрана
    }

    // ---------- ряд групп ----------
    // x — где выделение, s — насколько сдвинут ряд. Ряд прижат к левому краю, в середине выделение стоит по центру, в конце уходит вправо.
    // Выделение — слой во всю ширину со второй, белой копией ряда; двигается только его clip-path: менять ширину по кадрам нельзя, на iPhone ползунок тормозит.
    // Лента названий намного шире экрана, поэтому своего слоя у неё нет (ни will-change, ни translate3d): Safari рисует такой слой плитками и при скачке прокрутки
    // на 1–2 кадра роняет слова. Слой только у самого ряда, он шириной в экран.
    function left(){ var a = VW() < 760 ? null : stack().querySelector(".ic-bt-tabs a"); return a ? Math.round(a.getBoundingClientRect().left) : PAD; }   // широкий экран: ряд начинается ровно под первой вкладкой
    function fit(x){ return clamp(x - VW()/2, -W.l, Math.max(-W.l, W.full - VW() + PAD)); }
    function size(){ var b = all("button", W.trk); W.l = left(); W.r = right(); even(b); W.n = b.length; W.w = b.map(function(e){ return e.offsetWidth; }); W.c = b.map(function(e, i){ return e.offsetLeft + W.w[i]/2; }); W.full = W.c[W.n-1] + W.w[W.n-1]/2; }
    function right(){ var a = VW() < 760 ? [] : all(".ic-bt-tabs a", stack()), e = a[a.length-1]; return e ? VW() - Math.round(e.getBoundingClientRect().right) : PAD; }
    // even: все названия помещаются — встают ровно по ширине, промежутки одинаковые (поле внутри 14, в тесноте до 9). Не помещаются — отступы обычные, ряд листается
    function even(b){
      var e = W.el.style, n = b.length, A = VW() - W.l - W.r, T, p; e.removeProperty("--kl-rp"); e.removeProperty("--kl-rg"); if(!C.even || n < 2) return;
      T = b.reduce(function(s, x){ return s + x.getBoundingClientRect().width - 2*parseFloat(getComputedStyle(x).paddingLeft); }, 0);
      p = Math.min(14, Math.floor((A - T - 4*(n-1))/n)/2); if(p < 9) return;
      e.setProperty("--kl-rp", p+"px"); e.setProperty("--kl-rg", Math.floor((A - T - 2*n*p)/(n-1)*100)/100+"px");
    }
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
      W.tx = x; W.ts = fit(x); if(H.still()){ put(x); return; } if(W.raf && (W.soft || performance.now() < softRow + T_ROW)) return; stopRow(); W.soft = 1;   // ряд уже едет: место назначения поправлено на ходу
     
      anim(function(t, d){ var q = 1 - Math.exp(-d/45), on; W.x += (W.tx - W.x)*q; W.s += (W.ts - W.s)*q; on = Math.abs(W.tx - W.x) > .3 || Math.abs(W.ts - W.s) > .3; if(!on){ W.x = W.tx; W.s = W.ts; W.soft = 0; } draw(); return on; });
    }
    function spin(x, ms){
      if(H.still()){ put(x); return; } stopRow(); W.tx = x; W.ts = fit(x); var a = W.x, b = W.s, t0 = 8;
      anim(function(t, d){ t0 += Math.min(d, 34); var p = clamp(t0/ms, 0, 1), e = Pr.at(p); W.x = mix(a, W.tx, e); W.s = mix(b, W.ts, e); draw(); return p < 1; });   // длинный кадр (страница собирается) ход не перескакивает
    }
    function bindRow(el){
      W.el = el; W.inn = el.firstChild; W.trk = W.inn.firstChild; W.lens = W.inn.lastChild; W.tr2 = W.lens.firstChild; W.k = ""; W.drag = null;
      [el, W.inn, W.lens].forEach(function(e){ e.addEventListener("scroll", function(){ e.scrollLeft = 0; }); });   // где нет overflow:clip
      el.addEventListener("pointerdown", function(e){
        if(e.button || !rowOn()) return; var b = e.target.closest("button");
        W.drag = {id:e.pointerId, x0:e.clientX, s:W.s, on:false, px:e.clientX, pt:e.timeStamp, v:0, k:b && !W.fling ? +b.getAttribute("data-g") : -1}; if(W.fling) stopRow();
      });
      el.addEventListener("click", function(e){ var b = e.target.closest("button"); if(b && performance.now() - W.skip > 700) jump(+b.getAttribute("data-g")); });   // клавиатура и помощники чтения; палец и мышь — по pointerup
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(W.el !== el || !el.isConnected){ ro.disconnect(); return; } if(!rowOn()) return; requestAnimationFrame(function(){ if(W.el !== el || !rowOn()) return; if(fl || G || W.drag){ W.late = true; return; } var f = W.full; size(); if(W.full !== f) put(W.c[O() + here()]); }); }); ro.observe(W.trk); }   // late: шрифт пришёл во время движения — мерка сразу после него (idle)
      // Safari, бывает, не присылает pointerup, если палец с ряда ушёл в прокрутку страницы: ряд считал, что палец всё ещё на нём, и стоял. Конец касания проверяется и по touch-событиям
      ["touchend","touchcancel"].forEach(function(n){ el.addEventListener(n, function(e){ var g = W.drag; if(g && !held(e)) setTimeout(function(){ if(W.drag === g) rowUp({pointerId:g.id, type:"pointercancel", timeStamp:g.pt + 1e3}); }, 60); }, {passive:true}); });
    }
    W.skip = -1e9;
    function held(e){ return [].some.call(e.touches, function(q){ return q.target.closest && q.target.closest(".ic-kl-gr"); }); }
    document.addEventListener("touchstart", function(e){ var g = W.drag; if(g && !held(e)) rowUp({pointerId:g.id, type:"pointercancel", timeStamp:g.pt + 1e3}); }, {passive:true, capture:true});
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
    function heads(e){ var w = e.querySelector(".ic-kl-pw"), s = w && +w.getAttribute("data-step"); if(!w) return all(".ic-kl-sec:not(.ic-kl-sub)", e); return [].filter.call(w.children, function(x, i){ return i % s === 0; }); }
    // длинное название: чуть меньше буквы именно у него; если и так тесно — две строки
    function fitNames(r){
      var h = all("legend h2", r); h.forEach(function(e){ e.style.fontSize = ""; e.classList.remove("ic-kl-two"); });
      h.map(function(e){ var f = e.closest("fieldset"), c = getComputedStyle(e), p = e.offsetWidth - e.clientWidth + parseFloat(c.paddingLeft)*2; return [e, f.clientWidth - 48, e.offsetWidth, parseFloat(c.fontSize), p]; })
        .forEach(function(x){ if(x[2] <= x[1]) return; var fs = Math.floor(x[3]*(x[1] - x[4])/(x[2] - x[4])*2)/2; if(fs >= 21) x[0].style.fontSize = fs+"px"; else { x[0].style.fontSize = Math.min(x[3], 24)+"px"; x[0].classList.add("ic-kl-two"); } });
    }
    // высоты кусков целые: заголовок на странице и на листе стоит точка в точку, снятие листа не видно
    function whole(r){
      fitNames(r); var w = r.querySelector(".ic-kl-pw"); if(w){ w.style.gridAutoRows = ""; w.style.gridAutoRows = Math.ceil(w.firstChild.getBoundingClientRect().height - .01)+"px"; }
      var s = all(".ic-kl-hd,.ic-kl-sec:not([data-sh]),.ic-kl-fin", r); s.forEach(function(e){ e.style.minHeight = ""; });
      s.map(function(e){ return Math.ceil(e.getBoundingClientRect().height - .01); }).forEach(function(v, i){ s[i].style.minHeight = v+"px"; });
    }
    function tall(){ return Math.max(window.innerHeight, parseFloat(document.documentElement.style.getPropertyValue("--ic-vh")) || 0); }   // наибольшая высота окна: адресная строка Safari запас внизу не меняет
    function measure(){
      if(!on()) return; if(m.klH && m.klH !== hk(tab)) hydrate(true); whole(m); hs = heads(m).map(topOf); m.klW = geo(m); wallPics();
      if(C.lazy && D.by[tab].view && !m.querySelector("[data-sh]")) HC[hk(tab)] = {h:heads(m).map(function(e){ return e.offsetHeight; }), y:hs};
      var e = m.lastElementChild; m.style.paddingBottom = Math.max(70, Math.ceil(tall() - TOP() - GAP - (topOf(e) + e.offsetHeight - hs[hs.length-1])))+"px";   // последняя группа тоже встаёт под шапку
      sized = sig();
    }
    // ---------- стена листов: круги стоят только рядом с экраном, место под них есть всегда ----------
    function geo(e){ var w = e.querySelector(".ic-kl-pw"), c = w && w.children, n = 1; if(!w) return null; while(c[n] && c[n].offsetTop === c[0].offsetTop) n++; return {c:c, y:topOf(c[0]), n:n, h:c[n] ? c[n].offsetTop - c[0].offsetTop : c[0].offsetHeight, a:-1, b:-1}; }
    function band(q, y, up, dn){ var h = window.innerHeight; return [clamp(Math.floor((y - up*h - q.y)/q.h)*q.n, 0, q.c.length), clamp((Math.floor((y + dn*h - q.y)/q.h) + 1)*q.n, 0, q.c.length)]; }
    function wallPics(){
      var q = m && m.klW, r, o, i; if(!q || leaf) return; r = band(q, window.scrollY, 1.5, 2.5); if(r[0] === q.a && r[1] === q.b) return; q.a = r[0]; q.b = r[1]; o = band(q, window.scrollY, 4, 5);
      for(i = 0; i < q.c.length; i++){
        if(i >= r[0] && i < r[1]){ if(!q.c[i].klOn){ q.c[i].klOn = true; pics_(q.c[i], tab); } }
        else if(q.c[i].klOn && (i < o[0] || i >= o[1])){ q.c[i].klOn = false; all(".ic-kl-pic", q.c[i]).forEach(function(s){ if(s.firstChild) s.firstChild.remove(); s.classList.remove("ic-kl-ok"); }); }
      }
    }
    // копия стены в слое или на соседнем листе: круги только там, где их видно
    function copyBand(e, y){ var q = geo(e), r = band(q, y, .1, 1.1); for(var i = r[0]; i < r[1]; i++) all(".ic-kl-pic", q.c[i]).forEach(copy); }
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
    var wallY = 0, softRow = 0;   // softRow — до какого времени ряд едет на место, а не ставится (пришли из статьи той же вкладки)
    function wallKeep(t){ var w = D.by[tab]; if(D.by[t].wall) return; if(!D.by[t].under) wallY = 0; else if(w && w.wall && !leaf && on()) wallY = window.scrollY; }
    function Y(k){ return k ? Math.max(0, Math.round(hs[k] - TOP() - GAP)) : 0; }
    function place(){   // где мы: число с дробью; последние 150 точек перед новым заголовком его название плавно въезжает на место
      var y = window.scrollY + TOP() + 30, i = 0, b, p; while(i < hs.length-1 && hs[i+1] <= y) i++; if(i >= hs.length-1) return i;
      b = Math.min(B, (hs[i+1] - hs[i])*.6); p = clamp((y - hs[i+1] + b)/b, 0, 1); return i + p*p*(3 - 2*p);
    }
    // Группа выделена нажатием (lock), пока страница стоит там, куда её поставили. Ушла сама — ряд снова идёт за ней, чем бы её ни прокрутили:
    // касание, начатое на ряду, замок раньше не снимало, и ряд стоял
    var aim = {y:0, t:0};
    function to(y, soft){ var e = document.documentElement; H.scroll(y, soft); aim = soft ? {y:Math.min(y, e.scrollHeight - window.innerHeight), t:performance.now() + 1500} : {y:window.scrollY, t:0}; }
    function unlock(){ if(lock < 0) return; var d = Math.abs(window.scrollY - aim.y); if(d <= 1) aim.t = 0; else if(d > 6 && performance.now() > aim.t) lock = -1; }
    var fedAt = 0;
    function here(){ return lock >= 0 ? lock : clamp(W.near - O(), 0, names(tab).length-1); }   // группа, от которой листаем, — та, что выделена
    window.addEventListener("scroll", function(){
      if(cover && cover.leaf && !G && Math.abs(window.scrollY - cover.y) > 1) uncover();
      if(!on()) return; if(m.klH && hs.length) hydrate(); if(m.klW) wallPics(); if(cover && Math.abs(window.scrollY - cover.y) > 1 && !cover.hush) uncover();
      if(!hs.length || fl || G) return; unlock(); if(W.drag && W.drag.on) return; clearTimeout(rest);
      rest = setTimeout(function(){ if(!on() || fl || G) return; if(lock < 0 && !W.drag && !W.fling) go(W.c[O() + Math.round(place())]); feed(8); idle(); }, 170);
      if(lock < 0) go(at(O() + place())); if(C.lazy && performance.now() - fedAt > 120){ fedAt = performance.now(); feed(8); }
    }, {passive:true});
    ["touchmove","wheel","keydown"].forEach(function(n){ window.addEventListener(n, function(e){ if(!fl && !G && !(e.target && e.target.closest && e.target.closest(".ic-stack"))) lock = -1; }, {passive:true}); });

    // ---------- гравюры списка ----------
    // Каждая живёт одним узлом на всё время книги: вернулись к части — она уже нарисована. Нажатий загрузка не держит: первые восемь сразу, остальные по четыре,
    // видимые раньше прочих, потом первый экран соседних листов, остаток части и начало других вкладок. Пока гравюры нет, на её месте мягкий круг.
    var pics = {}, near_ = [], cur = [], armed = false;
    function thumb(id){
      var im = pics[id]; if(im) return im; im = pics[id] = new Image(); im.width = im.height = C.thumbSize || 400; im.decoding = "sync"; im.draggable = false; im.st = 0; im.klId = id;   // 0 — ждёт, 1 — грузится, 2 — есть, 3 — сбой
      im.addEventListener("load", function(){
        if(im.st !== 1) return; im.st = 2; var show = function(){ if(im.st === 2 && im.parentNode) im.parentNode.classList.add("ic-kl-ok"); };
        if(onWall() && im.decode) im.decode().then(show, show); else show();   // на стене кругов много: раскрываются не в кадре прокрутки
        var p; for(p in P) all(pidSel(id), P[p].el).forEach(copy); for(p in near2) all(pidSel(id), near2[p].el).forEach(copy); feed(4);
      });
      im.addEventListener("error", function(){ if(im.st !== 1) return; im.st = 3; im.tries = (im.tries||0) + 1; feed(4); if(im.tries < 4) setTimeout(function(){ if(im.st === 3){ im.st = 0; feed(4); } }, 1500*im.tries); });   // связь сорвалась — ещё три попытки
      return im;
    }
    function copy(s){ var o = pics[pid(s)], im; if(!o || o.st !== 2 || s.firstChild) return; im = new Image(); im.width = im.height = o.width; im.alt = ""; im.decoding = "sync"; im.src = o.src; s.appendChild(im); s.classList.add("ic-kl-ok"); }
    // lazy: в работе только группы рядом с экраном (длинная вкладка не грузится целиком)
    function around(){
      if(onWall()){ var q = m.klW, b = q ? band(q, window.scrollY, .7, 1.6) : [0, 9], p = D.by[tab].plates.list; return [].concat.apply([], p.slice(b[0], b[1]).map(function(x){ return x.items.map(function(y){ return y.id; }); })); }
      if(!C.lazy || !cur.length || !hs.length) return cur; var y = window.scrollY, h = window.innerHeight, o = [];
      names(tab).forEach(function(g, k){ if(hs[k] < y + h*3 && (k + 1 >= hs.length || hs[k+1] > y - h)) (g.items || []).forEach(function(x){ o.push(x.id); }); }); return o;
    }
    function feed(max){
      var L, run, wait, vis, far, h = window.innerHeight, q;
      if(onWall()) max *= 2;   // мелкие круги: их на экране полсотни
      L = around().map(thumb); far = D.tabs.reduce(function(o, t){ return t.id === tab || !t.groups[0].items || t.under && !D.by[tab].wall ? o : o.concat(ids(t.id).slice(0, 5)); }, []).map(thumb), q = near_.map(thumb).concat(far).filter(function(x){ return L.indexOf(x) < 0; });
      if(document.readyState !== "complete"){ q = []; max = Math.min(max, 8 - L.filter(function(x){ return x.st === 2; }).length); if(!armed){ armed = true; window.addEventListener("load", function(){ setTimeout(function(){ feed(4); }, 0); }); } }   // прямой заход: только первый экран, чтобы браузер не показывал бесконечную загрузку
      run = L.concat(q).filter(function(x){ return x.st === 1; }).length; if(run >= max) return;
      wait = L.filter(function(x){ return !x.st; });
      vis = wait.filter(function(x){ var r = x.parentNode && x.parentNode.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < h + 200; });
      near_.map(thumb).forEach(function(x){ if(!x.st && vis.indexOf(x) < 0 && document.readyState === "complete") vis.push(x); });
      vis.concat(wait.concat(far.filter(function(x){ return !x.st && document.readyState === "complete"; })).filter(function(x, i, a){ return vis.indexOf(x) < 0 && a.indexOf(x) === i; })).slice(0, max - run).forEach(function(x){ x.st = 1; x.src = C.thumb(x.klId); if(!onWall()) stripLoad(x.klId); });
    }
    function fill(t){
      var L = ids(t);
      cur.forEach(function(id){ var x = pics[id]; if(x && x.st === 1 && L.indexOf(id) < 0){ x.st = 0; x.removeAttribute("src"); } });   // ушли из части: её очередь новой не мешает
      cur = L; near_ = [];
      if(!D.by[t].plates) pics_(m, t);
    }
    function pics_(e, t){
      var alt = {}, T = D.by[t]; if(T.gi){ if(e.classList.contains("ic-kl-ps")) T.flat.forEach(function(i){ alt[i] = T.gi[i].x.alt; }); } else names(t).forEach(function(g){ (g.items||[]).forEach(function(x){ alt[x.id] = x.alt; }); });
      all(".ic-kl-pic", e).forEach(function(s){ var im = thumb(pid(s)); if(im.st === 3){ im.st = 0; im.tries = 0; } im.className = ""; im.alt = alt[im.klId] || ""; if(im.parentNode && im.parentNode !== s) im.parentNode.classList.remove("ic-kl-ok"); if(im.st === 2) s.classList.add("ic-kl-ok"); s.appendChild(im); });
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
        if(D.by[t].plates) b = plateRow(t, k) + few(t) >= D.by[t].plates.list.length ? n : n + 1;
        while(b < n && box.getBoundingClientRect().bottom < h + (k ? 400 : 60)) box.insertAdjacentHTML("beforeend", secs(t, b, ++b, 24));
        if(b === n) mm.insertAdjacentHTML("beforeend", fin(t));
        var sw = mm.querySelector(".ic-kl-sw"); if(sw) pill(sw, sw.querySelector('[aria-pressed="true"]'), true);
        whole(mm); if(D.by[t].plates) copyBand(mm, k ? topOf(mm.querySelector(".ic-kl-pc")) - top : 0); else all(".ic-kl-pic", mm).forEach(copy);
        if(k){ y = mm.querySelector(".ic-kl-sec").getBoundingClientRect().top; mm.style.transform = "translateY("+(top + GAP - y)+"px)"; }
        var first_ = all(".ic-kl-pic", mm).filter(function(s){ var r = s.getBoundingClientRect(); return r.top < h && !s.firstChild; }).map(pid);
        p = P[i] = {el:el, t:t, k:k, ids:first_};
        p.ready = Promise.all(all("img", mm).filter(function(x){ return x.getBoundingClientRect().top < h; }).map(function(x){ return x.decode ? x.decode().catch(function(){}) : 0; }))
          .then(function(){ return new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(r); }); }); });
      }
      if(D.by[t].wall) p.el.firstChild.style.transform = "translateY("+(-wallY)+"px)";
      p.el.style.opacity = ""; p.soak = 0; shift(p, d*wide()); if(H.pane) H.pane(p.el, t);
      if(t === C.warm && !p.abc){ p.abc = 1; var q = p.ready; p.ready = Promise.all([q, H.warm().ready]).then(function(){ return new Promise(two); }); }
      return p;
    }
    // Тяжёлая вкладка (C.warm, у Веррьена экран монограмм) собирается заранее, пока страница свободна, и два кадра рисуется на месте почти прозрачной:
    // за краем экрана Safari её не рисует, и первый её ход пропадал. Без C.warm здесь ничего не происходит
    var warmT = 0, movedAt = 0;
    window.addEventListener("scroll", function(){ movedAt = performance.now(); }, {passive:true});
    function soak(p){ if(p.wet) return; var k = p.soak = (p.soak||0) + 1; p.el.style.opacity = ".001"; shift(p, 0); p.ready.then(calm3).then(function(){ if(p.soak !== k) return; p.wet = true; }); return p.ready.then(calm3); }
    // экран действительно нарисован, когда кадры снова идут ровно: три подряд без задержки. Просто двух кадров Safari не хватало, он дорисовывал посреди хода
    function calm3(){ return new Promise(function(ok){ var n = 0, t0 = 0; (function f(t){ if(t0){ n = t - t0 < 26 ? n + 1 : 0; } t0 = t; if(n >= 3) ok(); else requestAnimationFrame(f); })(0); }); }
    function unsoak(p, x){ p.soak = 0; p.el.style.opacity = ""; shift(p, x); }
    function warm_(ms){
      clearTimeout(warmT); if(!C.warm || tab === C.warm) return;
      warmT = setTimeout(function(){
        if(!on() || fl || G || cover || tab === C.warm) return; if(tch || performance.now() - movedAt < 300){ warm_(300); return; }
        if(!H.warm().had){ warm_(60); return; }   // сначала сам экран, отдельным заходом: одна долгая работа делится на две
        var p = P[id(C.warm, 0)], d = Math.sign(D.by[C.warm].i - D.by[tab].i); if(p && p.wet) return; if(!p) p = pane(C.warm, 0, d);
        soak(p).then(function(){ if(p.soak) unsoak(p, d*wide()); });
      }, ms);
    }
    function drop(keep){ for(var i in P) if((!keep || keep.indexOf(i) < 0) && P[i] !== cover){ P[i].el.remove(); delete P[i]; } }
    // соседние листы собираются, когда всё стоит
    function idle(){
      clearTimeout(idleT); idleT = setTimeout(function(){
        if(!on() || fl || G || cover || document.readyState === "loading") return; if(W.late && !W.drag){ W.late = false; size(); put(W.c[O() + here()]); }
        var k = here(), a = [-1, 1].map(function(d){ return [near(tab, k, d), d]; }).filter(function(x){ return x[0]; });
        drop(a.map(function(x){ return id(x[0][0], x[0][1]); }).concat(C.warm && tab !== C.warm ? id(C.warm, 0) : [])); near_ = []; warm_(300);
        a.forEach(function(x){ var p = pane(x[0][0], x[0][1], x[1]); near_ = near_.concat(D.by[p.t].plates ? p.ids.slice(0, 6*cols(p.t)) : p.ids); });   // у стены листов заранее — только верхняя строка if(near_.length) feed(4);
      }, 120);
    }
    function uncover(){ if(!cover) return; var c = cover; cover = null; if(H.seat && !c.leaf) H.seat(m); clearTimeout(c.tm); c.el.remove(); if(!c.leaf) delete P[id(c.t, c.k)]; if(m) m.style.opacity = ""; }
    // страница и лист, который её пока закрывает, едут вместе
    function mv(x){ m.style.transform = x ? "translate3d("+x+"px,0,0)" : ""; if(cover) shift(cover, x); }
    function back(x, v, p, d){   // недотянули: всё возвращается
      var w = wide(), E = [[m, 0]]; if(cover) E.push([cover.el, 0]); if(p) E.push([p.el, d*w]);
      m.style.transform = ""; if(cover) shift(cover, 0); if(p) shift(p, d*w); if(H.still() || Math.abs(x) < .5) return;
      E.forEach(function(e){ halt(e[0]); ride(e[0], e[1] + x, e[1], T_BACK, v ? v/-x : 0).onfinish = function(){ this.cancel(); }; });
    }
    // лист ещё едет, а его тронули: он остаётся под пальцем там, где его застали. Ответ — место новой страницы
    function grab(){
      var f = fl, x = 0, i, n, was = {t:seen.t, k:seen.k}; if(!f) return 0;
      if(f.p && !leaf && want.t === f.p.t && want.k === f.p.k){ x = f.go ? xNow(f.p.el) : f.d*wide(); n = near(f.p.t, f.p.k, -f.d); if(!n || n[0] !== was.t || n[1] !== was.k) x = 0; }
      for(i = 0; fl && i < 4; i++) fl.end(); return fl || Math.abs(x) < 2 ? 0 : x;
    }
    // лист встал: ставим под него страницу
    function land(p){
      var y, c, other = p.t !== seen.t || leaf, old = m; if(leaf){ menuShow(false); stopNear(); }
      fl = null; if(cover && cover !== p) uncover();
      if(other) H.show(function(){ build(p.t); }, p.t); else { halt(old); }
      m.style.transform = ""; m.style.opacity = ".001"; if(other) measure();
      halt(p.el); shift(p, 0); y = D.by[p.t].wall ? wallY : Y(p.k); to(y); y = window.scrollY; hydrate(); wallPics();
      seen.t = p.t; seen.k = p.k; c = cover = p; c.y = y; c.hush = false;
      if(other && H.touch()){ c.hush = true; requestAnimationFrame(function(){ if(cover !== c) return; window.scrollTo(0, y ? y - 1 : 1); requestAnimationFrame(function(){ if(cover !== c) return; H.scroll(y); requestAnimationFrame(function(){ c.hush = false; }); }); }); }   // Safari: см. camNudge в app.js
      c.tm = setTimeout(function(){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(cover === c){ uncover(); idle(); } }); }); }, 160);
      feed(8); if(H.shown && other) H.shown(p.t); sync();
    }
    function slide(p, d, x0, v){
      var w = wide(), done = 0, f, a, ex = null, n, dist = -d*w - x0; uncover();
      if(x0*d > 0){ n = near(seen.t, seen.k, -d); if(n && !(n[0] === p.t && n[1] === p.k)) ex = pane(n[0], n[1], -d); }   // подхвачен на полпути: с другого края ещё виден прежний лист, он уезжает вместе со всеми
      a = ride(p.el, d*w + x0, 0, T_LIST, v/dist); ride(m, x0, -d*w, T_LIST, v/dist); if(ex) ride(ex.el, x0 - d*w, -2*d*w, T_LIST, v/dist);
      f = fl = {p:p, d:d, go:true, end:function(){ if(done) return; done = 1; if(ex){ halt(ex.el); shift(ex, -d*w); } if(fl === f) land(p); }}; a.onfinish = f.end; setTimeout(f.end, T_LIST + 150);
    }
    function sync(x0){
      if(fl || G || !leaf && want.t === seen.t && want.k === seen.k) return; uncover();
      var t = want.t, k = want.k, d = t !== seen.t ? Math.sign(D.by[t].i - D.by[seen.t].i) : leaf ? -1 : Math.sign(k - seen.k), p = pane(t, k, d), f, q, gone = 0; near_ = p.ids.concat(near_); feed(8);
      if(H.still()){ land(p); uncover(); return; }
      f = fl = {p:p, d:d, end:function(){ if(gone) return; gone = 1; if(fl === f) land(p); }}; if(x0){ m.style.transform = "translate3d("+x0+"px,0,0)"; var nb_ = x0*d > 0 && near(seen.t, seen.k, -d); if(nb_) shift(pane(nb_[0], nb_[1], -d), x0 - d*wide()); else shift(p, d*wide() + x0); } else if(t === C.warm && !p.wet) q = soak(p).then(function(){ if(p.soak) unsoak(p, d*wide()); return calm3(); });   // отвести лист за край — тоже долгий кадр: ждём и его, иначе он съедает начало хода
      Promise.race([q || p.ready, new Promise(function(r){ setTimeout(r, q ? 700 : 120); })]).then(function(){
        if(p.soak) unsoak(p, d*wide());
        if(gone || fl !== f) return; gone = 1; if(want.t !== t || want.k !== k){ fl = null; shift(p, d*wide()); sync(x0); } else slide(p, d, x0 || 0, 0);   // передумали, пока лист готовился
      });
    }
    function jump(k){
      var K = kin(tab); if(K){ k = clamp(k, 0, K.length-1); if(leaf && !fl && K[k].id === tab) H.toGroup(tab, 0); else press(K[k].id); return; }
      if(!on() && !fl){ if(rowOn()) H.toGroup(tab, clamp(k, 0, W.n-1)); return; } k = clamp(k, 0, W.n-1);
      var x0 = k !== want.k && !leaf ? grab() : 0; if(!fl && !leaf && want.t === seen.t) seen.k = here(); lock = k; want.k = k;
      if(!fl && !leaf && want.t === seen.t && k === seen.k){ spin(W.c[k], T_ROW); to(Y(k), !H.still()); return; }
      spin(W.c[k], T_ROW); sync(x0);
    }
    // нажатие на вкладку: шапка отвечает сразу, адрес меняет сайт (H.go), лист едет
    function press(t){
      if(!D.by[t]) return;
      if(t === tab && !leaf){ if(fl || want.k) jump(0); else { to(0, !H.still()); lock = -1; } return; }
      if(H.still()){ H.go(D.by[t].href, seen.t); return; }
      show(t); H.go(D.by[t].href, seen.t, true);
    }
    function show(t){
      if(want.t === t && !(leaf && !fl) && tab === t) return; var x0 = fl ? grab() : 0; if(!fl && !leaf) seen.k = here(); wallKeep(t);
      var same = W.k === key+"|"+(D.by[t].fam || t), fam_ = same && !!D.by[t].fam; mark(t, D.by[tab] ? Math.sign(D.by[t].i - D.by[tab].i) : 0); if(same && (leaf || fam_)) spin(W.c[O(t)], T_ROW); if(leaf){ art = null; queued = 0; stopNear(); menuShow(false); }   /* из статьи на вкладку: соседних у неё больше нет */ lock = 0; want.t = t; want.k = 0; if(!fl) sync(x0);
    }

    // ---------- переход «список, статья, список» ----------
    // Неподвижный слой поверх страницы: бумага (veil), окно размером с экран с копией того, что сейчас появится, и летящая гравюра. Всё в нём загружено,
    // декодировано и два кадра нарисовано почти прозрачным — только тогда движение. Настоящая страница ставится, когда слой уже закрывает экран, и он снимается
    // через 200 мс и два кадра. Анимируются только transform и opacity, прозрачность — у окна, не у длинной страницы.
    var X = null;   // идущий переход: {nodes, timers, turn}
    var FLY = 660, FLY_IN = 420, FLY_OUT = 480;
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
      var q0 = tch; swap(); tch = q0; if(X !== x) return; x.released = true;   // постановка страницы касание не сбрасывает: раньше второй свайп терялся здесь
      if(x.held && leaf){ seatHeld(x); return; }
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
      if(!D.by[o.t].plates) all(".ic-kl-pic", mm).forEach(copy); whole(mm);
      secs_ = heads(mm); e = mm.lastElementChild; mm.style.paddingBottom = Math.max(70, Math.ceil(tall() - top - GAP - (topOf(e) + e.offsetHeight - topOf(secs_[secs_.length-1]))))+"px";
      if(o.g != null) y = o.g ? Math.max(0, Math.round(topOf(secs_[o.g]) - top - GAP)) : 0;
      else y = seat(mm, o, y);
      max = Math.max(0, topOf(mm) + mm.offsetHeight - h); y = Math.min(y, max); if(D.by[o.t].plates) copyBand(mm, y); return y;
    }
    // строка (или лист на стене), в которую вернулись, видна целиком: иначе встаёт посередине
    function seat(mm, o, y){
      var r = o.focus && mm.querySelector(rowSel(o.focus)), at, box, top = TOP(), h = window.innerHeight; if(!r) return y; at = topOf(r); box = r.offsetHeight;
      if(at < y + top || at + box > y + h - (o.to ? 64 : 0)) y = Math.max(0, Math.round(at - top - Math.max(12, (h - top - box)/2))); return y;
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
    function anim_(e, k, o){ o.fill = "both"; return e.animate(k, o); }
    // проявление кадрами, ожидание — часть кадров: такой ход Safari отдаёт отрисовке целиком, занятая страница его не держит
    function fade_(e, ms, wait){
      var k = [{opacity:0, offset:0}], all = wait + ms, i, t; for(i = wait ? 0 : 1; i <= 16; i++){ t = i/16; k.push({opacity:+(1 - Math.pow(1 - t, 1.75)).toFixed(4), offset:(wait + ms*t)/all}); }
      return anim_(e, k, {duration:all, easing:"linear"});
    }
    // o: {kind:"in"|"out"|"list"|"leaf"|"step", id, t, y, g, focus, html, still}; to — лист, в который возвращаются из гравюры (html — его разметка); swap() ставит настоящую страницу, ему передаётся место списка
    function go_(o, swap){
      clearTimeout(idleT); clearTimeout(rest); if(fl) fl.end(); G = null; uncover(); stopNear();
      var held = X && X.turn; if(o.kind === "step" && held){ var x0 = X; x0.turn = false; release(x0, function(){ swap(null); }); return; }
      var prev = m, x = begin(), veil = add(x, node("ic-kl-veil")), el, mm, y = null, F = [], hero, r, still = o.still || H.still();
      var shown = !!prev && prev.isConnected;
      if((o.kind === "out" || o.kind === "list") && !o.to){
        el = listCopy(o.t, o.g != null && virt(o.t) ? virt(o.t).y[o.g] : o.y, o.focus); add(x, el); if(H.pane) H.pane(el, o.t); mm = el.firstChild; y = listPlace(mm, o); mm.style.transform = "translateY("+(-y)+"px)";
      } else {
        el = node("ic ic-kl-pane ic-kl-cov"); el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop; el.innerHTML = o.html; add(x, el); mm = el.firstChild;
        all("[data-anchor],[id]", el).forEach(function(e){ e.removeAttribute("data-anchor"); e.removeAttribute("id"); });
        all(".ic-kl-pic", mm).forEach(copy);
        if(o.to){ y = Math.min(seat(mm, o, o.y || 0), Math.max(0, topOf(mm) + mm.offsetHeight - window.innerHeight)); mm.style.transform = "translateY("+(-y)+"px)"; }
      }
      veil.style.opacity = el.style.opacity = ".001";
      // гравюра (на листе их шесть) летит со своего места на старой странице на своё место в новой. a — откуда, b — куда; размер слоя — больший из двух
      function pair(a, b, src, grow, low){
        if(!a || !b || !src) return null; var r0 = a.getBoundingClientRect(), r1 = b.getBoundingClientRect(), p, b0; if(r0.bottom <= TOP() + low || r0.top >= window.innerHeight) return null;
        if(!grow && (r1.bottom <= TOP() || r1.top >= window.innerHeight)) return null;
        b0 = grow ? r1 : r0; p = {f:flyer(x, src, b0), src:a, land:null, at:function(q){ return "translate3d("+mix(r0.left - b0.left, r1.left - b0.left, q).toFixed(2)+"px,"+mix(r0.top - b0.top, r1.top - b0.top, q).toFixed(2)+"px,0) scale("+mix(r0.width/b0.width, r1.width/b0.width, q).toFixed(4)+")"; }}; p.to = p.at(1); p.f.style.transform = p.at(0); b.style.visibility = "hidden"; F.push(p); return p;
      }
      function has(i){ return loadedPic(i) ? pics[i].src : ""; }
      if(shown && !still && (o.kind === "in" || o.kind === "out")){
        var P_ = D.by[tab].pi && D.by[tab].pi[o.id];
        if(P_) P_.x.items.forEach(function(z){ pair(prev.querySelector(pidSel(z.id)), mm.querySelector(pidSel(z.id)), has(z.id), o.kind === "in", 8); });
        else if(o.kind === "in"){
          r = pair(prev.querySelector(pidSel(o.id)), mm.querySelector(C.leafHero), has(o.id), true, 8);
          if(r){ var sharp = new Image(), rf = r.f; sharp.src = C.leafImg(o.id); if(sharp.decode) sharp.decode().then(function(){ x.sharp = function(){ x.sharp = null; sharp.alt = ""; sharp.decoding = "sync"; rf.replaceChild(sharp, rf.firstChild); }; if(X === x && (!go || x.clear)) x.sharp(); }, function(){}); }   // крупная гравюра ставится до начала движения или когда текст уже проявился: её отрисовка держит кадр
        } else {
          hero = prev.querySelector(C.leafHero); var hi = hero && hero.querySelector("img"), ok = hi && hi.complete && hi.naturalWidth;
          r = pair(hero, mm.querySelector(pidSel(o.id)), ok ? hi.src : has(o.id), false, 30);
          if(r && ok && loadedPic(o.id)){ r.land = new Image(); r.land.src = pics[o.id].src; r.land.alt = ""; r.land.decoding = "sync"; if(r.land.decode) r.land.decode().catch(function(){}); }
        }
      }
      menuShow(o.kind === "in" || o.kind === "leaf" || o.kind === "step" || !!o.to, o.to ? "" : o.id);
      // Гравюры прозрачные: две друг на друге темнеют. Поэтому летящая проявляется в том же кадре, в котором прячется та, из которой она вылетает,
      // а гравюра в копии под ней не показывается до конца: летящая снимается вместе со слоем
      // садится в строку та же миниатюра, что стоит в списке (уменьшенная большая на вид чуть светлее); подмена — на ходу, пока гравюра движется
      function settle_(){ F.forEach(function(p){ if(p.land && p.land.parentNode !== p.f) p.f.replaceChild(p.land, p.f.firstChild); }); }
      function lift_(){ F.forEach(function(p){ p.f.style.opacity = ""; p.src.style.visibility = "hidden"; }); }
      F.forEach(function(p){ p.f.style.opacity = ".001"; }); x.undo = function(){ F.forEach(function(p){ p.src.style.visibility = ""; }); };
      function soar(){ var a; lift_(); F.forEach(function(p){ a = Pr.run(p.f, function(q){ return {transform:p.at(q)}; }, FLY); }); return a; }   // прозрачности короче: страница уже проступила, а гравюра мягко садится
      var go = false, done = function(){ if(X !== x || x.done) return; x.done = true; veil.style.opacity = el.style.opacity = "1";
        if(!go){ lift_(); F.forEach(function(p){ p.f.style.transform = p.to; }); }   // нажали ещё раз до начала движения: гравюра сразу на новом месте
        go = true; settle_(); release(x, function(){ swap(y); }); };
      x.finish = done;
      var run = function(){
        if(X !== x || go) return; go = true;
        if(still || !shown){ done(); return; }
        // с гравюрой — движения как в пробе; без неё старая страница прямо переходит в новую, пустой бумаги между ними нет
        var D_ = !F.length ? 220 : o.kind === "in" ? FLY_IN : FLY_OUT, last;
        if(!F.length){ anim_(veil, {opacity:[0, 1]}, {duration:D_, easing:"ease-in-out"}); last = anim_(el, {opacity:[0, 1]}, {duration:D_, easing:"ease-in-out"}); }
        else if(o.kind === "in"){
          last = soar();
          fade_(veil, D_*.5, 0); fade_(el, D_*.62, D_*.38);
          later(x, function(){ x.clear = true; if(x.sharp) x.sharp(); }, D_ + 60);
        } else {
          last = soar(); later(x, settle_, D_*.55);
          anim_(veil, {opacity:[0, 1]}, {duration:D_*.55, easing:"ease-in-out"}); anim_(el, {opacity:[0, 1]}, {duration:D_*.8, delay:D_*.2, easing:"ease-in-out"});
        }
        last.onfinish = done; later(x, done, (F.length ? FLY : D_) + 150);
      };
      ready(x, el).then(run); later(x, run, 260);
    }
    function loadedPic(i){ return !!pics[i] && pics[i].st === 2; }

    // ---------- статья: соседние, нижнее меню ----------
    var art = null, near2 = {}, menu = null, queued = 0, aheadT = 0;
    function row_(i, t){ return C.order && !plateTab(i) && C.order(i) || (plateTab(i) ? D.by[t].order : ids(t)); }   // порядок листания: из мотива — свой (C.order)
    function find_(t, i){ var r = item(t, i); if(!r) D.tabs.some(function(T){ var y = !T.pi && item(T.id, i); if(y){ r = {x:y.x, k:null}; return true; } }); return r; }
    function alone(){ return row_(art, tab).length < 2; }   // в порядке одна гравюра: листать нечего
    function beside(d){ var L = row_(art, tab), i = L.indexOf(art); return L[(i + d + L.length) % L.length]; }
    function item(t, i){ var r = null, T = D.by[t]; if(T.pi) return T.pi[i] || T.gi[i] || null; names(t).forEach(function(g, k){ (g.items||[]).forEach(function(x){ if(x.id === i) r = {x:x, k:k}; }); }); return r; }
    // две маленькие гравюры в конце статьи
    function nb(t, i){
      var L = row_(i, t), n = L.indexOf(i), u = C.menu(); if(L.length < 2) return "";
      return '<div class="ic-kl-nb">'+[-1, 1].map(function(d){ var y = find_(t, L[(n + d + L.length) % L.length]).x;
        return '<a href="'+esc(y.href)+'" data-d="'+d+'" aria-label="'+esc((d < 0 ? u.prev : u.next)+": "+y.title.replace(/\u00ad/g, ""))+'" draggable="false"><img src="'+esc(C.thumb(y.id))+'" width="96" height="96" alt="" decoding="sync"><span>'+esc(y.title)+'</span></a>'; }).join("")+'</div>';
    }
    function sheetOf(i){ var T = plateTab(i); return T && T.pi[i].x; }
    // открытый лист: рамка с номерами, гравюры по две в ряд, те же строки, что в плитке
    function article(i){ var s = sheetOf(i); if(s){ s.items.forEach(function(x){ stripLoad(x.id); }); return open_(plateTab(i).id).replace('class="', 'class="ic-kl-ps ')+(D.pre||"")+'<div class="ic-kl-secs ic-kl-grid">'+group({name:s.label, items:s.items}, 0)+'</div></div>'; }
      var a = C.article(i); return open_(a.t).replace('class="', 'class="ic-kl-art '+(C.leafCls||"")+' ').replace('data-frame', 'data-cap="'+(C.cap||"")+'" data-frame')+a.html+(C.nb === false ? "" : nb(a.t, i))+'</div>'; }
    function stopNear(){ clearTimeout(aheadT); for(var d in near2) near2[d].el.remove(); near2 = {}; }
    function side(d){
      var p = near2[d]; if(p) return p;
      var i = beside(d), el = node("ic ic-kl-pane ic-kl-cov"), k = find_(tab, i).k; if(k == null) k = seen.k;
      if(!bay){ bay = node("ic-kl-bay"); document.body.appendChild(bay); }
      el.style.width = VW()+"px"; el.style.paddingTop = root.style.paddingTop; el.innerHTML = article(i); all("[data-anchor],[id]", el).forEach(function(e){ e.removeAttribute("data-anchor"); e.removeAttribute("id"); });
      all(".ic-kl-pic", el).forEach(copy); el.style.transform = "translate3d("+d*wide()+"px,0,0)"; bay.appendChild(el);
      p = near2[d] = {el:el, id:i, k:k, d:d}; p.ready = ready(null, el.firstChild.querySelector(C.leafHero) || el); return p;
    }
    function ahead(){ clearTimeout(aheadT); aheadT = setTimeout(function(){ if(leaf && art && !X && !G && m && m.isConnected && !alone()){ side(1); side(-1); sheetsBy(art); } }, 200); }
    // круги соседних листов, по два в обе стороны: грузятся, как только лист поехал, иначе при быстром листании они пустые
    function sheetsBy(i){
      if(!sheetOf(i)) return; var L = plateTab(i).order, n = L.indexOf(i); near_ = [];
      [0, 1, -1, 2, -2].forEach(function(d){ sheetOf(L[(n + d + L.length) % L.length]).items.forEach(function(y){ near_.push(y.id); }); }); feed(12);
    }
    // соседняя статья: лист уже едет или поехал за пальцем с x0
    function turn(d, x0, v){
      if(!(leaf && art) && !(X && !X.turn) || leaf && art && alone()) return;
      if(X && X.released) cancel_();
      if(X && !X.turn){ queued = d; X.finish(); return; }   // ещё идёт вход: ставим статью, за ней и листаем
      if(X){ if(X.turn) hold(); queued = d; return; }   // лист ещё едет: следующий поедет с этого же места
      if(!leaf || !art) return;   // уже уходим из статьи на вкладку
      x0 = x0 || 0; var ex = x0*d > 0 ? side(-d) : null, p = side(d), x = begin(), still = H.still(), w = wide(), el = m, c = cover, dist = -d*w - x0; delete near2[d]; if(ex) delete near2[-d]; stopNear(); x.turn = true; x.p = p; x.d = d; sheetsBy(p.id);
      cover = null; if(c){ clearTimeout(c.tm); x.nodes.push(c.el); el.style.opacity = ".001"; }
      x.nodes.push(p.el); if(ex) x.nodes.push(ex.el); el.style.transform = x0 ? "translate3d("+x0+"px,0,0)" : ""; shift(p, d*w + x0); if(ex) shift(ex, x0 - d*w);
      var done = false; x.finish = function(){
        if(done || X !== x) return; done = true;
        if(x.held){ halt(p.el); halt(el); shift(p, x.held.x); el.style.transform = "translate3d("+(x.held.x - d*w)+"px,0,0)"; if(c){ halt(c.el); shift(c, x.held.x - d*w); } }   // лист под пальцем: стоит, где застали, прежняя страница рядом с ним
        else { var veil = node("ic-kl-veil"); x.nodes.push(veil); bay.insertBefore(veil, p.el); halt(p.el); shift(p, 0); }
        later(x, function(){ x.turn = false; cancel_(); settled(); }, 1500);   // адрес так и не сменился: слой не остаётся
        H.step(d);
      };
      spin(W.c[O() + p.k], T_ROW); lock = p.k;
      if(still){ x.finish(); return; }
      later(x, function(){ x.finish(); }, T_LIST + 320);
      Promise.race([p.ready, new Promise(function(r){ setTimeout(r, 200); })]).then(function(){
        if(X !== x || done) return; x.go = true; v = (v || 0)/dist;
        ride(el, x0, -d*w, T_LIST, v); if(c) ride(c.el, x0, -d*w, T_LIST, v); if(ex) ride(ex.el, x0 - d*w, -2*d*w, T_LIST, v);
        ride(p.el, d*w + x0, 0, T_LIST, v).onfinish = x.finish;
      });
    }
    // статья едет, а её тронули: лист остаётся на месте, страницу под него ставит release
    function hold(){ var x = X; if(!x || !x.turn || x.held) return; var at = x.go ? xNow(x.p.el) : x.d*wide(); x.held = Math.abs(at) < 2 ? null : {x:at, x0:at}; x.finish(); }
    function seatHeld(x){   // настоящая страница встала: лист закрывает её, пока она не нарисована, и дальше они едут вместе
      var at = x.held.x, c = x.p.el, q = queued; x.nodes.splice(x.nodes.indexOf(c), 1); queued = 0; cancel_(); halt(m); uncover();
      cover = {el:c, leaf:true, y:window.scrollY}; m.style.opacity = ".001"; mv(at); c = cover; c.tm = setTimeout(function(){ two(function(){ if(cover === c) uncover(); }); }, 160);
      if(q){ turn(q, at, x.held.v); return; }
      if(tch){ base(x.held.x0); tch.cut = true; if(x.held.moved) pull(tch.px); return; }
      var sd = at > 0 ? -1 : 1, nbr = alone() ? null : side(sd); if(nbr) shift(nbr, at + sd*wide()); back(at, 0, nbr, sd); ahead();
    }
    // ---------- меню статьи: в body, стоит, пока читают и листают ----------
    function menuShow(on, i){
      var u, one;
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
      one = !!i && !!C.order && !plateTab(i) && (C.order(i) || [0, 0]).length < 2; b[0].hidden = b[2].hidden = one;   // в мотиве одна гравюра: листать нечего, остаётся кнопка списка
    }

    // ---------- пальцем по странице ----------
    // только касание: мышью на компьютере текст выделяется, как обычно
    function down(e){
      var p = e.touches[0], q = e.target.closest ? e.target : e.target.parentNode, vv = window.visualViewport; tch = null;
      if(e.touches.length > 1){ if(G) lift({type:"touchcancel"}); return; }
      if(!m || !m.isConnected || leaf && !fl && !art || X && !X.turn && !X.released || !q || !q.closest || !q.closest("#iconologie,.ic-kl-bay,.ic-kl-shield") || q.closest(".ic-stack") || H.busy()) return;
      if(p.clientX < EDGE || p.clientX > VW() - EDGE || vv && vv.scale > 1.02) return;   // у края — жест Safari «назад»
      var cut = !!fl, at = grab(); if(fl) return;   // лист ещё едет: остаётся под пальцем
      if(X && X.turn) hold();
      if(X && q.classList.contains("ic-kl-shield")) follow(e.target);   // щит сейчас снимут
      if(!q.isConnected) follow(e.target);   // страницу под пальцем только что сменили: дальше касание приходит лишь на убранный узел
      tch = {id:p.identifier, x:p.clientX, y:p.clientY, px:p.clientX, pt:e.timeStamp, v:0, cut:cut};
      if(at) base(at); else if(leaf && cover && !X){ at = xNow(m); if(Math.abs(at) > 2){ halt(m); halt(cover.el); base(at); } }
    }
    // начало движения: at — где сейчас страница (0 — на месте). un — куда поведут, ещё неизвестно
    function base(at){
      clearTimeout(rest); clearTimeout(idleT); clearTimeout(aheadT); stopRow();
      if(leaf) G = {art:true, k:W.near, ox:0, os:0}; else { var k = here(); seen.k = want.k = k; want.t = seen.t; lock = k; G = {k:k, ox:W.x - W.c[O()+k], os:W.s - fit(W.c[O()+k])}; }
      G.x = at; G.b = at; G.un = true; G.d = 0; G.cur = null; G.x0 = tch.x - at; if(at) pull(tch.x);
    }
    function mine(e){ return tch && [].filter.call(e.changedTouches, function(t){ return t.identifier === tch.id; })[0]; }
    function move(e){
      var p = mine(e), dx, dy, d, x, n, dt, q, s; if(!p) return; dx = p.clientX - tch.x; dy = p.clientY - tch.y;
      dt = e.timeStamp - tch.pt; if(dt > 0){ tch.v = mix(tch.v, (p.clientX - tch.px)/dt, .5); tch.px = p.clientX; tch.pt = e.timeStamp; }
      if(leaf && X){   // соседняя статья ещё ставится: лист уже идёт за пальцем
        if(X.released) cancel_();
        else { tch.wait = true; if(X.held && Math.abs(dx) > Math.abs(dy)){ X.held.moved = true; X.held.x = X.held.x0 + dx; shift(X.p, X.held.x); m.style.transform = "translate3d("+(X.held.x - X.d*wide())+"px,0,0)"; if(e.cancelable) e.preventDefault(); } return; }
      }
      if(!G || G.un){
        if(!tch.wait && Math.sqrt(dx*dx + dy*dy) < 7) return; s = window.getSelection && window.getSelection();
        if(Math.abs(dy)*1 > Math.abs(dx)/1.1 || fl || !(on() || leaf && art && !X) || s && !s.isCollapsed){ var g = G; G = null; tch = null; if(g && g.b) back(g.x, 0, g.cur, g.d); return; }   // вверх или вниз: обычная прокрутка
        if(!G){ base(0); G.x0 = tch.wait ? tch.x : p.clientX; } G.un = false;
      }
      if(e.cancelable) e.preventDefault();
      pull(p.clientX);
    }
    // лист под пальцем, 1:1
    function pull(cx){
      var x = cx - G.x0, d = x < 0 ? 1 : -1, n, q, s; tch.moved = true;
      if(G.art && alone()){ G.x = x*.28; mv(G.x); return; }   // тянется и возвращается
      if(G.art){
        if(G.cur && G.d !== d) shift(G.cur, G.d*wide()); G.d = d; G.cur = side(d); shift(G.cur, d*wide() + x); G.x = x; mv(x);
        q = clamp(Math.abs(x)/wide(), 0, 1); W.x = W.tx = mix(W.c[G.k], W.c[O() + G.cur.k], q); W.s = W.ts = fit(W.x); draw(); return;
      }
      n = near(seen.t, G.k, d);
      if(G.cur && G.d !== d) shift(G.cur, G.d*wide()); G.d = d;
      if(!n){ x *= .28; G.cur = null; } else { G.cur = pane(n[0], n[1], d); shift(G.cur, d*wide() + x); }
      G.x = x; mv(x);
      // ряд идёт вместе с пальцем; если он был сдвинут, возвращается к своему месту по ходу
      q = clamp(Math.abs(x)/wide(), 0, 1); s = Math.max(0, 1 - q*4); W.x = W.tx = (n && (n[0] === seen.t || D.by[seen.t].fam && D.by[n[0]].fam === D.by[seen.t].fam) ? mix(W.c[O()+G.k], W.c[O(n[0])+n[1]], q) : W.c[O()+G.k]) + G.ox*s; W.ts = fit(W.x); W.s = W.ts + G.os*s; draw();
    }
    function lift(e){
      var g = G, q = tch, x, v, w = wide(), D_, n, p; tch = null;
      v = !q || e.timeStamp - q.pt > 80 ? 0 : q.v; if(e.type === "touchcancel") v = 0;
      if(!g){
        if(q && q.cut) skip = performance.now();
        if(q && X && X.held && !X.released && X.held.moved){ skip = performance.now(); X.held.v = v; if(e.type !== "touchcancel") queued = way(X.held.x, v, w, true); }   // быстрый второй свайп: страница ещё не встала, листаем дальше, как только встанет
        return;
      }
      G = null; skip = performance.now(); x = g.x;
      D_ = g.un || e.type === "touchcancel" ? 0 : way(x, v, w, g.b);
      if(D_ && !(g.art ? !alone() : (n = near(seen.t, g.k, D_)))) D_ = 0;
      if(!D_){ if(g.art && alone() || !g.cur) v *= .28; spin(W.c[O() + (g.art ? g.k - O() : g.k)], T_BACK); back(x, v, g.cur, g.d); if(g.art) ahead(); else if(H.still()) idle(); else setTimeout(function(){ if(!G && !fl) idle(); }, T_BACK + 40); return; }
      if(g.art){ turn(D_, x, v); return; }
      if(g.cur && g.d !== D_) shift(g.cur, g.d*w + x); p = pane(n[0], n[1], D_); shift(p, D_*w + x); want.t = p.t; want.k = p.k; lock = p.k;
      if(p.t !== seen.t){ var was = seen.t; wallKeep(p.t); var sf = D.by[was].fam && D.by[was].fam === D.by[p.t].fam; mark(p.t, D_); if(sf) spin(W.c[O(p.t)], T_ROW); else put(W.c[O(p.t) + p.k]); H.go(D.by[p.t].href, was, true); } else spin(W.c[O() + p.k], T_ROW);
      if(H.still()){ land(p); uncover(); } else slide(p, D_, x, v);
    }
    // куда листать: быстрый палец или больше трети экрана; 0 — вернуть. hot — лист подхвачен на ходу, тогда хватает направления
    function way(x, v, w, hot){
      var d = Math.abs(v) > .3 ? (v < 0 ? 1 : -1) : Math.abs(x) > w*.3 ? (x < 0 ? 1 : -1) : 0;
      if(d && (v*d > .15 || !hot && x*d > 0)) return 0; return d;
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
    var viewT = 0, viewEnd = null;   // конец смены вида по часам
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
      s.pos[was] = window.scrollY; var box = m.querySelector(".ic-kl-secs"); box.classList.remove("ic-kl-"+was); box.classList.add("ic-kl-"+v); if(C.fit) C.fit(m); measure();
      H.scroll(s.pos[v] != null ? s.pos[v] : s.a ? anchorY(s.a) : window.scrollY); s.y = window.scrollY; lock = -1; go(W.c[O() + Math.round(place())]);
      var A = []; clearTimeout(viewT); if(viewEnd) viewEnd();
      if(!H.still()) L.forEach(function(p, i){
        var o = old[i], tx = p.nextElementSibling, n; halt(p); halt(tx); n = p.getBoundingClientRect(); if(!vis(n)) return;
        if(vis(o)) A.push([p, Pr.run(p, function(q){ return {transform:"translate("+((o.left-n.left)*(1-q)).toFixed(2)+"px,"+((o.top-n.top)*(1-q)).toFixed(2)+"px) scale("+mix(o.width/n.width, 1, q).toFixed(4)+")"}; }, 640)]);
        else A.push([p, p.animate([{opacity:0}, {opacity:1}], {duration:300, delay:80, fill:"backwards"})]);
        A.push([tx, tx.animate([{opacity:0}, {opacity:0}, {opacity:1}], {duration:380, easing:"ease-out"})]);
      });
      // Safari изредка показывает только первый кадр движения и стоит на нём до следующего действия (запись iPhone 17, «Боги и люди»): гравюры на полпути, подписей нет.
      // Поэтому конец ставится и по часам: движение снимается, а слои перерисовываются заново
      if(A.length){ viewEnd = function(){ viewEnd = null; A.forEach(function(x){ x[1].cancel(); x[0].style.opacity = ".999"; }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ A.forEach(function(x){ x[0].style.opacity = ""; }); }); }); }; viewT = setTimeout(function(){ if(viewEnd) viewEnd(); }, 720); }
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
      if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(m !== me){ ro.disconnect(); return; } if(!ok()) return; requestAnimationFrame(function(){ if(m !== me || !ok()) return; var k = lock; drop(); if(m.klH) hydrate(true); measure(); if(k > 0) to(Y(k)); put(k >= 0 ? W.c[O() + k] : at(O() + place())); idle(); }); }); parts().forEach(function(e){ ro.observe(e); }); }   // шрифт пришёл позже разметки
    }
    function halt_(){ clearTimeout(idleT); clearTimeout(warmT); clearTimeout(rest); stopNear(); fl = null; G = null; tch = null; uncover(); if(m){ halt(m); m.style.transform = m.style.opacity = ""; } drop(); near_ = []; }
    var W0 = VW(); window.addEventListener("resize", function(){
      if(VW() === W0) return; W0 = VW(); queued = 0;
      if(X && !X.turn && !X.released && X.finish) X.finish();   // поворот посреди перехода: сначала ставим страницу, потом убираем слой
      cancel_(); if(m) halt(m); stopNear(); if(!m || !m.isConnected) return; if(leaf && art){ size(); put(W.c[W.near < 0 ? 0 : W.near]); ahead(); } if(fl) fl.end(); G = tch = null; uncover(); m.style.transform = ""; drop(); if(!on()) return;
      var k = here(), sw = m.querySelector(".ic-kl-sw"); if(sw) pill(sw, sw.querySelector('[aria-pressed="true"]'), true); if(C.fit) C.fit(m); size(); measure(); if(k) to(Y(k)); lock = k ? k : -1; put(W.c[O() + k]); idle();
    });

    return {
      // страница вкладки целиком и сразу: прямой заход, «назад», возврат, смена языка. Место ставит сайт, потом settle()
      mount:function(t, full){ var d, rk = leaf && W.k; data(); wallKeep(t); halt_(); d = D.by[tab] && D.by[t] ? Math.sign(D.by[t].i - D.by[tab].i) : 0; var had = !!stack() && !!W.el && W.el.isConnected; art = null; queued = 0; menuShow(false); build(t, full); mark(t, d, !had); if(had && rk && rk === W.k) softRow = performance.now() + 400; lock = -1; seen = {t:t, k:0}; want = {t:t, k:0}; measure(); feed(8); },
      settle:function(){ if(!on() || fl) return; if(!hs.length) measure(); hydrate(); lock = -1; wallPics(); var x_ = at(O() + Math.round(place())); if(performance.now() < softRow) spin(x_, T_ROW); else put(x_); seen.k = W.near - O(); feed(8); idle(); },
      // статья (эмблема i): вкладка выбрана, ряд групп на месте, выделена её группа, внизу меню
      leaf:function(i){ data(); halt_(); var s = sheetOf(i), t = s ? plateTab(i).id : C.article(i).t, rk = W.k, had = !!W.el && W.el.isConnected, now = insert(article(i), t); leaf = true; art = i; tab = t; hs = []; cur.forEach(function(i){ var x = pics[i]; if(x && x.st === 1 && !(s && s.items.some(function(y){ return y.id === i; }))){ x.st = 0; x.removeAttribute("src"); } }); cur = s ? s.items.map(function(y){ return y.id; }) : []; if(s) pics_(m, t); var k = item(t, i).k; seen = {t:t, k:k}; want = {t:t, k:k}; mark(t, 0, now); lock = k; if(had && rk === W.k && !now) spin(W.c[O() + k], T_ROW); else put(W.c[O() + k]); menuShow(true, s ? "" : i); if(s) sheetsBy(i); if(!X) ahead(); },
      // переход: что показать (o) и чем поставить настоящую страницу (swap)
      go:function(o, swap){ data(); if(o.kind === "in" || o.kind === "leaf" || o.kind === "step") o.html = article(o.id); if(o.to) o.html = article(o.to); go_(o, swap); },
      turn:function(d){ turn(d); },
      exit:function(){ cancel_(); queued = 0; stopNear(); menuShow(false); halt_(); },
      show:function(t){ data(); show(t); },
      stop:halt_,
      row:function(i){ var r = item(tab, i); if(r) hydrate(r.k); return m.querySelector(rowSel(D.by[tab].gi && D.by[tab].gi[i] ? D.by[tab].gi[i].p : i)); },
      strip:function(x){ stripLoad(x.id); return strip(x); },   // та же строка-картинка для статьи
      jump:jump, setView:setView, anchor:anchor, anchorY:anchorY,
      view:function(){ return view; }, tab:function(){ return tab; }, seen:function(){ return leaf ? null : seen.t; }, isLeaf:function(){ return leaf; }, loaded:function(i){ return !!pics[i] && pics[i].st === 2; }, top:TOP, el:function(){ return m; }
    };
  };
})();
