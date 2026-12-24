/* Автотест «Иконологии» 1603 (ripa1603), Playwright WebKit, 390×844 и 1180×820.
 * Сайт — локально, с данными из ~/Projects/ripa-1603 (ветка stage2-texts):
 *   python3 tools/serve_local.py --port 8976 --ripa1603 ~/Projects/ripa-1603 &
 *   cd tools/playwright-check && BASE=http://localhost:8976/index.html node check_ripa1603.js
 * Проверяет: строку «в работе» на главной, обложку, «О книге» (черновик), список (664, буквы), сетку (152 гравюры),
 * карточки (с гравюрой и без), «Оригинал» (скан и итальянский текст), поиск, «°» с пояснением, ссылки «Смотри …»,
 * RU/EN/FR (EN/FR — итальянский оригинал с пояснением), адреса, Пред./След. Код выхода: 0 — всё прошло.
 */
const { webkit } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8976/index.html';
const ORIGIN = BASE.replace(/\/[^/]*$/, '/');
// адрес данных книги: локальная копия serve_local.py (по умолчанию) или живой сайт — DATA=https://nfhours.github.io/ripa-1603/
const DATA = process.env.DATA || ORIGIN + '_ripa1603/';
const reEsc = x => x.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const W = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !c ? ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); };

(async () => {
  const br = await webkit.launch();
  const data = await (await fetch(DATA + 'entries.json')).json().catch(() => null);
  ok('book data served at ' + DATA, !!data && data.items.length === 664);
  const items = data ? data.items : [], byId = {}; items.forEach(i => { byId[i.id] = i; });
  const nImg = items.reduce((n, i) => n + (i.img ? i.img.length : 0), 0);
  ok('data: 152 engravings in entries', nImg === 152, nImg);

  for (const vp of [{ n: '390', v: { width: 390, height: 844 }, m: true }, { n: '1180', v: { width: 1180, height: 820 }, m: false }]) {
    console.log('--- ' + vp.n);
    const ctx = await br.newContext({ viewport: vp.v, isMobile: vp.m, hasTouch: vp.m });
    const p = await ctx.newPage(), errs = [], urls = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/access control|Load failed|cancelled/i.test(m.text())) errs.push(m.text()); });
    p.on('request', r => urls.push(r.url()));
    const open = async (hash, lang) => {
      await p.goto(BASE + '#/', { waitUntil: 'load' });
      await p.evaluate(l => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('ic-lang', l); }, lang || 'ru');
      await p.goto('about:blank');
      await p.goto(BASE + hash, { waitUntil: 'load' });
      await p.waitForLoadState('networkidle').catch(() => {}); await W(900);
    };
    const T = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; }, sel);

    // главная библиотеки: строка среди готовых, открывается
    await open('#/');
    await p.waitForFunction(() => document.querySelector('.ic-lib-row[data-slug="ripa1603"]'), null, { timeout: 20000 }).catch(() => {});
    const row = await p.evaluate(() => { const r = document.querySelector('.ic-lib-row[data-slug="ripa1603"]'); return r && { wip: r.classList.contains('ic-lib-wip'), tag: !!r.querySelector('.ic-lib-tag'), dis: r.getAttribute('aria-disabled') }; });
    ok('library: ripa1603 row is ready', row && !row.wip && !row.tag && row.dis !== 'true' && !!(await T('.ic-lib-row[data-slug="ripa1603"] .ic-lib-desc')), row);
    const place = await p.evaluate(() => (document.querySelector('.ic-lib-row[data-slug="ripa1603"]') || {}).textContent || '');
    ok('library: ripa1603 place «Рим, 1603»', /Рим, 1603/.test(place) && !/Roma/.test(place), place);

    // обложка
    await open('#/ripa1603');
    const cov = await p.evaluate(() => ({ h1: (document.querySelector('.ic-home-hero .ic-title') || {}).textContent, kick: (document.querySelector('.ic-home-hero .ic-kicker') || {}).textContent, kl: (document.querySelector('.ic-home-hero .ic-kicker') || {}).lang,
      tiles: [...document.querySelectorAll('.ic-home-tiles a')].map(a => a.getAttribute('href') + ' ' + a.textContent.replace(/\s+/g, ' ').trim()),
      hero: (document.querySelector('.ic-home-fig img') || {}).naturalWidth || 0, heroSrc: (document.querySelector('.ic-home-fig img') || {}).src || '',
      draft: (document.querySelector('.ic-home-about .ic-home-draft') || {}).textContent, about: [...document.querySelectorAll('.ic-home-about p')].map(x => x.textContent) }));
    ok('cover: title, kicker (it)', cov.h1 === 'Иконология' && cov.kick === 'Iconologia' && cov.kl === 'it', cov);
    ok('cover: tiles Статьи 664 · Гравюры 152 · Мотивы', cov.tiles.length === 3 && /^#\/motifs\/ripa1603 Мотивы/.test(cov.tiles[2]) && /list .*664/.test(cov.tiles[0]) && /plates .*152/.test(cov.tiles[1]), cov.tiles);
    ok('cover: title page image from local data', cov.hero > 0 && new RegExp('^' + reEsc(DATA) + 'cover\\.webp$').test(cov.heroSrc), cov.heroSrc);
    ok('cover: «О книге» — 3 paragraphs, no draft mark', !cov.draft && cov.about.length === 3 && /^Чезаре Рипа, «Иконология», Рим, 1603, у Лепидо Фачи\. /.test(cov.about[0]) && /^Сканы: .*Heidelberg|^Сканы: экземпляр Библиотеки Гейдельбергского/.test(cov.about[1]) && /Internet Archive\.$/.test(cov.about[1]) && cov.about[2] === 'Итальянский текст расшифрован по сканам. Переводы на русский, английский и французский сделаны с итальянского и сверены с ним.', cov.about);

    // список
    await open('#/ripa1603/list');
    const li = await p.evaluate(() => ({ rows: document.querySelectorAll('.ic-row-item').length, secs: [...document.querySelectorAll('.ic-rp-sec .ic-gcap')].map(x => x.textContent), first: (document.querySelector('.ic-row-item') || {}).textContent, it: (document.querySelector('.ic-row-item .ic-rp-fr') || {}).lang }));
    ok('list: 664 rows', li.rows === 664, li.rows);
    ok('list: 20 letter groups A…Z in order', li.secs.length === 20 && li.secs[0] === 'A' && li.secs[li.secs.length - 1] === 'Z' && li.secs.join('') === [...li.secs].sort().join(''), li.secs.join(''));
    ok('list: first row Изобилие + Abondanza (it), page 1', /Изобилие/.test(li.first) && /Abondanza/.test(li.first) && li.it === 'it', li);
    await p.evaluate(() => { const i = document.querySelector('.ic-rbar-findin'); i.value = 'Eternità'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await W(400);
    const f1 = await p.evaluate(() => [...document.querySelectorAll('.ic-row-item')].map(r => r.dataset.id));
    ok('list find: «Eternità» → r184 first', f1[0] === 'r184', f1.slice(0, 5));
    await p.evaluate(() => { const i = document.querySelector('.ic-rbar-findin'); i.value = 'Вечность'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await W(400);
    ok('list find: «Вечность» → r184', (await p.evaluate(() => [...document.querySelectorAll('.ic-row-item')].map(r => r.dataset.id))).includes('r184'));
    await p.evaluate(() => { const i = document.querySelector('.ic-rbar-findin'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); }); await W(300);
    await p.evaluate(() => document.querySelector('.ic-row-item[data-id="r184"]').click()); await W(1200);
    ok('list → card r184 (#/ripa1603/r184)', (await p.evaluate(() => location.hash)) === '#/ripa1603/r184');
    await p.evaluate(() => document.querySelector('.ic-bt-back').click()); await W(1200);
    ok('card corner «back» → list', (await p.evaluate(() => location.hash)) === '#/ripa1603/list');

    // сетка гравюр
    await open('#/ripa1603/plates');
    const gal = await p.evaluate(() => ({ n: document.querySelectorAll('.ic-gal-item').length, ids: [...document.querySelectorAll('.ic-gal-item')].map(a => a.dataset.id) }));
    ok('plates: 152 engravings', gal.n === 152, gal.n);
    ok('plates: r89, r410, r646 have two engravings each', ['r89', 'r410', 'r646'].every(id => gal.ids.filter(x => x === id).length === 2));
    await p.evaluate(() => { const im = document.querySelector('.ic-gal-item img'); im.scrollIntoView(); }); await W(800);
    ok('plates: first thumbnail loads', (await p.evaluate(() => document.querySelector('.ic-gal-item img').naturalWidth)) > 0);
    // тон библиотеки: миниатюры из обработанных файлов (прозрачная бумага)
    const th = await p.evaluate(() => { const im = document.querySelector('.ic-gal-item[data-id="r184"] img'); im.scrollIntoView(); return new Promise(r => { const g = new Image(); g.crossOrigin = 'anonymous'; g.onerror = () => r({ src: im.src, clear: -1 }); g.onload = () => { const c = document.createElement('canvas'); c.width = g.width; c.height = g.height; const x = c.getContext('2d');
      try { x.drawImage(g, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 20) n++; r({ src: im.src, clear: n / (d.length / 4) }); } catch (e) { r({ src: im.src, err: e.message }); } }; g.src = im.src; }); });
    ok('plates: r184 thumbnail is the processed file (transparent paper)', new RegExp('thumb/' + byId.r184.img[0].replace(/\.webp$/, '') + '_t\\.webp$').test(th.src) && th.clear > 0.3, th);
    await p.evaluate(() => document.querySelector('.ic-gal-item[data-id="r184"]').click()); await W(1200);
    ok('plates → card r184', (await p.evaluate(() => location.hash)) === '#/ripa1603/r184');

    // карточка с гравюрой
    await open('#/ripa1603/r184');
    const c = await p.evaluate(() => ({ h1: (document.querySelector('.ic-head .ic-h-fr') || {}).textContent, ru: (document.querySelector('.ic-head .ic-h-ru') || {}).textContent,
      img: (document.querySelector('.ic-figs img') || {}).naturalWidth || 0, sec: (document.querySelector('.ic-sec:has(.ic-text) h3') || {}).textContent,   // раздел перевода (перед ним может стоять «Что изображено»)
      what: [...document.querySelectorAll('.ic-sec:not(:has(.ic-text)) .ic-attrs > li > b')].map(x => x.textContent),
      first: (document.querySelector('.ic-sec .ic-text > *') || {}).tagName, subs: [...document.querySelectorAll('.ic-sec .ic-text h3.ic-subhead')].map(x => x.textContent),
      lit: /\[\?/.test((document.querySelector('.ic-sec .ic-text') || {}).textContent || ''), pg: (document.querySelector('.ic-rbar-pos-pg') || {}).textContent }));
    ok('card r184: Eternità / Вечность, p. 138', c.h1 === 'Eternità' && c.ru === 'Вечность' && /138/.test(c.pg), c);
    ok('card r184: engraving loads', c.img > 0);
    // тон библиотеки: карточка и полный экран берут <имя>_display.webp
    const disp = DATA + 'img/' + byId.r184.img[0].replace(/\.webp$/, '_display.webp');
    const fig = await p.evaluate(() => { const f = document.querySelector('.ic-figs .ic-fig'), i = f.querySelector('img'), s = getComputedStyle(f); return { cls: f.className, src: i.src, data: f.getAttribute('data-src'), bg: s.backgroundColor, bw: s.borderTopWidth, pad: s.paddingTop }; });
    ok('card r184: shows the _display file, no frame or backing (ic-fig-eng)', /ic-fig-eng/.test(fig.cls) && fig.src === disp && fig.bg === 'rgba(0, 0, 0, 0)' && fig.bw === '0px' && fig.pad === '0px', fig);
    await p.evaluate(() => document.querySelector('.ic-figs .ic-fig').click());
    await p.waitForFunction(() => { const i = document.querySelector('.ic-lb-zoom img'); return i && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    const fs = await p.evaluate(() => { const d = document.querySelector('.ic-lb-zoom'), i = d && d.querySelector('img'); return d && { src: i.src, w: i.naturalWidth, bg: getComputedStyle(d).backgroundColor, dark: !!document.querySelector('.ic-svx-one') }; });
    ok('card r184: full screen opens the _display file on the light background', fs && fs.src === disp && fs.w > 0 && /^rgba?\(236, 229, 212/.test(fs.bg) && !fs.dark, fs);
    await p.evaluate(() => { const b = document.querySelector('.ic-lb-zoom button'); if (b) b.click(); }); await W(300);
    ok('card r184: full screen closes', await p.evaluate(() => !document.querySelector('.ic-lb')));
    ok('card r184: «Перевод», no duplicate title subhead, § subheads as h3', c.sec === 'Перевод' && c.first === 'P' && c.subs.length >= 1 && c.subs.every(s => s === 'Вечность' || s.length > 0), c);
    ok('card r184: «Что изображено» = attrs (этап 4а)', c.what.length === (byId.r184.attrs || []).length && c.what.every((w, k) => w === byId.r184.attrs[k].what), c.what.length);
    ok('card r184: [?N] rendered as °', !c.lit && (await p.evaluate(() => document.querySelectorAll('.ic-sec .ic-text .ic-qm').length)) === (byId.r184.text_ru.join(' ').match(/\[\?\d+\]/g) || []).length);
    // «Оригинал»: скан и текст
    await p.evaluate(() => document.querySelector('[data-rb="scan"]').click()); await W(1500);
    const o = await p.evaluate(() => ({ open: document.querySelector('.ic-original').open, scan: (document.querySelector('.ic-scan-frame img') || {}).src || '', nav: (document.querySelector('.ic-scan-nav span') || {}).textContent }));
    await p.waitForFunction(() => { const i = document.querySelector('.ic-scan-frame img'); return i && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    ok('«Скан» opens Original with the page scan from local scans/', o.open && new RegExp('^' + reEsc(DATA) + 'scans/0159\\.webp$').test(o.scan) && /4/.test(o.nav || ''), o);
    ok('scan image loads', (await p.evaluate(() => (document.querySelector('.ic-scan-frame img') || {}).naturalWidth || 0)) > 0);
    await p.evaluate(() => document.querySelector('.ic-scan-next').click()); await W(500);
    ok('scan: next page 0160', /0160\.webp$/.test(await p.evaluate(() => document.querySelector('.ic-scan-frame img').src)));
    await p.evaluate(() => document.querySelector('.ic-ov-b[data-view="text"]').click()); await W(500);
    const ot = await p.evaluate(() => { const x = document.querySelector('.ic-orig-view .ic-text'); return x && { lang: x.lang, t: x.textContent.slice(0, 200), qm: x.querySelectorAll('.ic-qm').length }; });
    ok('Original text = Italian (text_it, lang=it)', ot && ot.lang === 'it' && /ETERNIT/.test(ot.t) && /DONNA con tre teste/.test(ot.t), ot);
    // Пред./След.
    await p.evaluate(() => document.querySelector('.ic-rbar-nv[data-nav="next"]').click()); await W(1200);
    ok('Next → r185', (await p.evaluate(() => location.hash)) === '#/ripa1603/r185');
    await p.evaluate(() => document.querySelector('.ic-rbar-nv[data-nav="prev"]').click()); await W(1200);
    ok('Prev → r184', (await p.evaluate(() => location.hash)) === '#/ripa1603/r184');
    await p.evaluate(() => document.querySelector('.ic-rp-nb-prev').click()); await W(1200);
    ok('pager «Предыдущая» → r183', (await p.evaluate(() => location.hash)) === '#/ripa1603/r183');

    // карточка без гравюры
    await open('#/ripa1603/r3');
    ok('card without engraving (r3): no figure, text present', await p.evaluate(() => !document.querySelector('.ic-figs') && document.querySelectorAll('.ic-sec .ic-text p').length > 2));

    // ° с пояснением и ссылка «Смотри …» (r406)
    await open('#/ripa1603/r406');
    const q = await p.evaluate(() => [...document.querySelectorAll('.ic-sec .ic-text .ic-qm')].map(b => b.dataset.qm));
    ok('r406: ° count = [?N] in text_ru, each with a note from «Сомнительные места»', q.length === Object.keys(byId.r406.qm_ru || {}).length && q.length > 0 && q.every(x => x.length > 10), q);
    await p.evaluate(() => document.querySelector('.ic-sec .ic-text .ic-qm').click()); await W(400);
    const pop = await T('.ic-qm-pop');
    ok('tap ° → note popup', pop && pop === q[0].replace(/\*/g, ''), pop);
    const see = await p.evaluate(() => [...document.querySelectorAll('.ic-sec .ic-text a.ic-see')].map(a => [a.textContent, a.getAttribute('href')]));
    ok('r406: «Смотри «Блаженства, преподанные нам Христом»» is a link', see.length === 1 && see[0][0] === 'Блаженства, преподанные нам Христом' && see[0][1] === '#/ripa1603/' + byId.r406.links_ru[0][2], see);
    await p.evaluate(() => document.querySelector('a.ic-see').click()); await W(1200);
    ok('click the link → that article', (await p.evaluate(() => location.hash)) === '#/ripa1603/' + byId.r406.links_ru[0][2]);

    // все отсылки: ссылка на месте и ведёт на статью с этим названием
    if (vp.n === '390') {
      let bads = [];
      for (const it of items.filter(i => i.links_ru)) {
        await open('#/ripa1603/' + it.id);
        const a = await p.evaluate(() => [...document.querySelectorAll('.ic-sec .ic-text a.ic-see')].map(a => [a.textContent, a.getAttribute('href')]));
        const want = it.links_ru.map(l => [l[1], '#/ripa1603/' + l[2]]);
        if (JSON.stringify(a) !== JSON.stringify(want) || it.links_ru.some(l => byId[l[2]].ru !== l[1] && l[1] !== 'Твёрдость и степенность речи')) bads.push(it.id);
      }
      ok('all ' + items.filter(i => i.links_ru).length + ' «Смотри …» references are links to the article of that title', bads.length === 0, bads);
      await open('#/ripa1603/r578');
      ok('r578 «Смотри «Власть»» (no such article) stays text', await p.evaluate(() => !document.querySelector('a.ic-see') && /Власть/.test(document.querySelector('.ic-sec .ic-text').textContent)));
    }

    // поиск (лупа): итальянское слово, фрагмент
    await open('#/ripa1603/list');
    await p.evaluate(() => document.querySelector('.ic-bt-search').click()); await W(600);
    await p.evaluate(() => { const i = document.querySelector('#ic-rb-sheet input.ic-search'); i.value = 'cornucopia'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await W(900);
    const sr = await p.evaluate(() => ({ n: document.querySelectorAll('#ic-rb-sheet .ic-sr-a').length, snip: !!document.querySelector('#ic-rb-sheet .ic-sr-snip mark'), pg: [...document.querySelectorAll('#ic-rb-sheet .ic-rp-srp')].every(x => /\d/.test(x.textContent)) }));
    ok('loupe: Italian word found, with snippet, every hit has a page', sr.n > 5 && sr.snip && sr.pg, sr);
    await p.evaluate(() => { const i = document.querySelector('#ic-rb-sheet input.ic-search'); i.value = 'рог изобилия'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await W(900);
    const ids = await p.evaluate(() => [...document.querySelectorAll('#ic-rb-sheet .ic-sr-a')].map(a => a.dataset.id));
    ok('loupe: Russian phrase finds r1', ids.includes('r1'), ids.slice(0, 5));
    await p.evaluate(() => document.querySelector('#ic-rb-sheet .ic-sr-a[data-id="r1"]').click()); await W(1500);
    ok('loupe hit → article with highlighted word', (await p.evaluate(() => location.hash)) === '#/ripa1603/r1' && await p.evaluate(() => !!document.querySelector('mark.ic-ch-mark')));

    // EN / FR: итальянский оригинал с пояснением
    for (const [lang, head, title, start] of [['en', 'Translation', 'Eternity', /^A woman with three heads/], ['fr', 'Traduction', 'Éternité', /^Une femme à trois têtes/]]) {
      await open('#/ripa1603/r184', lang);
      const e = await p.evaluate(() => ({ ru: (document.querySelector('.ic-head .ic-h-ru') || {}).textContent, h3: (document.querySelector('.ic-sec:has(.ic-text) h3') || {}).textContent,
        what: (document.querySelector('.ic-attrs > li > b') || {}).textContent,
        note: (document.querySelector('.ic-tr-pending') || {}).textContent, lang: (document.querySelector('.ic-sec .ic-text') || {}).lang,
        t: ((document.querySelector('.ic-sec .ic-text') || {}).textContent || '').slice(0, 60), toggle: !!document.querySelector('.ic-orig-toggle'), cyr: /[а-яё]/i.test((document.querySelector('.ic-sec .ic-text') || {}).textContent || '') }));
      ok(lang + ': title ' + title + ', section «' + head + '», translated text, no pending note, no Cyrillic', e.ru === title && e.h3 === head && !e.note && e.lang !== 'it' && start.test(e.t) && !e.cyr, e);
      ok(lang + ': Original panel has the Italian text toggle', e.toggle);
      ok(lang + ': «What is depicted» from attrs in ' + lang, e.what === (byId.r184.attrs || [{}])[0][lang === 'en' ? 'what_en' : 'what_frtrans'], e.what);
      // r406 на языке интерфейса: ° с пояснением из qm_<lang> и ссылка «See / Voir …» из links_<lang>
      await open('#/ripa1603/r406', lang);
      const qmL = byId.r406['qm_' + lang] || {}, lkL = (byId.r406['links_' + lang] || [])[0] || [];
      const qq = await p.evaluate(() => [...document.querySelectorAll('.ic-sec .ic-text .ic-qm')].map(b => b.dataset.qm));
      ok(lang + ': r406 ° count = [?N] in text_' + lang + ', notes from qm_' + lang + ', no Cyrillic', qq.length === Object.keys(qmL).length && qq.length > 0 && qq.every((x, k) => x === qmL[String(k + 1)] && !/[а-яё]/i.test(x)), qq);
      await p.evaluate(() => document.querySelector('.ic-sec .ic-text .ic-qm').click()); await W(400);
      const pop2 = await T('.ic-qm-pop');
      ok(lang + ': r406 tap ° → note popup in ' + lang, pop2 && pop2 === qq[0].replace(/\*/g, ''), pop2);
      const see2 = await p.evaluate(() => [...document.querySelectorAll('.ic-sec .ic-text a.ic-see')].map(a => [a.textContent, a.getAttribute('href')]));
      ok(lang + ': r406 «' + (lkL[0] || '').trim() + lkL[1] + '» is a link to ' + lkL[2], see2.length === 1 && see2[0][0] === lkL[1] && see2[0][1] === '#/ripa1603/' + lkL[2], see2);
      await open('#/ripa1603/r406', lang);
      await p.evaluate(() => document.querySelector('[data-rb="scan"]').click()); await W(1200);
      await p.evaluate(() => (document.querySelector('.ic-ov-b[data-view="text"]') || { click() {} }).click()); await W(500);
      ok(lang + ': «Vedi …» link in the Italian original (translated article r406)', (await p.evaluate(() => (document.querySelector('.ic-orig-view a.ic-see') || {}).textContent)) === byId.r406.links_it[0][1]);
      await open('#/ripa1603/list', lang);
      ok(lang + ': list titles in ' + lang, (await p.evaluate(() => document.querySelector('.ic-row-item[data-id="r184"] .ic-tv-ru').textContent)) === title);
    }

    // адреса
    await open('#/ripa1603/r624a');
    ok('direct address #/ripa1603/r624a', (await p.evaluate(() => (document.querySelector('.ic-head .ic-h-ru') || {}).textContent)) === byId.r624a.ru);
    await open('#/ripa1603/nonexistent');
    ok('unknown id → cover', await p.evaluate(() => !!document.querySelector('.ic-home-hero')));
    await open('#/ripa1603/about');
    ok('#/ripa1603/about → cover', (await p.evaluate(() => location.hash)) === '#/ripa1603');
    await open('#/ripa1603/r168');
    ok('r168 (указатель «eodem»): page from scan', /с\. 121/.test(await T('.ic-rbar-pos-pg')));

    ok(vp.n + ': book data requested from the local copy only', urls.some(u => u.indexOf(DATA + 'entries.json') === 0) && (process.env.DATA || !urls.some(u => /nfhours\.github\.io\/ripa-1603\/(entries|book)\.json/.test(u))));
    ok(vp.n + ': console clean', errs.length === 0, errs.slice(0, 3));
    await ctx.close();
  }
  await br.close();
  console.log(bad ? 'FAILS ' + bad : 'ALL OK');
  process.exit(bad ? 1 : 0);
})();
