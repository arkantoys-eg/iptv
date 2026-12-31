/* شاشتي — views: home, live, movies, series, detail, settings, setup */
'use strict';

/* ---------- art helpers ---------- */
const PAL = [
  ['#2b1a4d', '#7b3ff2', '#f6bd4b'],
  ['#0f2b3d', '#1e7fa8', '#7fe3ec'],
  ['#3a1220', '#a8203f', '#ffb08a'],
  ['#1d2b16', '#4f7a2a', '#d8e86a'],
  ['#2a1a10', '#a35a1e', '#ffd08a'],
  ['#161a2e', '#3b4b8f', '#a8b6ff'],
  ['#2c1030', '#8b1f7a', '#ffa8e8'],
  ['#101f1c', '#1f6b5c', '#8ef0c8'],
];
function seedOf(s) { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; }

function svgArt(title, sub, seed, w = 400, h = 600) {
  const p = PAL[seed % PAL.length];
  const variant = seed % 3;
  const t = esc(String(title || '').slice(0, 26));
  const s = esc(String(sub || '').slice(0, 20));
  let art = '';
  if (variant === 0) {
    art = `<circle cx="${w * 0.5}" cy="${h * 0.34}" r="${w * 0.42}" fill="none" stroke="${p[2]}" stroke-opacity=".45" stroke-width="1.6"/>
      <circle cx="${w * 0.5}" cy="${h * 0.34}" r="${w * 0.26}" fill="${p[2]}" fill-opacity=".10"/>
      <path d="M0 ${h * 0.5} L${w} ${h * 0.34}" stroke="${p[2]}" stroke-opacity=".35" stroke-width="1.4"/>`;
  } else if (variant === 1) {
    art = `<rect x="${w * 0.12}" y="${h * 0.1}" width="${w * 0.76}" height="${h * 0.42}" fill="none" stroke="${p[2]}" stroke-opacity=".4" stroke-width="1.6"/>
      <rect x="${w * 0.22}" y="${h * 0.18}" width="${w * 0.56}" height="${h * 0.26}" fill="${p[2]}" fill-opacity=".08"/>
      <path d="M${w * 0.5} ${h * 0.52} L${w * 0.5} ${h * 0.72}" stroke="${p[2]}" stroke-opacity=".35" stroke-width="1.4"/>`;
  } else {
    art = `<path d="M0 ${h * 0.46} Q${w * 0.5} ${h * 0.16} ${w} ${h * 0.46}" fill="none" stroke="${p[2]}" stroke-opacity=".4" stroke-width="1.6"/>
      <path d="M0 ${h * 0.52} Q${w * 0.5} ${h * 0.24} ${w} ${h * 0.52}" fill="none" stroke="${p[2]}" stroke-opacity=".2" stroke-width="1.4"/>
      <circle cx="${w * 0.5}" cy="${h * 0.36}" r="${w * 0.16}" fill="${p[2]}" fill-opacity=".12"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="#05060a"/></linearGradient>
    <radialGradient id="r" cx="70%" cy="12%" r="80%"><stop offset="0" stop-color="${p[1]}" stop-opacity=".9"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#r)"/>
  ${art}
  <rect x="0" y="${h * 0.74}" width="${w}" height="2" fill="${p[2]}" opacity=".5"/>
  <text x="${w - 28}" y="${h - 96}" text-anchor="end" font-family="Cairo,Tahoma,sans-serif" font-size="${w * 0.086}" font-weight="900" fill="#fff" direction="rtl">${t}</text>
  <text x="${w - 28}" y="${h - 58}" text-anchor="end" font-family="Cairo,Tahoma,sans-serif" font-size="${w * 0.05}" font-weight="700" fill="${p[2]}" direction="rtl">${s}</text>
</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function posterFor(item) {
  if (item.poster) return item.poster;
  return svgArt(item.name, [item.year, item.genre].filter(Boolean).join(' • '), seedOf(item.id + item.name));
}
function logoFor(ch) {
  if (ch.logo) return `<img src="${esc(ch.logo)}" alt="" loading="lazy">`;
  const p = ch.c1 && ch.c2 ? [ch.c1, ch.c2, ch.c3 || '#ffffff'] : PAL[seedOf(ch.id + ch.name) % PAL.length];
  const code = ch.code || String(ch.name).trim().slice(0, 6);
  const size = String(code).length > 3 ? 15 : 19;
  return `<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(145deg,${p[2]},${p[1]} 55%,${p[0]})">
    <span style="font-weight:900;font-size:${size}px;letter-spacing:.5px;color:#0b0d13;text-shadow:0 1px 0 rgba(255,255,255,.28)">${esc(code)}</span></div>`;
}

/* ---------- small pieces ---------- */
function chip(label, on, attr) {
  return `<button class="chip${on ? ' on' : ''}" ${attr}>${esc(label)}</button>`;
}
function emptyBox(text, sub) {
  return `<div class="empty">${ICON.grid}<b>${esc(text)}</b><p>${esc(sub || '')}</p></div>`;
}
function genresOf(kind) {
  const m = new Map();
  (S.cat[kind] || []).forEach((x) => m.set(x.genre || 'عام', (m.get(x.genre || 'عام') || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]).slice(0, 14);
}
function sortItems(arr, sort) {
  const a = arr.slice();
  if (sort === 'new') a.sort((x, y) => (parseInt(y.year) || 0) - (parseInt(x.year) || 0));
  else if (sort === 'old') a.sort((x, y) => (parseInt(x.year) || 9999) - (parseInt(y.year) || 9999));
  else a.sort((x, y) => String(x.name).localeCompare(String(y.name), 'ar'));
  return a;
}

/* ================= SETUP ================= */
let setupTab = 'demo';
VIEWS.setup = function (el) {
  el.innerHTML = `
  <div class="setup">
    <div class="setup-logo">${ICON.play}</div>
    <h1>شاشتي</h1>
    <p class="sub">مشغّل IPTV بتاعك: قنوات مباشرة، أفلام، ومسلسلات — من مصدرك إنت.</p>

    <div class="seg" id="seg">
      <button data-t="demo" class="${setupTab === 'demo' ? 'on' : ''}">تجريبي</button>
      <button data-t="m3u" class="${setupTab === 'm3u' ? 'on' : ''}">ملف M3U</button>
      <button data-t="xt" class="${setupTab === 'xt' ? 'on' : ''}">Xtream</button>
    </div>

    <div id="tab-demo" class="tabpane" ${setupTab === 'demo' ? '' : 'hidden'}>
      <div class="demo-card">
        <b>ابدأ بالعرض التجريبي</b>
        <p>مكتبة أفلام كلاسيكية في الملك العام + بثوث رسمية مفتوحة (الجزيرة، DW، فرانس 24، Red Bull TV). تشوف الشكل وتجرب كل حاجة قبل ما تحط اشتراكك.</p>
      </div>
      <button class="btn btn-primary" id="btn-demo" style="width:100%">${ICON.play}<span>افتح العرض التجريبي</span></button>
      <p class="hint">المحتوى الحقيقي (قنواتك وأفلامك) بيتحمّل من ملف M3U أو من بيانات Xtream Codes بتاعتك.</p>
    </div>

    <div id="tab-m3u" class="tabpane" ${setupTab === 'm3u' ? '' : 'hidden'}>
      <div class="field"><label>لينك ملف M3U / M3U8</label>
        <input id="m3u-url" placeholder="https://example.com/playlist.m3u" dir="ltr" inputmode="url" autocomplete="off"></div>
      <button class="btn btn-primary" id="btn-m3u" style="width:100%">${ICON.link}<span>اتصال وقراءة الملف</span></button>
      <p class="hint">لو السيرفر مش سامح للمتصفح يقرأ الملف (CORS)، اضغط هنا وهتلاقي خانة «لصق محتوى الملف».</p>
      <button class="link" id="btn-paste" style="margin-top:6px;background:none;padding:0">لصق محتوى الملف بدل اللينك ←</button>
      <div id="paste-wrap" class="field" hidden style="margin-top:12px">
        <label>الصق محتوى ملف M3U هنا</label>
        <textarea id="m3u-text" placeholder="#EXTM3U&#10;#EXTINF:-1 tvg-logo=&quot;...&quot; group-title=&quot;رياضة&quot;,قناة"></textarea>
        <button class="btn btn-primary" id="btn-m3u-text" style="width:100%;margin-top:10px">${ICON.link}<span>قراءة المحتوى</span></button>
      </div>
    </div>

    <div id="tab-xt" class="tabpane" ${setupTab === 'xt' ? '' : 'hidden'}>
      <div class="field"><label>عنوان السيرفر</label>
        <input id="xt-host" placeholder="http://server.com:8080" dir="ltr" inputmode="url" autocomplete="off"></div>
      <div class="field"><label>اسم المستخدم</label>
        <input id="xt-user" placeholder="username" dir="ltr" autocomplete="off"></div>
      <div class="field"><label>كلمة المرور</label>
        <input id="xt-pass" placeholder="password" type="password" dir="ltr" autocomplete="off"></div>
      <button class="btn btn-primary" id="btn-xt" style="width:100%">${ICON.server}<span>اتصال بالسيرفر</span></button>
      <p class="hint">بيانات Xtream بتيجي من مزوّد الاشتراك بتاعك. التطبيق بيحفظها على جهازك بس.</p>
    </div>

    <div id="setup-status" class="status" hidden></div>
  </div>`;

  const setStatus = (msg, cls) => {
    const s = $('#setup-status');
    s.hidden = !msg;
    s.className = 'status ' + (cls || '');
    s.innerHTML = msg ? (cls === 'err' ? '' : '<span class="spinner" style="width:16px;height:16px;border-width:2px"></span>') + esc(msg) : '';
  };

  $$('#seg button').forEach((b) => b.addEventListener('click', () => {
    setupTab = b.dataset.t;
    $$('#seg button').forEach((x) => x.classList.toggle('on', x === b));
    ['demo', 'm3u', 'xt'].forEach((t) => ($('#tab-' + t).hidden = t !== setupTab));
  }));

  const done = () => { setStatus(''); go('home'); toast('المكتبة جاهزة'); };

  $('#btn-demo').addEventListener('click', async () => {
    setStatus('بنجهّز العرض التجريبي…');
    await useDemo();
    done();
  });

  const runM3U = async (payload) => {
    setStatus('بنقرأ الملف ونرتّب القنوات…');
    try {
      await connectM3U(payload);
      setStatus('');
      go('home');
      toast(`تم: ${S.cat.live.length} قناة، ${S.cat.movies.length} فيلم، ${S.cat.series.length} مسلسل`);
    } catch (e) {
      setStatus(e.message || 'حصل خطأ', 'err');
    }
  };
  $('#btn-m3u').addEventListener('click', () => runM3U({ url: $('#m3u-url').value.trim() }));
  $('#btn-m3u-text').addEventListener('click', () => runM3U({ text: $('#m3u-text').value }));
  $('#btn-paste').addEventListener('click', () => { $('#paste-wrap').hidden = false; $('#m3u-text').focus(); });

  $('#btn-xt').addEventListener('click', async () => {
    const src = { host: $('#xt-host').value.trim(), user: $('#xt-user').value.trim(), pass: $('#xt-pass').value };
    if (!src.host || !src.user || !src.pass) return setStatus('كمّل بيانات السيرفر الأول', 'err');
    setStatus('بنعمل اتصال بالسيرفر…');
    try {
      await connectXtream(src);
      go('home');
      toast(`تم: ${S.cat.live.length} قناة، ${S.cat.movies.length} فيلم، ${S.cat.series.length} مسلسل`);
    } catch (e) {
      setStatus('مش قادر أتصل: ' + (e.message || '') + ' — اتأكد من العنوان والبيانات.', 'err');
    }
  });
};

/* ================= HOME ================= */
VIEWS.home = function (el) {
  const last = S.last;
  const favLive = favItems('live'), favMovies = favItems('movies'), favSeries = favItems('series');
  const favAll = [...favLive.map((x) => ({ ...x, kind: 'live' })), ...favMovies.map((x) => ({ ...x, kind: 'movies' })), ...favSeries.map((x) => ({ ...x, kind: 'series' }))];
  const cont = last ? `
    <div class="sec">
      <div class="sec-h"><h3>أكمل من حيث ما وقفت</h3></div>
      <div class="hscroll">
        <button class="cont-card" data-open-last>
          <div class="cont-thumb">
            <img src="${esc(last.poster || svgArt(last.name, '', seedOf(last.id)))}" alt="">
            <span class="play-dot">${ICON.play}</span>
          </div>
          <div class="cont-body"><b>${esc(last.name)}</b><small>${last.kind === 'live' ? 'بث مباشر' : last.kind === 'movies' ? 'فيلم' : 'مسلسل'}</small></div>
        </button>
      </div>
    </div>` : '';

  const favRow = favAll.length ? `
    <div class="sec">
      <div class="sec-h"><h3>المفضلة</h3><span class="link">${favAll.length} عنصر</span></div>
      <div class="hscroll">
        ${favAll.slice(0, 12).map((x) => `
          <button class="po" style="width:112px" data-detail="${esc(x.id)}" data-kind="${x.kind}">
            <div class="po-img"><img src="${esc(x.kind === 'live' ? (x.logo || svgArt(x.name, '', seedOf(x.id))) : posterFor(x))}" alt="" style="${x.kind === 'live' ? 'object-fit:contain;padding:10px' : ''}"></div>
            <b>${esc(x.name)}</b><small>${esc(x.kind === 'live' ? x.group : (x.year || ''))}</small>
          </button>`).join('')}
      </div>
    </div>` : '';

  const strip = S.cat.movies.slice(0, 3).map((m) => `<img src="${esc(posterFor(m))}" alt="">`).join('');

  el.innerHTML = `
  <header class="top">
    <div class="brand">
      <span class="mark">${ICON.play}</span>
      <div><b>شاشتي</b><small>${esc(sourceLabel())}</small></div>
    </div>
    <button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ICON.gear}</button>
  </header>

  <div class="hero">
    <button class="tile tile-tv" data-go="live">
      <span class="glow"></span><span class="tile-art"></span>
      <span class="tile-ic">${ICON.tv}</span>
      <span class="tile-txt">
        <h2>تليفزيون</h2>
        <p>قنوات مباشرة: رياضة، عالمية، ودول</p>
        <span class="tile-count"><i></i>${S.cat.live.length} قناة</span>
      </span>
    </button>

    <button class="tile tile-movies" data-go="movies">
      <span class="glow"></span>
      <span class="poster-strip">${strip}</span>
      <span class="tile-ic">${ICON.film}</span>
      <span class="tile-txt">
        <h2>أفلام</h2>
        <p>مكتبة مرتّبة بالسنين والنوع</p>
        <span class="tile-count"><i></i>${S.cat.movies.length} فيلم</span>
      </span>
    </button>

    <button class="tile tile-series" data-go="series">
      <span class="glow"></span>
      <span class="tile-ic">${ICON.series}</span>
      <span class="tile-txt">
        <h2>مسلسلات</h2>
        <p>مواسم وحلقات مرتّبة</p>
        <span class="tile-count"><i></i>${S.cat.series.length} مسلسل</span>
      </span>
    </button>
  </div>

  ${cont}
  ${favRow}

  <div class="sec">
    <div class="sec-h"><h3>أفلام مختارة</h3><button class="link" data-go="movies">الكل</button></div>
    <div class="hscroll">
      ${S.cat.movies.slice(0, 10).map((m) => `
        <button class="po" style="width:116px" data-detail="${esc(m.id)}" data-kind="movies">
          <div class="po-img"><img src="${esc(posterFor(m))}" alt="" loading="lazy"><span class="po-badge">${esc(m.year || '')}</span></div>
          <b>${esc(m.name)}</b><small>${esc(m.genre)}</small>
        </button>`).join('')}
    </div>
  </div>

  <div class="sec">
    <div class="sec-h"><h3>مسلسلات</h3><button class="link" data-go="series">الكل</button></div>
    <div class="hscroll">
      ${S.cat.series.slice(0, 10).map((s) => `
        <button class="po" style="width:116px" data-detail="${esc(s.id)}" data-kind="series">
          <div class="po-img"><img src="${esc(posterFor(s))}" alt="" loading="lazy"><span class="po-badge">${esc(s.year || '')}</span></div>
          <b>${esc(s.name)}</b><small>${esc(s.genre)}</small>
        </button>`).join('')}
    </div>
  </div>

  <div class="sec">
    <p class="note">المحتوى كله جاي من مصدرك إنت (ملف M3U أو Xtream). التطبيق مشغّل بس، ومفيش جواه أي قنوات مشفرة أو محتوى مش مرخّص.</p>
  </div>`;

  const openLast = el.querySelector('[data-open-last]');
  if (openLast) openLast.addEventListener('click', () => {
    const it = findItem(last.kind, last.id) || { id: last.id, name: last.name, url: last.url, poster: last.poster };
    openPlayer(it, last.kind, last.sub);
  });
};

/* ================= LIVE ================= */
VIEWS.live = function (el) {
  const groups = ['الكل', 'المفضلة', ...Array.from(new Set(S.cat.live.map((c) => c.group))).slice(0, 20)];
  el.innerHTML = `
  <header class="top">
    <div class="brand"><span class="mark">${ICON.tv}</span><div><b>تليفزيون</b><small>${S.cat.live.length} قناة مباشرة</small></div></div>
    <button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ICON.gear}</button>
  </header>
  <div class="wrap">
    <div class="toolbar">
      <div class="searchbox">${ICON.search}<input id="live-q" placeholder="دوّر على قناة…" value="${esc(S.f.live.q)}"></div>
      <div class="chips" id="live-chips">${groups.map((g) => chip(g, S.f.live.cat === g, `data-cat="${esc(g)}"`)).join('')}</div>
    </div>
    <div id="live-grid"></div>
  </div>`;

  const draw = () => {
    const q = S.f.live.q.trim().toLowerCase();
    let list = S.cat.live.filter((c) => (S.f.live.cat === 'الكل' || (S.f.live.cat === 'المفضلة' ? isFav('live', c.id) : c.group === S.f.live.cat)));
    if (q) list = list.filter((c) => (c.name + ' ' + c.group).toLowerCase().includes(q));
    const n = list.length;
    const show = list.slice(0, S.page.live * 60);
    $('#live-grid').innerHTML = n ? `
      <div class="grid-ch">${show.map((c) => `
        <div class="ch" data-detail="${esc(c.id)}" data-kind="live" role="button" tabindex="0">
          <button class="fav-btn${isFav('live', c.id) ? ' on' : ''}" data-fav="${esc(c.id)}" data-kind="live" aria-label="مفضلة">${ICON.star}</button>
          <div class="ch-logo">${logoFor(c)}</div>
          <b>${esc(c.name)}</b><small>${esc(c.group)}</small>
        </div>`).join('')}</div>
      ${show.length < n ? `<button class="more" id="live-more">عرض المزيد (${n - show.length})</button>` : ''}`
      : emptyBox('مفيش قنوات مطابقة', 'جرّب كلمة بحث تانية أو غيّر التصنيف');
    const more = $('#live-more');
    if (more) more.addEventListener('click', () => { S.page.live++; draw(); });
    $$('#live-grid .ch').forEach((c) => c.addEventListener('click', (e) => {
      if (e.target.closest('[data-fav]')) return;
      const it = findItem('live', c.dataset.detail);
      if (it) openPlayer(it, 'live', it.group);
    }));
  };

  $('#live-q').addEventListener('input', (e) => { S.f.live.q = e.target.value; S.page.live = 1; draw(); });
  $$('#live-chips .chip').forEach((c) => c.addEventListener('click', () => {
    S.f.live.cat = c.dataset.cat;
    S.page.live = 1;
    $$('#live-chips .chip').forEach((x) => x.classList.toggle('on', x === c));
    draw();
  }));
  draw();
};

/* ================= MOVIES ================= */
VIEWS.movies = function (el) {
  const genres = ['الكل', ...genresOf('movies')];
  el.innerHTML = `
  <header class="top">
    <div class="brand"><span class="mark">${ICON.film}</span><div><b>أفلام</b><small>${S.cat.movies.length} فيلم في المكتبة</small></div></div>
    <button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ICON.gear}</button>
  </header>
  <div class="wrap">
    <div class="toolbar">
      <div class="searchbox">${ICON.search}<input id="mv-q" placeholder="اسم الفيلم…" value="${esc(S.f.movies.q)}"></div>
      <div class="chips" id="mv-chips">
        ${genres.map((g) => chip(g, S.f.movies.genre === g, `data-cat="${esc(g)}"`)).join('')}
        ${chip('الأحدث', S.f.movies.sort === 'new', 'data-sort="new"')}
        ${chip('الأقدم', S.f.movies.sort === 'old', 'data-sort="old"')}
        ${chip('أبجدي', S.f.movies.sort === 'az', 'data-sort="az"')}
      </div>
    </div>
    <div id="mv-grid"></div>
  </div>`;

  const draw = () => {
    const q = S.f.movies.q.trim().toLowerCase();
    let list = S.cat.movies.filter((m) => S.f.movies.genre === 'الكل' || m.genre === S.f.movies.genre);
    if (q) list = list.filter((m) => (m.name + ' ' + (m.en || '') + ' ' + (m.year || '')).toLowerCase().includes(q));
    list = sortItems(list, S.f.movies.sort);
    const show = list.slice(0, S.page.movies * 48);
    $('#mv-grid').innerHTML = list.length ? `
      <div class="grid-po">${show.map((m) => `
        <div class="po" data-detail="${esc(m.id)}" data-kind="movies" role="button" tabindex="0">
          <div class="po-img">
            <img src="${esc(posterFor(m))}" alt="" loading="lazy">
            ${m.year ? `<span class="po-badge">${esc(m.year)}</span>` : ''}
            <button class="fav-btn po-fav${isFav('movies', m.id) ? ' on' : ''}" data-fav="${esc(m.id)}" data-kind="movies" aria-label="مفضلة">${ICON.star}</button>
          </div>
          <b>${esc(m.name)}</b><small>${esc(m.genre)}${m.rating ? ` · <span class="rate">${ICON.star}${esc(m.rating)}</span>` : ''}</small>
        </div>`).join('')}</div>
      ${show.length < list.length ? `<button class="more" id="mv-more">عرض المزيد (${list.length - show.length})</button>` : ''}`
      : emptyBox('مفيش أفلام مطابقة', 'المكتبة بتتملى من مصدرك — جرّب كلمة تانية');
    const more = $('#mv-more');
    if (more) more.addEventListener('click', () => { S.page.movies++; draw(); });
    $$('#mv-grid .po').forEach((p) => p.addEventListener('click', (e) => {
      if (e.target.closest('[data-fav]')) return;
      openDetail('movies', p.dataset.detail);
    }));
  };

  $('#mv-q').addEventListener('input', (e) => { S.f.movies.q = e.target.value; S.page.movies = 1; draw(); });
  $$('#mv-chips .chip').forEach((c) => c.addEventListener('click', () => {
    if (c.dataset.sort) S.f.movies.sort = c.dataset.sort;
    else { S.f.movies.genre = c.dataset.cat; }
    S.page.movies = 1;
    VIEWS.movies(el);
  }));
  draw();
};

/* ================= SERIES ================= */
VIEWS.series = function (el) {
  const genres = ['الكل', ...genresOf('series')];
  el.innerHTML = `
  <header class="top">
    <div class="brand"><span class="mark">${ICON.series}</span><div><b>مسلسلات</b><small>${S.cat.series.length} مسلسل في المكتبة</small></div></div>
    <button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ICON.gear}</button>
  </header>
  <div class="wrap">
    <div class="toolbar">
      <div class="searchbox">${ICON.search}<input id="sr-q" placeholder="اسم المسلسل…" value="${esc(S.f.series.q)}"></div>
      <div class="chips" id="sr-chips">
        ${genres.map((g) => chip(g, S.f.series.genre === g, `data-cat="${esc(g)}"`)).join('')}
        ${chip('الأحدث', S.f.series.sort === 'new', 'data-sort="new"')}
        ${chip('الأقدم', S.f.series.sort === 'old', 'data-sort="old"')}
      </div>
    </div>
    <div id="sr-grid"></div>
  </div>`;

  const draw = () => {
    const q = S.f.series.q.trim().toLowerCase();
    let list = S.cat.series.filter((s) => S.f.series.genre === 'الكل' || s.genre === S.f.series.genre);
    if (q) list = list.filter((s) => (s.name + ' ' + (s.en || '') + ' ' + (s.year || '')).toLowerCase().includes(q));
    list = sortItems(list, S.f.series.sort);
    const show = list.slice(0, S.page.series * 48);
    $('#sr-grid').innerHTML = list.length ? `
      <div class="grid-po">${show.map((s) => `
        <div class="po" data-detail="${esc(s.id)}" data-kind="series" role="button" tabindex="0">
          <div class="po-img">
            <img src="${esc(posterFor(s))}" alt="" loading="lazy">
            ${s.year ? `<span class="po-badge">${esc(s.year)}</span>` : ''}
            <button class="fav-btn po-fav${isFav('series', s.id) ? ' on' : ''}" data-fav="${esc(s.id)}" data-kind="series" aria-label="مفضلة">${ICON.star}</button>
          </div>
          <b>${esc(s.name)}</b><small>${esc(s.genre)}${s.seasons && s.seasons.length ? ' · ' + s.seasons.length + ' موسم' : ''}</small>
        </div>`).join('')}</div>
      ${show.length < list.length ? `<button class="more" id="sr-more">عرض المزيد (${list.length - show.length})</button>` : ''}`
      : emptyBox('مفيش مسلسلات مطابقة', 'المكتبة بتتملى من مصدرك — جرّب كلمة تانية');
    const more = $('#sr-more');
    if (more) more.addEventListener('click', () => { S.page.series++; draw(); });
    $$('#sr-grid .po').forEach((p) => p.addEventListener('click', (e) => {
      if (e.target.closest('[data-fav]')) return;
      openDetail('series', p.dataset.detail);
    }));
  };

  $('#sr-q').addEventListener('input', (e) => { S.f.series.q = e.target.value; S.page.series = 1; draw(); });
  $$('#sr-chips .chip').forEach((c) => c.addEventListener('click', () => {
    if (c.dataset.sort) S.f.series.sort = c.dataset.sort;
    else S.f.series.genre = c.dataset.cat;
    S.page.series = 1;
    VIEWS.series(el);
  }));
  draw();
};

/* ================= DETAIL ================= */
VIEWS.detail = async function (el, opts) {
  const kind = opts.kind, id = String(opts.id);
  const it = findItem(kind, id);
  if (!it) { el.innerHTML = emptyBox('مفيش حاجة هنا', 'ارجع للرئيسية'); return; }
  S.detail = { kind, id };

  if (kind === 'live') {
    openPlayer(it, 'live', it.group);
    go('live');
    return;
  }

  const bg = kind === 'movies' ? posterFor(it) : posterFor(it);
  const metaBits = [it.year, it.genre, it.rating ? '★ ' + it.rating : '', it.seasons && it.seasons.length ? it.seasons.length + ' موسم' : ''].filter(Boolean);

  let seasonsHtml = '';
  if (kind === 'series') {
    if (S.source.type === 'xtream' && (!it.seasons || !it.seasons.length)) {
      el.innerHTML = `<div class="detail-hero"><div class="detail-bg" style="background-image:url('${esc(bg)}')"></div><div class="detail-fade"></div>
        <div class="detail-in"><div class="detail-poster"><img src="${esc(posterFor(it))}" alt=""></div>
        <div class="detail-txt"><h1>${esc(it.name)}</h1>${it.en ? `<div class="en">${esc(it.en)}</div>` : ''}</div></div></div>
        <div class="detail-body"><div class="status" style="margin:20px 0"><span class="spinner" style="width:18px;height:18px;border-width:2px"></span> بنجيب المواسم والحلقات…</div></div>`;
      try {
        await loadSeriesInfo(it, S.source);
        VIEWS.detail(el, opts);
      } catch (e) {
        el.querySelector('.detail-body').innerHTML = `<p class="desc">مش قادر أجيب حلقات المسلسل دلوقتي: ${esc(e.message || '')}</p>`;
      }
      return;
    }
    const seasons = it.seasons || [];
    if (S.season > seasons.length) S.season = seasons[0] ? seasons[0].n : 1;
    const cur = seasons.find((s) => s.n === S.season) || seasons[0];
    seasonsHtml = seasons.length ? `
      <div class="season-tabs">
        ${seasons.map((s) => chip('الموسم ' + s.n, cur && s.n === cur.n, `data-season="${s.n}"`)).join('')}
      </div>
      <div class="eps">
        ${(cur ? cur.episodes : []).map((ep) => `
          <button class="ep" data-ep="${esc(ep.id)}">
            <span class="ep-n">${ep.n || ''}</span>
            <span class="ep-t"><b>${esc(ep.name)}</b><small>${esc((ep.desc || '').slice(0, 60) || 'حلقة ' + ep.n)}</small></span>
            <span class="ep-play">${ICON.play}</span>
          </button>`).join('')}
      </div>` : '<p class="desc">مفيش حلقات متاحة للمسلسل ده.</p>';
  }

  el.innerHTML = `
  <div class="detail-hero">
    <div class="detail-bg" style="background-image:url('${esc(bg)}')"></div>
    <div class="detail-fade"></div>
    <button class="icon-btn" data-go="${kind === 'movies' ? 'movies' : 'series'}" style="position:absolute;top:16px;inset-inline-start:16px;z-index:3" aria-label="رجوع">${ICON.back}</button>
    <div class="detail-in">
      <div class="detail-poster"><img src="${esc(posterFor(it))}" alt=""></div>
      <div class="detail-txt">
        <h1>${esc(it.name)}</h1>
        ${it.en ? `<div class="en">${esc(it.en)}</div>` : ''}
        <div class="meta">${metaBits.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
      </div>
    </div>
  </div>
  <div class="detail-body">
    <div class="actions">
      <button class="btn btn-primary" id="d-play">${ICON.play}<span>${kind === 'movies' ? 'شاهد الفيلم' : 'شاهد أول حلقة'}</span></button>
      <button class="btn btn-ghost${isFav(kind, it.id) ? ' on' : ''}" id="d-fav">${ICON.star}</button>
    </div>
    <p class="desc">${esc(it.desc || (kind === 'movies' ? 'فيلم من مكتبتك. اضغط شاهد وابدأ.' : 'مسلسل من مكتبتك — اختار الموسم والحلقة.'))}</p>
    ${seasonsHtml}
  </div>`;

  $('#d-fav').addEventListener('click', (e) => {
    const on = toggleFav(kind, it.id);
    e.currentTarget.classList.toggle('on', on);
    toast(on ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
  });
  $('#d-play').addEventListener('click', () => {
    if (kind === 'movies') return openPlayer(it, 'movies', it.year ? it.year + ' · ' + it.genre : it.genre);
    const s = (it.seasons || [])[0];
    const ep = s && s.episodes[0];
    if (ep) openPlayer(ep, 'series', it.name + ' · الموسم ' + s.n + ' · حلقة ' + ep.n);
  });
  $$('[data-season]').forEach((c) => c.addEventListener('click', () => { S.season = Number(c.dataset.season); VIEWS.detail(el, opts); }));
  $$('.ep').forEach((b) => b.addEventListener('click', () => {
    const s = (it.seasons || []).find((x) => x.episodes.some((e) => e.id === b.dataset.ep));
    const ep = s && s.episodes.find((e) => e.id === b.dataset.ep);
    if (ep) openPlayer(ep, 'series', it.name + ' · م' + s.n + ' · ح' + ep.n);
  }));
};

/* ================= SETTINGS ================= */
VIEWS.settings = function (el) {
  const src = S.source || {};
  const detail = src.type === 'xtream' ? (src.host || '') + ' · ' + (src.user || '') : src.type === 'm3u' ? (src.url || 'ملف ملصوق') : 'محتوى تجريبي جاهز';
  el.innerHTML = `
  <header class="top">
    <div class="brand"><span class="mark">${ICON.gear}</span><div><b>الإعدادات</b><small>${esc(sourceLabel())}</small></div></div>
    <button class="icon-btn" data-go="home" aria-label="رجوع">${ICON.back}</button>
  </header>
  <div class="wrap" style="padding-bottom:26px">
    <div class="rows">
      <button class="row" id="s-src">
        <span class="row-ic">${src.type === 'xtream' ? ICON.server : src.type === 'm3u' ? ICON.link : ICON.play}</span>
        <span class="row-t"><b>المصدر الحالي</b><small>${esc(detail)}</small></span>
        <span class="chev">${ICON.back}</span>
      </button>
      <button class="row" id="s-refresh">
        <span class="row-ic">${ICON.refresh}</span>
        <span class="row-t"><b>تحديث المكتبة</b><small>يعيد قراءة المصدر من جديد</small></span>
        <span class="chev">${ICON.back}</span>
      </button>
      <button class="row" id="s-install">
        <span class="row-ic">${ICON.install}</span>
        <span class="row-t"><b>تثبيت التطبيق</b><small>أيقونة على شاشة الموبايل</small></span>
        <span class="chev">${ICON.back}</span>
      </button>
      <button class="row" id="s-clear">
        <span class="row-ic">${ICON.trash}</span>
        <span class="row-t"><b>مسح البيانات</b><small>يمسح المصدر والمفضلة من الجهاز</small></span>
        <span class="chev">${ICON.back}</span>
      </button>
    </div>

    <div class="rows" style="margin-top:18px">
      <div class="row" style="align-items:flex-start">
        <span class="row-ic">${ICON.info}</span>
        <span class="row-t"><b>عن التطبيق</b><small style="white-space:normal;line-height:1.8">شاشتي — مشغّل IPTV عربي. بيشتغل بمصدرك الخاص: ملف M3U أو Xtream Codes. التطبيق مشغّل فقط: مفيش جواه قنوات مشفرة مكسورة ولا محتوى مقرصن، والمحتوى مسؤولية صاحبه.</small></span>
      </div>
    </div>
    <p class="note">إصدار 1.0 · البيانات بتتخزن على جهازك بس (localStorage).</p>
  </div>`;

  $('#s-src').addEventListener('click', () => { go('setup'); });
  $('#s-install').addEventListener('click', installApp);
  $('#s-refresh').addEventListener('click', async () => {
    toast('بنحدّث…');
    try {
      if (S.source.type === 'demo') await useDemo();
      else if (S.source.type === 'm3u' && S.source.url) await connectM3U({ url: S.source.url });
      else if (S.source.type === 'xtream') await connectXtream(S.source);
      toast('اتحدّثت المكتبة');
      go('home');
    } catch (e) { toast('التحديث فشل: ' + (e.message || '')); }
  });
  $('#s-clear').addEventListener('click', () => {
    ls.del(KEY.src); ls.del(KEY.cat); ls.del(KEY.fav); ls.del(KEY.last);
    S.source = null; S.loaded = false; S.cat = { live: [], movies: [], series: [] }; S.favs = { live: [], movies: [], series: [] }; S.last = null;
    toast('اتمسحت البيانات');
    go('setup');
  });
};
