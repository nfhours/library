/* Веррьен, «Книга любопытная и полезная» (1685): экран монограмм и настройки книги для listy.js.
   Вид, слова и движение — из одобренной пробы (knigi-novye/verrien). Грузится только для этой книги (app.js, klLib), вместе с verrien.css.
   Связь с сайтом (адрес, «назад», язык, меню листания) — та же, что у остальных книг на listy.js (app.js, camHost). */
(function(){
  "use strict";
  var BASE = document.currentScript.src.replace(/[^\/]*$/, ""), VQ = (document.currentScript.src.match(/\?.*$/) || [""])[0];
  var AL = "ABCDEFGHIKLMNOPQRSTVXYZ".split(""), RH = 58;
  var LW = {A:90, B:77.9, C:88.9, D:99.2, E:72.7, F:69.3, G:94.6, H:93.7, I:40.8, L:75.6, M:124.2, N:103.5, O:95.8, P:70.4, R:87.1, S:55, T:88.3, V:87.9, Z:82.6, X:97.1, Y:94.2, Q:95.8, K:78.5, plus:100};
  var SP = "linear(0,.048,.161,.302,.446,.58,.697,.792,.867,.922,.962,.989,1.005,1.015,1.019,1.02,1.019,1.016,1.013,1.01,1.008,1.006,1.004,1.002,1.001,1.001,1)";

  // ---------- слова ----------
  var UI = {
    ru:{nav:"Разделы книги", themes:"Темы", viewsLabel:"Вид", views:["Списком","Плиткой"], next:"Дальше", tabs:["Монограммы","Эмблемы","Аллегории","Гербы"], page:"Страница", pg:"страница",
      pager:"Листание", prev:"Предыдущая", nxt:"Следующая", back:"К списку", toBook:"К книге",
      leadE:["эмблема с девизами","эмблемы с девизами","эмблем с девизами"], leadA:["фигура в круглых рамках: добродетели, науки, страсти","фигуры в круглых рамках: добродетели, науки, страсти","фигур в круглых рамках: добродетели, науки, страсти"],
      leadG:["рамка для герба. По бокам держат щит звери и люди, сверху стоит ещё одна фигура","рамки для герба. По бокам держат щит звери и люди, сверху стоит ещё одна фигура","рамок для герба. По бокам держат щит звери и люди, сверху стоит ещё одна фигура"],
      pick:"Выбор букв", letters:"Буквы", drums:"Барабаны", paper:"Знак на бумаге", dark:"Белым на тёмном", erase:"Стереть", toLetters:"Назад к буквам", big:"Монограмма крупно", close:"Закрыть", mono:"Монограмма", letter:"Буква", empty:"пусто", add:"Добавить букву", other:"Другой рисунок",
      h1:"Наберите свои инициалы: одну, две или три буквы", h2:"Поверните барабаны на свои инициалы", none:"Монограммы {k} в книге нет",
      all:"Все буквы по одной", more1:"Ещё с этой буквой: {n}", more:"Ещё с этими буквами: {n}", pairs:"Эти же буквы парами", like:"Похожие: {n}"},
    en:{nav:"Sections of the book", themes:"Themes", viewsLabel:"View", views:["List","Grid"], next:"Next", tabs:["Monograms","Emblems","Allegories","Arms"], page:"Page", pg:"page",
      pager:"Browse", prev:"Previous", nxt:"Next", back:"To the list", toBook:"To the book",
      leadE:["emblem with mottoes","emblems with mottoes"], leadA:["figure in round frames: virtues, sciences, passions","figures in round frames: virtues, sciences, passions"],
      leadG:["frame for a coat of arms. Beasts and people hold the shield at the sides, another figure stands on top","frames for a coat of arms. Beasts and people hold the shield at the sides, another figure stands on top"],
      pick:"Choose letters", letters:"Letters", drums:"Drums", paper:"Sign on paper", dark:"White on dark", erase:"Erase", toLetters:"Back to the letters", big:"Monogram, large", close:"Close", mono:"Monogram", letter:"Letter", empty:"empty", add:"Add a letter", other:"Another design",
      h1:"Enter your initials: one, two or three letters", h2:"Turn the drums to your initials", none:"The book has no monogram {k}",
      all:"All single letters", more1:"More with this letter: {n}", more:"More with these letters: {n}", pairs:"The same letters in pairs", like:"Similar: {n}"},
    fr:{nav:"Parties du livre", themes:"Thèmes", viewsLabel:"Affichage", views:["Liste","Grille"], next:"La suite", tabs:["Chiffres","Emblèmes","Allégories","Armes"], page:"Page", pg:"page",
      pager:"Feuilleter", prev:"Précédent", nxt:"Suivant", back:"Vers la liste", toBook:"Au livre",
      leadE:["emblème avec devises","emblèmes avec devises"], leadA:["figure en médaillons : vertus, sciences, passions","figures en médaillons : vertus, sciences, passions"],
      leadG:["cadre pour des armoiries. Des bêtes et des personnages tiennent l’écu, une autre figure le surmonte","cadres pour des armoiries. Des bêtes et des personnages tiennent l’écu, une autre figure le surmonte"],
      pick:"Choisir les lettres", letters:"Lettres", drums:"Molettes", paper:"Signe sur papier", dark:"Blanc sur fond sombre", erase:"Effacer", toLetters:"Retour aux lettres", big:"Chiffre en grand", close:"Fermer", mono:"Chiffre", letter:"Lettre", empty:"vide", add:"Ajouter une lettre", other:"Autre dessin",
      h1:"Composez vos initiales : une, deux ou trois lettres", h2:"Tournez les molettes sur vos initiales", none:"Le livre n’a pas de chiffre {k}",
      all:"Toutes les lettres seules", more1:"Avec cette lettre aussi : {n}", more:"Avec ces lettres aussi : {n}", pairs:"Les mêmes lettres deux à deux", like:"Ressemblants : {n}"}
  };

  // предлоги и тире не остаются на краю строки (русский), как в пробе
  var TIE = /(^|[^\wа-яё-])((?:["«(])?(?:из-под|из-за|без|для|над|под|при|что|во|до|за|из|ко|на|не|ни|но|от|по|со|а|в|и|к|о|с|у|я)|(?:["«(])?(?:Без|Для|Над|При|Что|Во|За|Из|До|На|Не|Ни|Но|От|По|Под|Со|А|В|И|К|О|С|У|Я)) (?=\S)/g;
  // неразрывный пробел только записью \u00a0: набранный знаком, он уже терялся при переносе кода
  function tie(s){ return String(s || "").replace(TIE, "$1$2\u00a0").replace(TIE, "$1$2\u00a0").replace(/ —/g, "\u00a0—"); }
  // то же для готовой разметки страницы «Книга»: только текст, не теги. У французского — пробелы перед двойными знаками и у кавычек
  function tieH(h){ var L = S.lang(); return L === "en" ? h : h.replace(/(^|>)([^<]+)/g, function(x, a, s){ return a+(L === "ru" ? tie(s) : s.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0")); }); }
  // Слово, которое целиком не влезает в строку плитки, переносится по слогам: мягкий перенос ставится только при выводе и только таким словам.
  // Длинные слова английских и французских названий — списком, русские делятся правилами: гласная, приставка, неразлучные согласные.
  var SYL = {"extraordinairement":"extra-ordi-naire-ment", "extraordinarily":"extraor-dinar-ily", "reconciliation":"recon-cili-ation", "réconciliation":"récon-cilia-tion", "commandement":"comman-dement", "commandment":"command-ment", "reconnoissance":"recon-nois-sance", "volontairement":"volon-taire-ment", "поверхность":"поверх-ность", "бодрствовать":"бодр-ство-вать"};
  function hyph(w){
    var k = SYL[w.toLowerCase()], V = "аеёиоуыэюя", l = w.toLowerCase(), out = [], i, j, c, n, p;
    if(k){ for(i = 0, j = 0, c = ""; i < k.length; i++) c += k[i] === "-" ? "\u00ad" : w[j++]; return c; }
    if(!/^[а-яё]{7,}$/.test(l)) return w;
    if(p = l.match(/^(?:под|над|пред|рас|раз|вос|воз|бес|без|об|от)(?=[бвгджзклмнпрстфхцчшщ])|^(?:пере|при|про|пре|за|на|вы|по)(?=[бвгджзклмнпрстфхцчшщ])/)) out.push(p[0].length);
    for(i = 0; i < l.length; i++){
      if(V.indexOf(l[i]) < 0 || p && i < p[0].length) continue;
      for(j = i+1; j < l.length && V.indexOf(l[j]) < 0;) j++;
      if(j === l.length) break;
      c = l.slice(i+1, j); n = c.length;
      if(/^.?[ьъй]/.test(c) && n > 1) n = c.search(/[ьъй]/)+1;
      else if(n < 2 || /^(?:с?[бвгдкпт][рл]|с[ткпвл]|зн|тв)$/.test(c)) n = 0;
      else n = /^с[тк]./.test(c) ? 2 : 1;
      out.push(i+1+n);
    }
    return w.replace(/./g, function(x, i){ return out.indexOf(i) > -1 && i > 2 && w.length-i > 2 && !/[ьъй]/.test(x) ? "\u00ad"+x : x; });
  }
  var ctx = null, softs = {};   // мерка одного слова одна на всю книгу
  // s — строка; wide — ширина строки текста на экране шириной w. Мерка по узкой стороне экрана: телефон могут повернуть
  function soft(s, font, wide){
    var w = Math.min(document.documentElement.clientWidth, screen.width || 1e4, screen.height || 1e4); if(w > 619) return s;
    var max = wide(w), few = max/(parseInt(font.slice(4), 10)*.8), set = false;   // короткие слова влезают заведомо, их не меряем
    return s.replace(/[^ -]+-?/g, function(x){
      if(x.length < few) return x;
      var k = font+max+x; if(softs[k]) return softs[k];
      if(!set){ ctx = ctx || document.createElement("canvas").getContext("2d"); ctx.font = font+' "EB Garamond",Georgia,serif'; set = true; }
      var y = ctx.measureText(x).width*1.02 < max ? x : x.replace(/[a-zа-яёà-ÿ]+/gi, hyph); if(!document.fonts || document.fonts.check(ctx.font)) softs[k] = y; return y;
    });
  }
  function name(book, s){ return book.kl && book.kl.view() === "grid" ? soft(s, "600 20px", inTile) : soft(s, "600 22px", inList); }
  // сменился вид или ширина, а строки уже нарисованы: переносы ставятся заново
  function fit(book, m){
    [].forEach.call(m.querySelectorAll(".ic-kl-row"), function(a){
      var it = book.byId[a.getAttribute("data-id")], b = a.querySelector("b"), s; if(!it || it.kind === "g" || !b) return;
      s = name(book, title(it)); if(b.textContent !== s) b.textContent = s;
    });
  }
  function inTile(w){ return (w-70)/2; }
  function inList(w){ return w < 375 ? w-165 : w-179; }
  function plural(lang, n, f){ var i = lang === "ru" ? (n%10 === 1 && n%100 !== 11 ? 0 : n%10 > 1 && n%10 < 5 && (n%100 < 10 || n%100 > 20) ? 1 : 2) : (lang === "fr" ? n < 2 : n === 1) ? 0 : 1; return n+" "+f[i]; }

  var S = null;   // связь с сайтом: {lang(), esc(), calm()}
  function esc(s){ return S.esc(s); }
  function U(){ return UI[S.lang()] || UI.ru; }

  /* ================= экран монограмм: один живой узел на всю книгу ================= */
  var MONO = null;
  var ARROW = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v12M7.5 11.2l4.5 4.5 4.5-4.5M4.5 20h15"/></svg>';
  // окно сохранения (sohranit.js, sohranit.css) — общий модуль, грузится вместе с экраном монограмм
  var svP = null;
  function saver(){
    return svP || (svP = Promise.all([
      new Promise(function(ok, no){ var x = document.createElement("script"); x.src = BASE+"sohranit.js"+VQ; x.onload = ok; x.onerror = function(){ x.remove(); no(); }; document.head.appendChild(x); }),
      new Promise(function(ok, no){ var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE+"sohranit.css"+VQ; l.onload = ok; l.onerror = function(){ l.remove(); no(); }; document.head.appendChild(l); })
    ]).then(function(){ return window.Kartinka; }, function(){ svP = null; throw new Error("sohranit"); }));
  }
  // удержание 0,45 с на одном месте; сдвиг больше 8 точек отменяет
  function holder(fire){
    var t = 0, x = 0, y = 0;
    function off(){ clearTimeout(t); t = 0; }
    return {down:function(e){ off(); if(e.button || e.isPrimary === false) return; x = e.clientX; y = e.clientY; t = setTimeout(function(){ t = 0; fire(); }, 450); }, move:function(e){ if(t && Math.hypot(e.clientX-x, e.clientY-y) > 8) off(); }, off:off};
  }
  function mono(book){
    if(MONO) return MONO;
    var VM = document.createElement("section"); VM.className = "ic-vm vr-b1"; VM.id = "vr-vm";
    VM.innerHTML = '<div id="vr-ms"><div id="vr-hero"><div id="vr-fr"></div><div id="vr-hs"></div></div><div id="vr-name"></div><div id="vr-row"><button id="vr-sv" hidden>'+ARROW+'<span></span></button><button id="vr-mo"></button></div></div>'+
      '<div id="vr-li"><div class="sc"><fieldset><legend><h2 id="vr-h"></h2></legend><div id="vr-g"></div></fieldset></div><button id="vr-bk"></button></div>'+
      '<nav id="vr-dock"><div id="vr-u"><button id="vr-th"><svg width="24" height="24" viewBox="0 0 24 24"><g id="vr-tg"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></g></svg></button><div class="u"><i></i><button data-t="1" class="on"></button><button data-t="2"></button></div><button id="vr-er"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/></svg></button></div><div id="vr-k"></div><div id="vr-dr"></div></nav>';
    var B = document.createElement("div"); B.id = "vr-big"; B.setAttribute("role", "dialog"); B.setAttribute("aria-modal", "true");
    B.innerHTML = '<div id="vr-sh"></div><div id="vr-st"></div><div id="vr-cap"></div><button id="vr-bs">'+ARROW+'<span></span></button><button id="vr-x"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l14 14M20 6L6 20"/></svg></button>';
    function $(s){ return VM.querySelector(s) || B.querySelector(s); }
    function $$(s){ return [].slice.call(VM.querySelectorAll(s)); }
    var R0 = document.documentElement, base = book.dir, M = [], By = {}, L = [], V = 0, tab = "1", RR = [], DONE = new Set(), SHT = {}, KEEP = {};
    book.mono.forEach(function(m){ var a = [m[0], m[1], m[2], m[3]]; M.push(a); (By[a[0]] = By[a[0]] || []).push(a); });
    // буквы из титула Картари: рисунки лежат в данных книги
    var sym = document.createElement("div"); sym.className = "vr-sym"; document.body.appendChild(sym);
    var abc, abcQ = new Promise(function(ok){ abc = ok; });
    (function load(k){ fetch(base+"letters.svg").then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(t){ sym.innerHTML = t; abc(); }).catch(function(){ if(k < 3) setTimeout(function(){ load(k+1); }, 900); }); })(0);
    function sheet(u){ return SHT[u] || (SHT[u] = new Promise(function(ok){ var i = new Image(); i.onload = function(){ var f = function(){ DONE.add(u); KEEP[u] = i; ok(); }; if(i.decode) i.decode().then(f, f); else f(); }; i.onerror = function(){ delete SHT[u]; ok(); }; i.src = u; })); }
    var MV = book.meta && book.meta.monoV || {};   // номер пересобранного листа в адресе: без него у людей осталась бы старая картинка
    function pu(g){ return base+"mono/p"+g+".webp"+(MV[g] ? "?v="+MV[g] : ""); }
    function hu(g){ return base+"mono/h"+g+".webp"+(MV[g] ? "?v="+MV[g] : ""); }
    function bp(k){ return "background-position:"+(k%5*25)+"% "+((k/5|0)*50)+"%"; }
    // знак в круге — картинкой с decoding="sync": фон Safari раскодирует после показа, и на первых кадрах листа круг стоял пустым
    function big(u, k){ return '<span class="s"><img src="'+u+'" alt="" decoding="sync" draggable="false" style="left:'+(-(k%5)*100)+'%;top:'+(-(k/5|0)*100)+'%"></span>'; }
    function key(a){ return Array.from(new Set(a)).sort().join(""); }
    var OK = window.CSS && CSS.supports("transition-timing-function", SP) ? SP : "cubic-bezier(.3,1.2,.4,1)";
    function anim(e, f, o){ return S.calm() || !e || !e.animate ? null : e.animate(f, o); }
    function lit(c){ return '<svg class="l" viewBox="0 0 '+LW[c]+' 100" aria-hidden="true"><use href="#L'+c+'"/></svg>'; }
    function lab(c){ return lit(c)+(c === "I" ? " <small>J</small>" : c === "V" ? " <small>U</small>" : ""); }
    function cap(m){ return '<b aria-label="'+m[0]+'">'+m[0].split("").map(lit).join("")+'</b><span>'+U().pg+" "+m[3]+'</span>'; }
    function fill(s, v){ return s.replace(/\{\w\}/, v); }

    $("#vr-k").innerHTML = AL.map(function(c){ return '<button data-c="'+c+'" aria-label="'+c+'">'+lab(c)+'</button>'; }).join("");
    // список похожих считается сразу, а рисуется только когда его открыли
    function near(){
      var k = key(L), m = (By[k] || [])[0], R, t, u = U();
      function has(x){ return k.split("").every(function(c){ return x[0].indexOf(c) >= 0; }); }
      if(!k){ R = M.filter(function(x){ return x[0].length === 1; }); t = u.all; }
      else if(k.length < 3){ R = M.filter(function(x){ return x[0].length > k.length && has(x); }).sort(function(a, b){ return a[0].length - b[0].length || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); }); t = fill(k.length === 1 ? u.more1 : u.more, R.length); }
      else {
        R = [].concat.apply([], [k[0]+k[1], k[0]+k[2], k[1]+k[2]].map(function(p){ return By[p] || []; })); t = u.pairs;
        if(!m){ R = R.concat(M.filter(function(x){ return x[0].length === 3 && x[0].split("").filter(function(c){ return k.indexOf(c) >= 0; }).length === 2; })); t = fill(u.like, R.length); }
      }
      RR = R; $("#vr-mo").textContent = t; fitRow(); $("#vr-h").textContent = t; return k;
    }
    // «Сохранить» и список похожих в одном ряду; вместе не помещаются — от «Сохранить» остаётся значок
    var cur = null, hadSv = false;
    function fitRow(){
      var r = $("#vr-row"), s = $("#vr-sv"), o = $("#vr-mo"), w; s.hidden = !cur; r.classList.toggle("two", !!cur); r.classList.remove("sm", "xs"); if(!cur){ hadSv = false; return; }
      w = r.clientWidth - 24; if(w > 0){ if(s.offsetWidth+o.offsetWidth+10 > w) r.classList.add("sm"); if(s.offsetWidth+o.offsetWidth+10 > w) r.classList.add("xs"); }
      if(!hadSv) anim(s, {opacity:[0,1]}, {duration:300, easing:"ease"}); hadSv = true;
    }
    // картинка для сохранения: светлый знак на тёмном или тёмный на бумаге — как сейчас на экране
    function keep(m, light){
      if(!m) return; var w = book.meta.ui[S.lang()].save;
      saver().then(function(K){ K.sheet({name:"verrien-"+m[0]+"-library.94hours.com.png", alt:U().mono+" "+m[0], light:light, words:w, still:S.calm(), layer:S.layer, build:function(){ return K.build({sheet:hu(m[1]), cols:5, rows:3, k:m[2], light:light}); }}); }).catch(function(){});
    }
    function lit_(){ return R0.classList.contains("vr-lt"); }
    $("#vr-sv").addEventListener("click", function(){ keep(cur, lit_()); });
    (function(){ var h = holder(function(){ keep(cur, lit_()); }), e = $("#vr-hero"); e.addEventListener("pointerdown", function(x){ if(cur) h.down(x); }); window.addEventListener("pointermove", h.move, {passive:true}); ["pointerup","pointercancel"].forEach(function(n){ window.addEventListener(n, h.off); }); e.addEventListener("contextmenu", function(x){ x.preventDefault(); }); })();
    setTimeout(function(){ saver().then(function(K){ K.warm(); }, function(){}); }, 1200);
    var io = null;
    function watch(box, list){ var o = new IntersectionObserver(function(E){ E.forEach(function(x){ if(!x.isIntersecting) return; o.unobserve(x.target); var el = x.target, u = el.getAttribute("data-u"); sheet(u).then(function(){ el.style.backgroundImage = "url("+u+")"; requestAnimationFrame(function(){ el.classList.add("ok"); }); }); }); }, {root:box, rootMargin:"900px 0px"}); [].forEach.call(list, function(e){ o.observe(e); }); return o; }
    var listK = "";
    function fillList(){
      var k = near(); listK = k;
      $("#vr-g").innerHTML = RR.map(function(m, i){ return '<button data-i="'+i+'" aria-label="'+U().mono+" "+m[0]+'"><span class="s" data-u="'+pu(m[1])+'" style="'+bp(m[2])+'"></span><em>'+m[0].split("").map(function(c){ return !k || k.indexOf(c) >= 0 ? c : "<i>"+c+"</i>"; }).join("")+'</em></button>'; }).join("");
      if(io) io.disconnect(); io = watch($("#vr-li .sc"), $("#vr-g").querySelectorAll(".s"));
    }
    function list(on){ if(on){ fillList(); $("#vr-li .sc").scrollTop = 0; } VM.classList.toggle("ls", on); }
    $("#vr-mo").addEventListener("click", function(){ list(true); });
    $("#vr-bk").addEventListener("click", function(){ list(false); });
    // знак меняется одним спокойным переходом: новый проступает сквозь старый, пустого круга нет
    var tk = 0, was = "";
    function name(k, m, l){
      var N = $("#vr-name"), t = m ? k : "";
      if(t !== was){
        var b = N.querySelector("b"); if(!b){ N.innerHTML = "<b></b><span></span>"; b = N.firstChild; }
        var have = [].map.call(b.children, function(e){ return e.getAttribute("data-c"); });
        [].slice.call(b.children).forEach(function(e){ if(t.indexOf(e.getAttribute("data-c")) < 0) e.remove(); });
        t.split("").forEach(function(c, i){ if(have.indexOf(c) < 0){ var d = document.createElement("i"); d.setAttribute("data-c", c); d.innerHTML = lit(c); b.insertBefore(d, b.children[i] || null); anim(d, {opacity:[0,1]}, {duration:300, easing:"ease"}); } });
        b.setAttribute("aria-label", t); was = t;
      }
      var sn = N.querySelector("span"); if(sn) sn.textContent = m ? U().pg+" "+m[3] : "";
      var old = N.querySelector("button"); if(old) old.remove();
      if(m && l > 1) N.insertAdjacentHTML("beforeend", "<button>"+esc(U().other)+"</button>");
    }
    function draw(){
      var k = key(L), l = By[k] || [], m = l[V % Math.max(1, l.length)], H = $("#vr-hs"), id = ++tk, u = U();
      $$("#vr-k button").forEach(function(b){ b.classList.toggle("on", L.indexOf(b.getAttribute("data-c")) >= 0); });
      $("#vr-er").classList.toggle("no", !L.length);
      cur = m || null; near(); name(k, m, l.length);
      var src = m ? hu(m[1]) : "", hint = !m ? (k ? fill(u.none, k) : tab === "2" ? u.h2 : u.h1) : "", tag = m ? src+m[2] : S.lang()+hint;
      function show(ready){
        if(id !== tk) return;
        var n = document.createElement("div"); n.className = "no";
        n.innerHTML = m ? big(ready || pu(m[1]), m[2]) : '<div id="vr-hint">'+esc(hint)+'</div>';
        n.setAttribute("data-k", tag);
        var old = [].slice.call(H.children); H.appendChild(n); H.classList.remove("sp"); void n.offsetWidth;
        requestAnimationFrame(function(){ n.classList.remove("no"); old.forEach(function(o){ o.classList.add("no"); clearTimeout(o.t); o.t = setTimeout(function(){ o.remove(); }, 420); }); });
      }
      var top = H.lastElementChild; if(top && top.getAttribute("data-k") === tag){ H.classList.remove("sp"); return; }
      if(!m) return show();
      if(DONE.has(src)) return show(src);
      sheet(src).then(function(){ show(DONE.has(src) ? src : ""); });
    }
    $("#vr-name").addEventListener("click", function(e){ if(e.target.closest("button")){ V++; draw(); } });
    // буквы
    $("#vr-k").addEventListener("click", function(e){
      var b = e.target.closest("button"); if(!b) return; var c = b.getAttribute("data-c");
      if(L.indexOf(c) >= 0) L = L.filter(function(x){ return x !== c; }); else if(L.length === 3) L = L.slice(1).concat(c); else L = L.concat(c);
      V = 0; draw();
    });
    $("#vr-er").addEventListener("click", function(){ if(!L.length) return; if(tab === "2"){ L = []; mem.fill(""); wheels(); } else L.pop(); V = 0; draw(); });
    // барабаны: пустой складывается в узкий с плюсом, нажатие на букву в окошке тоже складывает
    var DR = [""].concat(AL), mem = ["","",""];
    $("#vr-dr").innerHTML = [0,1,2].map(function(i){ return '<div class="q"><div class="d" tabindex="0" role="listbox">'+DR.map(function(c){ return '<button tabindex="-1" role="option">'+(c ? "<span>"+lab(c)+"</span>" : "")+'</button>'; }).join("")+'</div><button class="p"><svg class="l" viewBox="0 0 100 100"><use href="#Lplus"/></svg></button></div>'; }).join("");
    var Q = $$(".q"), D = $$(".d"), mute = 0, mt = 0, keepS = [0,0,0];
    function at(d){ return Math.max(0, Math.min(23, Math.round(d.scrollTop/RH))); }
    function opened(){ return Q.filter(function(q){ return !q.classList.contains("x"); }).length; }
    function hush(ms){ mute = 1; clearTimeout(mt); mt = setTimeout(function(){ mute = 0; }, ms); }
    function bend(d){ var t = d.scrollTop; for(var i = Math.max(0, (t/RH|0)-2); i < Math.min(24, (t/RH|0)+4); i++){ var q = (i*RH - t)/RH, e = d.children[i]; e.style.transform = "perspective(300px) rotateX("+(-q*38)+"deg) scale("+(1 - Math.min(1, Math.abs(q))*.26)+")"; e.style.opacity = 1 - Math.min(1, Math.abs(q))*.58; } }
    function fold(i, x){ Q[i].classList.toggle("x", x); D[i].tabIndex = x ? -1 : 0; Q[i].querySelector(".p").tabIndex = x ? 0 : -1; }
    function wheels(){ hush(80); D.forEach(function(d, i){ fold(i, i >= Math.max(1, L.length)); d.scrollTo({top:RH*Math.max(0, DR.indexOf(L[i] || "")), behavior:"instant"}); bend(d); }); keepS = D.map(function(d){ return d.scrollTop; }); }
    function take(){ var N = D.map(function(d, i){ return Q[i].classList.contains("x") ? "" : DR[at(d)]; }).filter(Boolean); if(N.join() !== L.join()){ L = N; V = 0; draw(); return true; } }
    D.forEach(function(d, i){
      var st = 0, moved = 0;
      d.addEventListener("scroll", function(){
        bend(d); if(d.scrollTop) keepS[i] = d.scrollTop; else if(!mute) keepS[i] = 0;
        if(mute || tab !== "2" || Q[i].classList.contains("x")) return;
        moved = 1; $("#vr-hs").classList.add("sp"); clearTimeout(st);
        st = setTimeout(function(){ if(!moved) return; moved = 0; if(!at(d) && opened() > 1){ mem[i] = ""; fold(i, true); } if(!take()) $("#vr-hs").classList.remove("sp"); }, 180);
      }, {passive:true});
      d.addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return; var n = [].indexOf.call(d.children, b); if(n !== at(d)) return d.scrollTo({top:n*RH, behavior:"smooth"}); if(opened() > 1){ mem[i] = DR[n]; fold(i, true); take(); } });
      d.addEventListener("keydown", function(e){ var s = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if(s){ e.preventDefault(); d.scrollTo({top:(at(d)+s)*RH, behavior:"smooth"}); } });
      Q[i].querySelector(".p").addEventListener("click", function(){ hush(120); d.scrollTo({top:RH*Math.max(0, DR.indexOf(mem[i])), behavior:"instant"}); bend(d); fold(i, false); take(); });
    });

    // ---------- открытая монограмма: летит из своего места и возвращается туда же ----------
    var I = -1, busy = 0, dn = null, St = $("#vr-st"), C = $("#vr-cap");
    function card(){ var b = $("#vr-g").children[I]; return b && b.firstElementChild; }
    function put(m){
      C.innerHTML = cap(m);
      var W = innerWidth, H = innerHeight, w = Math.min(W*.9, 620, H-250), h = w, c = C.offsetHeight, t = Math.max(76, Math.min((H-h-20-c)/2-10, H-h-20-c-16-46-24)), bs = $("#vr-bs");
      St.style.cssText = "left:"+(W-w)/2+"px;top:"+t+"px;width:"+w+"px;height:"+h+"px"; C.style.top = t+h+20+"px"; bs.style.top = t+h+20+c+16+"px";
      var lo = pu(m[1]), hi = hu(m[1]);
      St.innerHTML = '<span class="s" style="background-image:url('+lo+');'+bp(m[2])+'"></span>';
      var a = St.firstChild;
      sheet(hi).then(function(){ if(!a.isConnected || !DONE.has(hi)) return; var z = a.cloneNode(); z.style.backgroundImage = "url("+hi+")"; St.appendChild(z); var f = anim(z, {opacity:[0,1]}, {duration:180}); if(f) f.onfinish = function(){ a.remove(); }; else a.remove(); });
      [-1,1].forEach(function(d){ var z = RR[I+d]; if(z) sheet(hu(z[1])); });
    }
    function from(){ var c = card(); if(!c) return "scale(.9)"; var r = c.getBoundingClientRect(), l = parseFloat(St.style.left), t = parseFloat(St.style.top), k = r.width/parseFloat(St.style.width); return "translate("+(r.left-l)+"px,"+(r.top-t)+"px) scale("+k+")"; }
    function open(i){ if(busy || I >= 0) return; I = i; put(RR[i]); B.classList.add("on"); var c = card(); anim(St, {transform:[from(), "none"]}, {duration:460, easing:"cubic-bezier(.3,.9,.25,1)"}); c.style.visibility = "hidden"; $("#vr-x").focus({preventScroll:true}); }
    // now — сразу; away — ушли из книги: тает вместе со страницей (OUT_MS в app.js), потом его прячет index.html
    function close(now, away){
      if(I < 0 || (busy && !now)) return;
      var c = card(), t0 = St.style.transform || "none"; St.style.transform = ""; var t = from(); busy = 1; B.classList.remove("on");
      function end(){ if(c) c.style.visibility = ""; St.innerHTML = ""; I = -1; busy = 0; }
      var a = away ? anim(St, {opacity:[1,0]}, {duration:110, fill:"forwards"}) : now ? null : anim(St, {transform:[t0, t]}, {duration:340, easing:"cubic-bezier(.35,.7,.25,1)", fill:"forwards"});
      if(a) a.onfinish = function(){ end(); a.cancel(); }; else end();
      if(document.activeElement && B.contains(document.activeElement)) document.activeElement.blur();
    }
    function step(d, x0){
      x0 = x0 || 0; var n = I+d, c = card(); if(busy) return; St.style.transform = "";
      if(n < 0 || n >= RR.length){ anim(St, {transform:["translateX("+x0+"px)", "none"]}, {duration:560, easing:OK}); return; }
      busy = 1; anim(C, {opacity:[1,0]}, {duration:120, fill:"forwards"});
      function nx(){ c.style.visibility = ""; I = n; put(RR[n]); C.getAnimations && C.getAnimations().forEach(function(a){ a.cancel(); }); var e = card(); e.scrollIntoView({block:"nearest", behavior:"instant"}); e.style.visibility = "hidden"; busy = 0; anim(St, {transform:["translateX("+d*innerWidth*.6+"px)", "none"], opacity:[0,1]}, {duration:420, easing:"cubic-bezier(.3,.75,.2,1)"}); anim(C, {opacity:[0,1]}, {duration:300, easing:"ease"}); }
      var a = anim(St, {transform:["translateX("+x0+"px)", "translateX("+(x0-d*innerWidth*.5)+"px)"], opacity:[1,0]}, {duration:150, easing:"ease-in"}); if(a) a.onfinish = nx; else nx();
    }
    $("#vr-g").addEventListener("click", function(e){ var b = e.target.closest("button"); if(b) open(+b.getAttribute("data-i")); });
    $("#vr-x").addEventListener("click", function(){ close(); });
    $("#vr-bs").addEventListener("click", function(){ if(I >= 0) keep(RR[I], false); });
    // удержание в крупном виде: то же окно, обычное нажатие (закрыть) после него не срабатывает
    var hb = holder(function(){ if(I < 0 || busy || !dn || dn.a) return; dn = null; keep(RR[I], false); });
    B.addEventListener("contextmenu", function(e){ e.preventDefault(); });
    B.addEventListener("pointerdown", function(e){ if(e.target.closest("#vr-x,#vr-bs") || busy) return; if(e.target.closest("#vr-st")) hb.down(e); dn = {x:e.clientX, y:e.clientY, dx:0, dy:0, a:""}; B.setPointerCapture(e.pointerId); });
    B.addEventListener("pointermove", function(e){ hb.move(e); if(!dn) return; dn.dx = e.clientX-dn.x; dn.dy = e.clientY-dn.y; if(!dn.a && Math.hypot(dn.dx, dn.dy) > 9) dn.a = Math.abs(dn.dx) > Math.abs(dn.dy) ? "x" : "y"; if(dn.a === "x") St.style.transform = "translateX("+dn.dx+"px)"; if(dn.a === "y") St.style.transform = "translateY("+(dn.dy > 0 ? dn.dy : dn.dy/4)+"px)"; });
    function up(){ hb.off(); if(!dn) return; var d = dn; dn = null; if(!d.a) return close(); if(d.a === "x"){ if(Math.abs(d.dx) > 54) step(d.dx < 0 ? 1 : -1, d.dx); else step(1e9, d.dx); } else if(d.dy > 80) close(); else { var t = St.style.transform; St.style.transform = ""; anim(St, {transform:[t, "none"]}, {duration:620, easing:OK}); } }
    B.addEventListener("pointerup", up); B.addEventListener("pointercancel", up);
    B.addEventListener("wheel", function(e){ e.preventDefault(); }, {passive:false});
    // на кнопке дрожь пальца не отменяется: после отменённого touchmove iPhone не присылает click, и «×» не срабатывал (то же в sohranit.js)
    var tx = 0, ty = 0; B.addEventListener("touchstart", function(e){ tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive:true});
    B.addEventListener("touchmove", function(e){ var q = e.touches[0]; if(e.cancelable && (e.touches.length > 1 || !e.target.closest("button") || Math.hypot(q.clientX-tx, q.clientY-ty) > 10)) e.preventDefault(); }, {passive:false});
    document.addEventListener("keydown", function(e){ if(I < 0) return; if(e.key === "Escape") close(); if(e.key === "ArrowRight") step(1); if(e.key === "ArrowLeft") step(-1); if(e.key === "Tab") e.preventDefault(); });
    window.addEventListener("hashchange", function(){ var away = !/^#\/verrien(?![^\/?])/.test(location.hash); B.classList.toggle("go", away); close(true, away); });

    // обводка — только когда ходят клавишами: после пальца Safari рисовал её на крестике
    ["pointerdown","touchstart","mousedown"].forEach(function(n){ window.addEventListener(n, function(){ R0.classList.remove("vr-kb"); }, {passive:true, capture:true}); });
    window.addEventListener("keydown", function(e){ if(!e.metaKey && !e.ctrlKey && !e.altKey) R0.classList.add("vr-kb"); }, true);

    // вид: тёмный основной
    function theme(l){ R0.classList.toggle("vr-lt", l); $("#vr-th").setAttribute("aria-label", l ? U().dark : U().paper); try{ localStorage.setItem("ic-vr-light", l ? "1" : ""); }catch(e){} }
    function pill(){ var b = $(".u .on"), i = $(".u>i"); if(b && b.offsetWidth){ i.style.width = b.offsetWidth+"px"; i.style.transform = "translateX("+b.offsetLeft+"px)"; } }
    $("#vr-th").addEventListener("click", function(){ theme(!R0.classList.contains("vr-lt")); });
    $(".u").addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b || !b.getAttribute("data-t") || b.getAttribute("data-t") === tab) return; tab = b.getAttribute("data-t"); $$(".u [data-t]").forEach(function(x){ x.classList.toggle("on", x === b); }); VM.classList.remove("vr-b1", "vr-b2"); VM.classList.add("vr-b"+tab); pill(); if(tab === "2") wheels(); if(!L.length) draw(); });
    window.addEventListener("resize", function(){ pill(); fitRow(); if(I >= 0) put(RR[I]); });

    // слова на выбранном языке; выбранные буквы, вид и место в списке остаются
    var lang = "";
    function words(){
      var u = U(); if(lang === S.lang()) return; lang = S.lang();
      $("#vr-dock").setAttribute("aria-label", u.pick); $("#vr-bk").textContent = u.toLetters; B.setAttribute("aria-label", u.big);
      $(".u [data-t='1']").textContent = u.letters; $(".u [data-t='2']").textContent = u.drums;
      $("#vr-er").setAttribute("aria-label", u.erase); $("#vr-x").setAttribute("aria-label", u.close); [$("#vr-sv"), $("#vr-bs")].forEach(function(b){ b.querySelector("span").textContent = book.meta.ui[S.lang()].save.btn; });
      $("#vr-th").setAttribute("aria-label", R0.classList.contains("vr-lt") ? u.dark : u.paper);
      D.forEach(function(d, i){ d.setAttribute("aria-label", u.letter+" "+(i+1)); d.firstChild.setAttribute("aria-label", u.empty); });
      $$(".q .p").forEach(function(b){ b.setAttribute("aria-label", u.add); });
      var y = $("#vr-li .sc").scrollTop; draw(); if(VM.classList.contains("ls")){ fillList(); $("#vr-li .sc").scrollTop = y; }
    }
    var light = false; try{ light = !!localStorage.getItem("ic-vr-light"); }catch(e){}
    words(); theme(light); wheels();
    document.body.appendChild(B);
    var hot = false; window.addEventListener("touchstart", function(e){ hot = !!(e.target.closest && e.target.closest("#vr-dr,#vr-li,#vr-big")); }, {passive:true, capture:true});
    function still(s, l){
      var e = VM.cloneNode(true), d = [].slice.call(e.querySelectorAll(".d")), sc = e.querySelector("#vr-li .sc");
      if(!VM.classList.contains("ls")) e.querySelector("#vr-g").textContent = "";
      e.setAttribute("aria-hidden", "true"); e.inert = true;
      return {el:e, set:function(){ d.forEach(function(x, i){ x.scrollTo({top:s[i] || keepS[i] || 0, behavior:"instant"}); }); sc.scrollTop = l; }};
    }
    // узел стоит то на листе, который едет, то на странице
    function sit(box){
      var g = box && box.querySelector(".vr-mg"); if(!g) return;
      words(); if(VM.parentNode === g) return;
      var s = D.map(function(d){ return d.scrollTop; }), l = $("#vr-li .sc").scrollTop, was = VM.parentNode, c = null;
      // лист ещё закрывает страницу: на нём остаётся неподвижная копия, иначе видна пустая бумага, пока лист не снят
      if(was && was.isConnected && was.closest(".ic-kl-pane")) c = still(s, l);
      g.textContent = ""; g.appendChild(VM); hush(200);
      if(c){ was.appendChild(c.el); c.set(); }
      D.forEach(function(d, i){ d.scrollTo({top:s[i] || keepS[i] || 0, behavior:"instant"}); bend(d); });
      $("#vr-li .sc").scrollTop = l; pill(); fitRow();
    }
    if(document.fonts) document.fonts.ready.then(function(){ pill(); fitRow(); });
    return MONO = {ready:abcQ, sit:sit, words:words, busy:function(){ return hot || I >= 0; }, has:function(el){ return el.contains(VM); }, leave:function(){ close(true); }};
  }

  /* ================= книга на listy.js ================= */
  function tabOf(it){ return it.kind === "e" ? "e"+(it.g || "") : it.kind; }
  // порядок в файле и есть порядок на странице
  function part(book, t){ var P = book.vrP; if(!P){ P = book.vrP = {}; book.items.forEach(function(it){ var k = tabOf(it); (P[k] = P[k] || []).push(it); }); } return P[t] || []; }
  function title(it){ var L = S.lang(); return L === "ru" ? tie(it.ru) : L === "en" ? it.en : it.fr; }
  // пояснение девиза на языке страницы; девизы без русского пояснения не переводятся ни на один язык
  function expl(it){ var L = S.lang(); return !it.motto_ru ? "" : L === "ru" ? tie(it.motto_ru) : L === "en" ? it.motto_en || "" : it.motto_fr || ""; }

  function data(book, href){
    var u = U(), L = S.lang(), M = book.meta, K = M.ui[L] || M.ui.ru;
    function row(it){
      var x = {id:it.id, href:href(it.id), title:title(it), motto:"", text:""};
      x.alt = x.title;
      if(it.kind === "e"){ x.motto = expl(it); x.text = it.motto; }
      else if(it.kind === "a") x.motto = expl(it) || (L === "fr" ? "" : it.fr);
      var T = x.title, O = x.motto;   // ширина экрана известна, когда строка рисуется
      if(it.kind !== "g") Object.defineProperties(x, {title:{get:function(){ return name(book, T); }}, motto:{get:function(){ return soft(O, "400 18px", inList); }}});
      return x;
    }
    var themes = M.themes.map(function(T, g){
      var id = "e"+(g || ""), its = part(book, id), name = T.name[L] || T.name.ru;
      return {id:id, fam:"e", top:u.tabs[1], href:href(id), label:name, name:name, title:name, lead:plural(L, its.length, u.leadE), cls:"ic-cam vr vr-e",
        groups:[{name:name, solo:1, items:its.map(row), subs:T.groups.map(function(s, k){ return {name:s[L] || s.ru, items:its.filter(function(x){ return x.sg === k; }).map(row)}; })}]};
    });
    var A = part(book, "a"), G = part(book, "g");
    return {navLabel:u.nav, rowLabel:u.themes, viewsLabel:u.viewsLabel, views:u.views, q:L === "en" ? ["“","”"] : ["«","»"], next:u.next, pre:"",
      tabs:[{id:"", href:href(""), label:K.tab, cls:"ic-cam ic-sym ic-cam-book vr vr-kn", frame:5,
          groups:K.BOOK.map(function(g, i){ return {name:tieH(g.n), title:tieH(g.t), bare:!i, html:tieH(g.h).replace(/\{base\}/g, esc(book.dir))}; })},
        {id:"m", href:href("m"), label:u.tabs[0], nofin:1, norow:1, cls:"vr vr-m", groups:[{name:u.tabs[0], bare:true, html:'<div class="vr-mg"></div>'}]}].concat(themes, [
        {id:"a", href:href("a"), label:u.tabs[2], title:u.tabs[2], lead:plural(L, A.length, u.leadA), cls:"ic-cam vr vr-a",
          groups:M.agroups.map(function(n, g){ return {name:n[L] || n.ru, items:A.filter(function(x){ return x.g === g; }).map(row)}; })},
        {id:"g", href:href("g"), label:u.tabs[3], title:u.tabs[3], lead:plural(L, G.length, u.leadG), norow:1, view:"list", cls:"ic-cam vr vr-g",
          groups:[{name:u.tabs[3], bare:true, items:G.map(row)}]}])};
  }

  // статья: картинка, название, девиз, страница. ready — крупная картинка уже нарисована, thumb — пока под ней стоит маленькая
  function article(book, it, o){
    var u = U(), L = S.lang(), name = title(it), x = expl(it), g = it.kind === "g";
    var motto = it.kind === "e" ? (x ? "<p>"+(L === "fr" ? "« "+esc(x)+" »" : L === "en" ? "“"+esc(x)+"”" : "«"+esc(x)+"»")+"</p>" : "")+'<span>'+esc(it.motto)+"</span>"
      : it.kind === "a" && L !== "fr" ? '<p lang="fr">'+esc(it.fr)+"</p>" : "";
    return {t:tabOf(it), html:(o.top || "")+
      '<span class="ic-cam-pic ic-cam-hw'+(g ? " vr-hg" : "")+(o.ready ? " ic-cam-ok" : o.thumb ? " ic-cam-th" : "")+'"'+(o.thumb ? ' style="background-image:url(\''+esc(o.thumb)+'\')"' : "")+'><img class="ic-cam-hero" src="'+esc(o.src)+'" width="900" height="'+(g ? Math.round(900/it.ratio) : 900)+'" alt="'+esc(name)+'" decoding="sync"></span>'+
      '<h1 data-anchor="h"'+(name.length > 58 ? ' class="vr-l"' : "")+'>'+esc(name)+'</h1>'+(motto ? '<div class="ic-cam-motto" data-anchor="d">'+motto+'</div>' : "")+
      '<p class="vr-st">'+u.page+" "+esc(it.page)+'</p>'+(o.more || "")};
  }

  window.Verrien = {
    init:function(site){ S = site; },
    tab:tabOf, part:part, data:data, fit:fit, article:article, mono:mono,
    has:function(){ return !!MONO; },
    menu:function(fromBook){ var u = U(); return {label:u.pager, prev:u.prev, next:u.nxt, home:fromBook ? u.toBook : u.back}; },
    isTab:function(t){ return /^(m|e[1-9]?|a|g)$/.test(t); }
  };
})();
