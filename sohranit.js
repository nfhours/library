/* Сохранение гравюры картинкой: сборка файла, подпись сайта и окно «Сохранить картинку».
   Про книги ничего не знает: лист, место знака на нём, имя файла и слова приходят снаружи. Подключены экран монограмм Веррьена (verrien.js, keep) и гравюры всех книг (app.js, kpOf).
   Kartinka.sign(цвет)  — подпись LIBRARY / library.94hours.com, одна на все книги
   Kartinka.build(o)    — файл PNG 1600 × 2000 с монограммой
   Kartinka.plate(o)    — то же с гравюрой, её названием, автором и годом
   Kartinka.sheet(o)    — окно снизу с готовой картинкой и кнопкой */
(function(){
  "use strict";
  var BASE = document.currentScript.src.replace(/[^\/]*$/, ""), W = 1600, H = 2000, LOW = 110;
  var INK = "#1c1711", LIGHT = "#f0e9da", DARK = "#1b1712";

  // ---------- подпись ----------
  // Низ букв подписи — у нижнего края холста, ширина по содержимому: ставить по центру, холстом вниз на LOW от края картинки.
  var markP = null;
  function mark(){ return markP || (markP = new Promise(function(ok, no){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = function(){ markP = null; no(new Error("wordmark")); }; i.src = BASE+"img/wordmark_library_light.png"; })); }
  function font(f, s){   // без ожидания холст взял бы чужой шрифт
    f = f || '74px "EB Garamond"'; s = s || "library.94hours.com"; if(!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load(f, s), new Promise(function(r, no){ setTimeout(function(){ no(new Error("font")); }, 8000); })]).then(function(l){ if(!l.length) throw new Error("font"); });
  }
  function sign(color){
    return Promise.all([mark(), font()]).then(function(r){
      var s = "library.94hours.com", c = document.createElement("canvas"), x = c.getContext("2d"), m, up, dn, mh = 62, mw = r[0].naturalWidth*mh/r[0].naturalHeight, w;
      x.font = '74px "EB Garamond"'; m = x.measureText(s); up = Math.ceil(m.actualBoundingBoxAscent); dn = Math.ceil(m.actualBoundingBoxDescent);
      w = c.width = Math.ceil(Math.max(m.width, mw))+8; c.height = mh + 39 + up + dn;
      x.imageSmoothingQuality = "high"; x.drawImage(r[0], (w - mw)/2, 0, mw, mh);
      x.font = '74px "EB Garamond"'; x.textAlign = "center"; x.fillStyle = "#fff"; x.fillText(s, w/2, mh + 39 + up);
      x.globalCompositeOperation = "source-in"; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);   // цвет по прозрачности
      return c;
    });
  }

  // ---------- рисование: работает и в отдельном потоке, и на странице, поэтому снаружи ничего не берёт ----------
  // o: {cols, rows, k — место знака на листе, ink, bg, low, W, H}; sheet, paper, sig — картинки; mk(w, h) — холст
  function paint(o, sheet, paper, sig, mk){
    var cw = Math.round(sheet.width/o.cols), ch = Math.round(sheet.height/o.rows), c = mk(cw, ch), x = c.getContext("2d", {willReadFrequently:true}), d, A = new Float32Array(cw*ch), i, j, a, b, n;
    x.drawImage(sheet, o.k%o.cols*cw, (o.k/o.cols|0)*ch, cw, ch, 0, 0, cw, ch); d = x.getImageData(0, 0, cw, ch).data;
    var x0 = cw, x1 = -1, y0 = ch, y1 = -1;
    for(j = n = 0; j < ch; j++) for(i = 0; i < cw; i++, n++){ a = A[n] = d[n*4+3]/255; if(a > .1){ if(i < x0) x0 = i; if(i > x1) x1 = i; if(j < y0) y0 = j; if(j > y1) y1 = j; } }
    if(x1 < 0) throw new Error("пустая клетка");
    // Знак увеличивается кубическим сплайном: он же слегка размывает, и край потом выправляет ступень 0,34–0,60.
    // Самые тонкие линии после размытия не дотянули бы до ступени и порвались. Поэтому слабое место (пик рядом ниже 0,64) сперва усиливается до 0,64;
    // пустоте усиливать нечего, пропуски книги остаются пропусками.
    var P = new Float32Array(cw*ch), T = new Float32Array(cw*ch), G = new Float32Array(cw*ch);
    for(j = n = 0; j < ch; j++) for(i = 0; i < cw; i++, n++) T[n] = ((i ? A[n-1] : 0) + 4*A[n] + (i < cw-1 ? A[n+1] : 0))/6;
    for(j = n = 0; j < ch; j++) for(i = 0; i < cw; i++, n++) P[n] = ((j ? T[n-cw] : 0) + 4*T[n] + (j < ch-1 ? T[n+cw] : 0))/6;
    for(j = 1; j < ch-1; j++) for(i = 1; i < cw-1; i++){
      n = j*cw+i; if(!A[n]){ continue; }
      a = Math.max(P[n-cw-1], P[n-cw], P[n-cw+1], P[n-1], P[n], P[n+1], P[n+cw-1], P[n+cw], P[n+cw+1]);
      b = a >= .64 ? 1 : Math.min(2.6, .64/Math.max(a, 1e-6)); G[n] = A[n]*(1 + (b - 1)*Math.max(0, Math.min(1, (a - .12)/.1)));
    }
    // размер по самому рисунку: поле 1180 по ширине, высокие знаки не выше 1180; середина (800, 870)
    var bw = x1-x0+1, bh = y1-y0+1, k = Math.min(1180/bw, 1180/bh), w = Math.ceil(bw*k)+12, h = Math.ceil(bh*k)+12;
    function taps(len, c0, size){ var S = new Int32Array(len), V = new Float32Array(len*4), q, s, f, g; for(q = 0; q < len; q++){ s = (q + .5 - len/2)/k + c0 - .5; f = Math.floor(s); g = s - f; S[q] = f-1; V[q*4] = (1-g)*(1-g)*(1-g)/6; V[q*4+1] = (3*g*g*g - 6*g*g + 4)/6; V[q*4+2] = (-3*g*g*g + 3*g*g + 3*g + 1)/6; V[q*4+3] = g*g*g/6; } return {S:S, V:V}; }
    var X = taps(w, (x0+x1+1)/2), Y = taps(h, (y0+y1+1)/2), R = new Float32Array(w*ch), s0, v0, r, u, t;
    for(j = 0; j < ch; j++) for(i = 0; i < w; i++){ s0 = X.S[i]; u = 0; for(t = 0; t < 4; t++) if(s0+t >= 0 && s0+t < cw) u += G[j*cw+s0+t]*X.V[i*4+t]; R[j*w+i] = u; }
    var zc = mk(w, h), z = zc.getContext("2d"), I = z.createImageData(w, h), D = new Uint32Array(I.data.buffer), ink = parseInt(o.ink.slice(1), 16), rgb = (ink>>16 | ink & 0xff00 | (ink & 255)<<16)>>>0;
    for(j = 0; j < h; j++){ s0 = Y.S[j]; v0 = j*4; for(i = 0; i < w; i++){ u = 0; for(t = 0; t < 4; t++){ r = s0+t; if(r >= 0 && r < ch) u += R[r*w+i]*Y.V[v0+t]; } if(u <= .34) continue; u = u >= .6 ? 1 : (u - .34)/.26; D[j*w+i] = (rgb | Math.round(u*u*(3 - 2*u)*255)<<24)>>>0; } }
    z.putImageData(I, 0, 0);
    var oc = mk(o.W, o.H), q = oc.getContext("2d"); q.fillStyle = o.bg; q.fillRect(0, 0, o.W, o.H);
    if(paper){ q.imageSmoothingQuality = "high"; for(j = 0; j < o.H; j += o.W) q.drawImage(paper, 0, j, o.W, o.W); }
    q.drawImage(zc, Math.round(o.W/2 - w/2), Math.round(870 - h/2)); q.drawImage(sig, Math.round(o.W/2 - sig.width/2), o.H - o.low - sig.height);
    return oc;
  }
  // ---------- гравюра ----------
  // o: {scan — рисунок на бумаге скана, top, w, h — поле; ink, bg, W, H}; foot — готовые подписи во весь лист. Тоже без внешних имён
  function plate(o, pic, paper, foot, mk){
    var pw = pic.width, ph = pic.height, src = pic, c, x, I, d, i, j, n;
    if(o.scan){
      // бумага скана: в каждой клетке берётся светлое (95 из 100), между клетками плавно; темнее бумаги — краска, и чем темнее, тем плотнее. Полутона остаются
      c = mk(pw, ph); x = c.getContext("2d", {willReadFrequently:true}); x.drawImage(pic, 0, 0, pw, ph); I = x.getImageData(0, 0, pw, ph); d = I.data;
      var L = new Float32Array(pw*ph), S = Math.max(40, Math.round(Math.max(pw, ph)/22)), gw = Math.ceil(pw/S), gh = Math.ceil(ph/S), G = new Float32Array(gw*gh), all = new Uint32Array(256), h, a, b, k;
      for(n = 0; n < L.length; n++){ L[n] = .299*d[n*4] + .587*d[n*4+1] + .114*d[n*4+2]; all[L[n]|0]++; }
      function part(H, N, q){ var s = 0, v = 0; for(; v < 255; v++){ s += H[v]; if(s >= N*q) break; } return v; }
      var white = part(all, L.length, .9), black = Math.min(part(all, L.length, .01), white*.5);
      for(j = 0; j < gh; j++) for(i = 0; i < gw; i++){ h = new Uint32Array(256); k = 0; for(b = j*S; b < Math.min(ph, j*S+S); b++) for(a = i*S; a < Math.min(pw, i*S+S); a++){ h[L[b*pw+a]|0]++; k++; } G[j*gw+i] = Math.max(part(h, k, .95), white*.86); }   // сплошная штриховка — не бумага
      for(j = n = 0; j < ph; j++){
        var fy = Math.max(0, Math.min(gh-1, j/S - .5)), y0 = fy|0, y1 = Math.min(gh-1, y0+1), ty = fy - y0;
        for(i = 0; i < pw; i++, n++){
          var fx = Math.max(0, Math.min(gw-1, i/S - .5)), x0 = fx|0, x1 = Math.min(gw-1, x0+1), tx = fx - x0;
          var B = ((G[y0*gw+x0]*(1-tx) + G[y0*gw+x1]*tx)*(1-ty) + (G[y1*gw+x0]*(1-tx) + G[y1*gw+x1]*tx)*ty)*.93;
          a = (B - L[n])/(B - black); a = a < 0 ? 0 : a > 1 ? 1 : a; d[n*4] = 28; d[n*4+1] = 23; d[n*4+2] = 17; d[n*4+3] = Math.round(a*255);
        }
      }
      x.putImageData(I, 0, 0); src = c;
      if(o.only) return c;   // только гравюра без бумаги скана — для крупного вида
    }
    var q = Math.min(o.w/pw, o.h/ph, 2), w = Math.round(pw*q), t = Math.round(ph*q), oc = mk(o.W, o.H), z = oc.getContext("2d");
    z.fillStyle = o.bg; z.fillRect(0, 0, o.W, o.H); z.imageSmoothingQuality = "high"; if(paper) for(j = 0; j < o.H; j += o.W) z.drawImage(paper, 0, j, o.W, o.W);
    z.drawImage(src, Math.round((o.W - w)/2), Math.round(o.top + (o.h - t)/2), w, t); z.drawImage(foot, 0, 0);
    return oc;
  }
  // подписи снизу вверх: знак сайта, автор и год, название. Название в одну или две строки, от 84 до 64; самые длинные в две не входят и при 64 — им три строки
  function foot(o){
    var F = '"EB Garamond"', name = String(o.title).replace(/\s+/g, " ").trim();
    return Promise.all([sign(INK), font('500 84px '+F, name), font('62px '+F, o.by)]).then(function(r){
      var c = document.createElement("canvas"), x = c.getContext("2d"), MAX = W - 240, words = name.split(" "), px, lines = null; c.width = W; c.height = H;
      function wid(a, b){ return x.measureText(words.slice(a, b).join(" ")).width; }
      function cut(n){   // n строк, самая длинная как можно короче
        var best = null; (function go(a, left, acc, m){ if(left === 1){ m = Math.max(m, wid(a, words.length)); if(m <= MAX && (!best || m < best.m)) best = {m:m, l:acc.concat(words.slice(a).join(" "))}; return; }
          for(var b = a+1; b <= words.length-left+1; b++){ var w = wid(a, b); if(w > MAX) break; go(b, left-1, acc.concat(words.slice(a, b).join(" ")), Math.max(m, w)); } })(0, n, [], 0); return best && best.l;
      }
      for(px = 84; px >= 64 && !lines; px -= 2){ x.font = "500 "+px+"px "+F; lines = cut(1) || cut(2); if(lines) break; }
      if(!lines){ px = 64; x.font = "500 64px "+F; lines = cut(3) || [name]; }
      var top = H - 100 - r[0].height, y = top - 74, m, step = px*1.08;
      x.textAlign = "center"; x.drawImage(r[0], Math.round((W - r[0].width)/2), top);
      x.font = "62px "+F; x.fillStyle = "#4a4134"; m = x.measureText("р,у"); y -= Math.ceil(m.actualBoundingBoxDescent); x.fillText(o.by, W/2, y);
      y -= 85; x.font = "500 "+px+"px "+F; x.fillStyle = INK; for(var i = lines.length-1; i >= 0; i--) x.fillText(lines[i], W/2, y - (lines.length-1-i)*step);
      return {canvas:c, h:1240 - Math.round((lines.length-1)*step)};
    });
  }

  function job(paint, plate){   // тело отдельного потока
    var paperP = {};
    function pic(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error(r.status+" "+u); return r.blob(); }).then(function(b){ return createImageBitmap(b); }); }
    self.onmessage = function(e){
      var o = e.data; if(o.paper && !paperP[o.paper]){ paperP[o.paper] = pic(o.paper); paperP[o.paper].catch(function(){ delete paperP[o.paper]; }); }
      Promise.all([pic(o.sheet), o.paper ? paperP[o.paper] : null]).then(function(r){ return (o.plate ? plate : paint)(o, r[0], r[1], o.sig, function(w, h){ return new OffscreenCanvas(w, h); }); }).then(function(c){ return o.only ? c.transferToImageBitmap() : c.convertToBlob({type:"image/png"}); })
        .then(function(b){ self.postMessage({id:o.id, blob:b}, o.only ? [b] : []); }, function(x){ self.postMessage({id:o.id, err:String(x && x.message || x)}); });
    };
  }
  var wk = null, wkBad = false, wait = {}, num = 0;
  function worker(){
    if(wk || wkBad) return wk; if(!window.OffscreenCanvas || !window.createImageBitmap || !window.Worker){ wkBad = true; return null; }
    try{ if(!new OffscreenCanvas(1, 1).getContext("2d")) throw 0; wk = new Worker(URL.createObjectURL(new Blob(["("+job+")("+paint+","+plate+")"], {type:"text/javascript"}))); }catch(e){ wkBad = true; wk = null; return null; }
    wk.onmessage = function(e){ var f = wait[e.data.id]; delete wait[e.data.id]; if(f) f(e.data); };
    wk.onerror = function(){ wkBad = true; wk = null; for(var i in wait){ wait[i]({err:"worker"}); delete wait[i]; } };
    return wk;
  }
  // через fetch и blob: листы лежат на другом адресе, нарисованные прямо с него закрыли бы холст для сохранения
  function pic(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error(r.status+" "+u); return r.blob(); }).then(function(b){ return new Promise(function(ok, no){ var i = new Image(), a = URL.createObjectURL(b); i.onload = function(){ URL.revokeObjectURL(a); ok(i); }; i.onerror = function(){ URL.revokeObjectURL(a); no(new Error("image")); }; i.src = a; }); }); }
  // p — что рисовать, sigP — подпись (холст): в отдельном потоке, а где его нет — здесь
  function run(p, sigP){
    function here(){ return Promise.all([pic(p.sheet), p.paper ? pic(p.paper) : null, sigP]).then(function(r){ var c = (p.plate ? plate : paint)(p, r[0], r[1], r[2], function(w, h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }); if(p.only) return c; return new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error("blob")); }, "image/png"); }); }); }
    if(!worker()) return here();
    return sigP.then(createImageBitmap).then(function(s){ return new Promise(function(ok, no){ p.id = ++num; p.sig = s; wait[p.id] = function(a){ a.blob ? ok(a.blob) : no(new Error(a.err)); }; var w = worker(); if(!w){ no(new Error("worker")); return; } w.postMessage(p, [s]); }); })
      .catch(function(e){ if(wkBad) return here(); throw e; });
  }
  // o: {sheet — адрес листа, cols, rows, k, light — тёмный знак на бумаге, иначе светлый на тёмном}
  function build(o){
    var p = {cols:o.cols, rows:o.rows, k:o.k, W:W, H:H, low:LOW, ink:o.light ? INK : LIGHT, bg:o.light ? "#dedbd1" : DARK, sheet:new URL(o.sheet, location.href).href, paper:o.light ? BASE+"img/paper_n.jpg" : ""};
    return run(p, sign(p.ink));
  }
  // o: {src — адрес гравюры, scan — она на бумаге скана, title, by}
  function buildPlate(o){
    return foot(o).then(function(f){ return run({plate:true, scan:!!o.scan, W:W, H:H, top:120, w:1300, h:f.h, bg:"#dedbd1", sheet:new URL(o.src, location.href).href, paper:BASE+"img/paper_n.jpg"}, Promise.resolve(f.canvas)); });
  }

  // гравюра со скана на прозрачном: тот же перевод, что на сохранённой картинке. Ответ — холст; последний помнится
  var clr = null;
  function clear(u){
    u = new URL(u, location.href).href; if(clr && clr.u === u) return clr.p;
    var none = document.createElement("canvas"); none.width = none.height = 1;
    var me = clr = {u:u, p:run({plate:true, scan:true, only:true, sheet:u, paper:""}, Promise.resolve(none)).then(function(b){
      if(b.getContext) return b; var c = document.createElement("canvas"); c.width = b.width; c.height = b.height; c.getContext("2d").drawImage(b, 0, 0); if(b.close) b.close(); return c; })};
    me.p.catch(function(){ if(clr === me) clr = null; }); return me.p;
  }

  // ---------- окно ----------
  var ARROW = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v12M7.5 11.2l4.5 4.5 4.5-4.5M4.5 20h15"/></svg>';
  var B = null, now = null;
  function el(s){ return B.querySelector(s); }
  function make(){
    B = document.createElement("div"); B.className = "ic-kp"; B.setAttribute("role", "dialog"); B.setAttribute("aria-modal", "true");
    B.innerHTML = '<div class="ic-kp-sh"></div><div class="ic-kp-pn"><button type="button" class="ic-kp-gr"><i></i></button><div class="ic-kp-im"></div><button type="button" class="ic-kp-go">'+ARROW+'<span aria-live="polite"></span></button></div><i class="ic-kp-bt"></i>';
    el(".ic-kp-sh").addEventListener("click", close); el(".ic-kp-gr").addEventListener("click", function(){ if(!moved) close(); }); el(".ic-kp-go").addEventListener("click", save);
    // потянуть вниз
    var g = null, moved = false, pn = el(".ic-kp-pn");
    pn.addEventListener("pointerdown", function(e){ moved = false; if(!now || e.button || e.target.closest(".ic-kp-go")) return; g = {y:e.clientY, d:0, t:e.timeStamp, py:e.clientY, v:0}; });
    window.addEventListener("pointermove", function(e){
      if(!g || !now) return; var d = e.clientY - g.y, dt = e.timeStamp - g.t; if(!g.on){ if(Math.abs(d) < 6) return; g.on = moved = true; g.y = e.clientY; d = 0; pn.style.transition = "none"; }
      if(dt > 0){ g.v = g.v*.5 + (e.clientY - g.py)/dt*.5; g.py = e.clientY; g.t = e.timeStamp; } g.d = d; pn.style.transform = "translateY("+(d > 0 ? d : d/6)+"px)";
    });
    function up(e){ if(!g) return; var q = g; g = null; if(!q.on) return; pn.style.transition = ""; void pn.offsetWidth; if(now && e.type === "pointerup" && (q.d > 90 || q.v > .5 && q.d > 20 && e.timeStamp - q.t < 80)) close(); else pn.style.transform = ""; }
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    // страница под окном не листается. Отменять можно только настоящий сдвиг: палец всегда чуть дрожит, а после отменённого touchmove iPhone не присылает click
    var sx = 0, sy = 0; B.addEventListener("touchstart", function(e){ sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
    B.addEventListener("touchmove", function(e){ var q = e.touches[0]; if(e.cancelable && (e.touches.length > 1 || Math.hypot(q.clientX-sx, q.clientY-sy) > 10)) e.preventDefault(); }, {passive:false}); B.addEventListener("wheel", function(e){ e.preventDefault(); }, {passive:false});
    window.addEventListener("keydown", function(e){
      if(!now) return; if(e.key === "Escape"){ e.preventDefault(); close(); }
      if(e.key === "Tab"){ e.preventDefault(); B.classList.add("ic-kp-kb"); (document.activeElement === el(".ic-kp-go") ? el(".ic-kp-gr") : el(".ic-kp-go")).focus(); }
      if(!/^(Enter| )$/.test(e.key)) e.stopImmediatePropagation();
    }, true);
  }
  function label(s, bad){ var b = el(".ic-kp-go"); b.querySelector("span").textContent = s; b.classList.toggle("ic-kp-bad", !!bad); }
  function start(n){
    n.file = null; n.p = n.o.build().then(function(b){
      n.file = new File([b], n.o.name, {type:"image/png"}); n.url = URL.createObjectURL(n.file); var im = new Image(); im.alt = n.o.alt || ""; im.draggable = false; im.src = n.url;
      function put(){ if(now !== n) return; var x = el(".ic-kp-im"); x.textContent = ""; x.appendChild(im); void im.offsetWidth; im.className = "ic-kp-ok"; } if(im.decode) im.decode().then(put, put); else im.onload = put;
      return n.file;
    });
    n.p.catch(function(){ n.p = null; if(now === n) label(n.o.words.err, true); });
  }
  // over — окно лежит поверх другого закреплённого вида: полоска у нижнего края, по ней Safari красит место за своей панелью
  // o: {build, name, alt, light, words:{big, sheet, close, err}, still, layer(закрыть) — запись истории сайта, closed()}
  function sheet(o){
    if(now) return; if(!B) make(); if(!B.isConnected) document.body.appendChild(B); var n = now = {o:o, was:document.activeElement};
    B.setAttribute("aria-label", o.words.sheet); el(".ic-kp-gr").setAttribute("aria-label", o.words.close); label(o.words.big);
    var x = el(".ic-kp-im"), pn = el(".ic-kp-pn"); x.textContent = ""; x.classList.toggle("ic-kp-lt", !!o.light); B.classList.toggle("ic-kp-st", !!o.still); B.classList.toggle("ic-kp-over", !!o.over); pn.style.transform = pn.style.transition = "";
    n.shut = o.layer ? o.layer(hide) : hide; start(n);
    void B.offsetWidth; B.classList.add("ic-kp-on"); el(".ic-kp-go").focus({preventScroll:true}); eat();
  }
  function close(){ if(now) now.shut(); }
  function hide(){
    var n = now; if(!n) return; now = null; B.classList.remove("ic-kp-on"); el(".ic-kp-pn").style.transform = "";
    if(document.activeElement && B.contains(document.activeElement)) document.activeElement.blur(); if(n.was && n.was !== document.body && n.was.isConnected) n.was.focus({preventScroll:true});
    setTimeout(function(){ if(n.url) URL.revokeObjectURL(n.url); if(!now){ el(".ic-kp-im").textContent = ""; B.remove(); } }, 1000); if(n.o.closed) n.o.closed();
  }
  // окно открыло удержание: палец ещё на экране, его движение страницу под окном не листает
  function eat(){ function no(e){ e.stopPropagation(); if(e.cancelable) e.preventDefault(); } function off(){ ["touchend","touchcancel","touchstart"].forEach(function(k){ window.removeEventListener(k, off, true); }); window.removeEventListener("touchmove", no, true); }
    window.addEventListener("touchmove", no, {capture:true, passive:false}); ["touchend","touchcancel","touchstart"].forEach(function(k){ window.addEventListener(k, off, true); }); }
  // телефон и планшет: системное окно, в нём «Сохранить изображение»; компьютер — обычное скачивание
  function give(f){
    if(window.matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.share && navigator.canShare({files:[f]})) return navigator.share({files:[f]}).catch(function(e){ if(e && (e.name === "AbortError" || e.name === "InvalidStateError")) return; throw e; });   // человек передумал — не ошибка
    var a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000); return Promise.resolve();
  }
  function save(){
    var n = now; if(!n) return; label(n.o.words.big); function bad(){ if(now === n) label(n.o.words.err, true); }
    if(n.file){ give(n.file).catch(bad); return; }   // готовый файл отдаётся прямо в нажатии: позже iPhone окно не откроет
    if(!n.p) start(n); n.p.then(function(f){ if(now === n) return give(f); }).catch(bad);
  }
  window.Kartinka = {sign:sign, build:build, plate:buildPlate, sheet:sheet, clear:clear, arrow:ARROW, warm:function(){ worker(); mark().catch(function(){}); font().catch(function(){}); }};
})();
