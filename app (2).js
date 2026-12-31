/* شاشتي — core: state, storage, sources (demo / M3U / Xtream), player, router */
'use strict';

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="2.5"/><path d="M8 2.5 12 6l4-3.5"/><path d="m10.5 10.5 3.5 2.5-3.5 2.5z" fill="currentColor" stroke="none"/></svg>',
  film: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M2.5 9h4.5M2.5 15h4.5M17 9h4.5M17 15h4.5"/></svg>',
  series: '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M6 3h12M8 12h8M8 16h5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3.6 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10l6.1-.9z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1"/><path d="M12 3.2v2.1M12 18.7v2.1M4.9 7.9l1.8 1M17.3 15.1l1.8 1M4.9 16.1l1.8-1M17.3 8.9l1.8-1"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.6 1.6"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.6-1.6"/></svg>',
  server: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4.5V11h-6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>',
  install: '<svg viewBox="0 0 24 24"><path d="M12 3v11M8 11l4 4 4-4M4 19h16"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6h.01"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
};

/* ---------------- state ---------------- */
const KEY = { src: 'shashti.src.v1', cat: 'shashti.cat.v1', fav: 'shashti.fav.v1', last: 'shashti.last.v1' };

const S = {
  source: null,
  cat: { live: [], movies: [], series: [] },
  favs: { live: [], movies: [], series: [] },
  last: null,
  view: 'home',
  loaded: false,
  busy: false,
  f: {
    live: { q: '', cat: 'الكل' },
    movies: { q: '', genre: 'الكل', sort: 'new' },
    series: { q: '', genre: 'الكل', sort: 'new' },
  },
  page: { live: 1, movies: 1, series: 1 },
  detail: null,
  season: 1,
};

const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------------- toast ---------------- */
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.innerHTML = '<span>' + esc(msg) + '</span>';
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.hidden = true), 2400);
}

/* ---------------- favs / last ---------------- */
function isFav(kind, id) { return (S.favs[kind] || []).includes(String(id)); }
function toggleFav(kind, id) {
  id = String(id);
  const arr = S.favs[kind] || (S.favs[kind] = []);
  const i = arr.indexOf(id);
  if (i < 0) arr.push(id); else arr.splice(i, 1);
  ls.set(KEY.fav, S.favs);
  return i < 0;
}
function favItems(kind) {
  const byId = new Map((S.cat[kind] || []).map((x) => [String(x.id), x]));
  return (S.favs[kind] || []).map((id) => byId.get(String(id))).filter(Boolean);
}
function findItem(kind, id) { return (S.cat[kind] || []).find((x) => String(x.id) === String(id)); }

/* ---------------- source labels ---------------- */
function sourceLabel() {
  if (!S.source) return 'مفيش مصدر';
  if (S.source.type === 'demo') return 'العرض التجريبي';
  if (S.source.type === 'm3u') return 'ملف M3U';
  if (S.source.type === 'xtream') return 'Xtream: ' + (S.source.name || S.source.host || 'سيرفر');
  return 'مصدر';
}

/* ---------------- catalog normalising ---------------- */
function normLive(x) {
  return { id: String(x.id), name: x.name || 'قناة', group: x.group || 'قنوات', logo: x.logo || '', url: x.url, desc: x.desc || '', code: x.code || '', c1: x.c1, c2: x.c2, c3: x.c3 };
}
function normMovie(x) {
  return { id: String(x.id), name: x.name || 'فيلم', en: x.en || '', year: x.year || '', genre: x.genre || 'عام', poster: x.poster || '', url: x.url, desc: x.desc || '', rating: x.rating || '' };
}
function normSeries(x) {
  const seasons = (x.seasons || []).map((s, i) => ({
    n: Number(s.n || i + 1),
    episodes: (s.episodes || []).map((e, j) => ({
      id: String(e.id || s.n + '-' + (j + 1)),
      n: Number(e.n || j + 1),
      name: e.name || 'حلقة ' + (j + 1),
      url: e.url,
      poster: e.poster || x.poster || '',
      desc: e.desc || '',
    })),
  })).sort((a, b) => a.n - b.n);
  return { id: String(x.id), name: x.name || 'مسلسل', en: x.en || '', year: x.year || '', genre: x.genre || 'عام', poster: x.poster || '', desc: x.desc || '', rating: x.rating || '', seasons };
}

/* ---------------- M3U parsing ---------------- */
function attr(line, name) {
  const m = line.match(new RegExp(name + '\\s*=\\s*"([^"]*)"', 'i')) || line.match(new RegExp(name + '\\s*=\\s*([^\\s,]+)', 'i'));
  return m ? m[1].trim() : '';
}
function parseM3U(text) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const live = [], movies = [], series = [];
  let cur = null, i = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^#EXTINF/i.test(line)) {
      const name = (line.split(',').slice(1).join(',') || '').trim();
      cur = {
        name: name || 'بدون اسم',
        logo: attr(line, 'tvg-logo'),
        group: attr(line, 'group-title') || 'قنوات',
        tvg: attr(line, 'tvg-id'),
      };
      continue;
    }
    if (line.startsWith('#')) continue;
    if (!cur) continue;
    i += 1;
    const url = line;
    const g = (cur.group || '').toLowerCase();
    const isMovie = /\/movie\//i.test(url) || /فيلم|افلام|أفلام|movies?|vod|cinema/i.test(g);
    const isSeries = /\/series\//i.test(url) || /مسلسل|مسلسلات|series/i.test(g);
    const ym = cur.name.match(/\((\d{4})\)/);
    const year = ym ? ym[1] : '';
    const clean = cur.name.replace(/\s*\(\d{4}\)\s*/, '').replace(/^\s*\[[^\]]*\]\s*/, '').trim();
    if (isSeries) {
      series.push({ id: 's' + i, name: clean, group: cur.group, poster: cur.logo, year, url });
    } else if (isMovie) {
      movies.push({ id: 'm' + i, name: clean, group: cur.group, poster: cur.logo, year, url });
    } else {
      live.push({ id: 'l' + i, name: clean, group: cur.group, logo: cur.logo, url });
    }
    cur = null;
  }
  return { live, movies, series };
}

/* ---------------- Xtream ---------------- */
function xtBase(src) {
  let h = String(src.host || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(h)) h = 'http://' + h;
  return h;
}
async function xtApi(src, action, extra) {
  const base = xtBase(src);
  const u = new URL(base + '/player_api.php');
  u.searchParams.set('username', src.user);
  u.searchParams.set('password', src.pass);
  if (action) u.searchParams.set('action', action);
  if (extra) for (const k in extra) u.searchParams.set(k, extra[k]);
  const r = await fetch(u.toString(), { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function loadXtream(src) {
  const info = await xtApi(src, '');
  if (!info || !info.user_info) throw new Error('بيانات الدخول مش مظبوطة');
  if (String(info.user_info.auth) === '0') throw new Error('اليوزر أو الباسورد غلط');
  src.name = (info.server_info && info.server_info.url) || src.host;
  const base = xtBase(src);
  const cred = '/' + encodeURIComponent(src.user) + '/' + encodeURIComponent(src.pass);

  const [liveCats, liveStreams] = await Promise.all([
    xtApi(src, 'get_live_categories').catch(() => []),
    xtApi(src, 'get_live_streams').catch(() => []),
  ]);
  const catName = new Map((liveCats || []).map((c) => [String(c.category_id), c.category_name]));
  const live = (liveStreams || []).map((s) => normLive({
    id: 'x' + s.stream_id,
    name: s.name,
    group: catName.get(String(s.category_id)) || 'قنوات',
    logo: s.stream_icon,
    url: base + '/live' + cred + '/' + s.stream_id + '.m3u8',
  }));

  const [vodCats, vodStreams] = await Promise.all([
    xtApi(src, 'get_vod_categories').catch(() => []),
    xtApi(src, 'get_vod_streams').catch(() => []),
  ]);
  const vcat = new Map((vodCats || []).map((c) => [String(c.category_id), c.category_name]));
  const movies = (vodStreams || []).map((s) => normMovie({
    id: 'v' + s.stream_id,
    name: s.name,
    year: s.year || (String(s.name).match(/\((\d{4})\)/) || [])[1] || '',
    genre: vcat.get(String(s.category_id)) || 'عام',
    poster: s.stream_icon || s.cover,
    rating: s.rating,
    url: base + '/movie' + cred + '/' + s.stream_id + '.' + (s.container_extension || 'mp4'),
  }));

  const rawSeries = await xtApi(src, 'get_series').catch(() => []);
  const series = (rawSeries || []).map((s) => normSeries({
    id: 'z' + s.series_id,
    name: s.name,
    year: s.year || '',
    genre: s.genre || 'عام',
    poster: s.cover,
    rating: s.rating,
    desc: s.plot || '',
    seasons: [],
  }));
  return { live, movies, series };
}
async function loadSeriesInfo(seriesItem, src) {
  if (seriesItem.seasons && seriesItem.seasons.length) return seriesItem;
  const id = String(seriesItem.id).replace(/^z/, '');
  const info = await xtApi(src, 'get_series_info', { series_id: id });
  const base = xtBase(src);
  const cred = '/' + encodeURIComponent(src.user) + '/' + encodeURIComponent(src.pass);
  const eps = (info && info.episodes) || {};
  const seasons = Object.keys(eps).map((sn) => ({
    n: Number(sn),
    episodes: (eps[sn] || []).map((e) => ({
      id: String(e.id),
      n: Number(e.episode_num || 0),
      name: e.title || 'حلقة ' + e.episode_num,
      poster: (e.info && (e.info.movie_image || e.info.cover_big)) || seriesItem.poster,
      desc: (e.info && e.info.plot) || '',
      url: base + '/series' + cred + '/' + e.id + '.' + (e.container_extension || 'mp4'),
    })),
  })).sort((a, b) => a.n - b.n);
  seriesItem.seasons = seasons;
  return seriesItem;
}

/* ---------------- loading ---------------- */
function applyCatalog(cat, opts) {
  S.cat = {
    live: (cat.live || []).map(normLive),
    movies: (cat.movies || []).map(normMovie),
    series: (cat.series || []).map(normSeries),
  };
  S.loaded = true;
  S.page = { live: 1, movies: 1, series: 1 };
  if (!opts || !opts.skipCache) ls.set(KEY.cat, { at: Date.now(), live: S.cat.live, movies: S.cat.movies, series: S.cat.series });
}

async function useDemo() {
  S.source = { type: 'demo' };
  ls.set(KEY.src, S.source);
  applyCatalog(window.DEMO || { live: [], movies: [], series: [] });
  return S.cat;
}

async function connectM3U(input) {
  const text = input.text && input.text.trim().length > 40 ? input.text : await fetchText(input.url);
  const parsed = parseM3U(text);
  if (!parsed.live.length && !parsed.movies.length && !parsed.series.length) throw new Error('الملف مفيهوش قنوات مفهومة');
  S.source = { type: 'm3u', url: input.url || '', text: input.text ? '' : undefined, at: Date.now() };
  if (input.text) S.source.pasted = true;
  ls.set(KEY.src, S.source);
  applyCatalog(parsed);
  return parsed;
}

async function fetchText(url) {
  if (!url) throw new Error('اكتب لينك الملف الأول');
  let r;
  try {
    r = await fetch(url, { cache: 'no-store' });
  } catch (e) {
    throw new Error('CORS: السيرفر رافض يقرا من المتصفح. جرّب تلصق محتوى الملف، أو استخدم Xtream Codes.');
  }
  if (!r.ok) throw new Error('الرابط رجّع خطأ ' + r.status);
  const t = await r.text();
  if (!/#EXTM3U|#EXTINF/i.test(t)) throw new Error('الرابط ده مش ملف M3U صالح');
  return t;
}

async function connectXtream(src) {
  const cat = await loadXtream(src);
  S.source = { type: 'xtream', host: src.host, user: src.user, pass: src.pass, name: src.name || src.host, at: Date.now() };
  ls.set(KEY.src, S.source);
  applyCatalog(cat);
  return cat;
}

async function restore() {
  S.source = ls.get(KEY.src, null);
  S.favs = ls.get(KEY.fav, { live: [], movies: [], series: [] }) || { live: [], movies: [], series: [] };
  S.last = ls.get(KEY.last, null);
  if (!S.source) return false;
  if (S.source.type === 'demo') { await useDemo(); return true; }
  const cached = ls.get(KEY.cat, null);
  if (cached && cached.at && Date.now() - cached.at < 12 * 3600 * 1000) {
    applyCatalog(cached, { skipCache: true });
    return true;
  }
  try {
    if (S.source.type === 'm3u') {
      if (S.source.url) await connectM3U({ url: S.source.url });
      else return false;
    } else if (S.source.type === 'xtream') {
      await connectXtream(S.source);
    }
    return S.loaded;
  } catch (e) {
    if (cached) { applyCatalog(cached, { skipCache: true }); return true; }
    return false;
  }
}

/* ---------------- router ---------------- */
const VIEWS = {}; // filled by views.js
function go(view, opts) {
  if (!VIEWS[view]) return;
  S.view = view;
  $$('.screen').forEach((s) => s.classList.remove('active'));
  const el = $('#screen-' + view);
  if (el) el.classList.add('active');
  $$('#tabbar .tab').forEach((b) => b.classList.toggle('active', b.dataset.go === view));
  const showTab = !['setup', 'detail'].includes(view) && S.loaded;
  $('#tabbar').hidden = !showTab;
  const h = '#' + view + (view === 'detail' && opts && opts.id ? '/' + opts.kind + '/' + opts.id : '');
  if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { location.hash = h; } }
  VIEWS[view](el, opts || {});
  window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
}

/* ---------------- player ---------------- */
let hls = null;
function loadHls() {
  return new Promise((res, rej) => {
    if (window.Hls) return res(window.Hls);
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
    s.onload = () => (window.Hls ? res(window.Hls) : rej(new Error('hls')));
    s.onerror = () => rej(new Error('hls'));
    document.head.appendChild(s);
  });
}

function openPlayer(item, kind, sub) {
  const P = $('#player'), v = $('#video'), err = $('#perr'), spin = $('#pspin');
  P.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#ptitle').textContent = item.name || 'مشاهدة';
  $('#psub').textContent = sub || (kind === 'live' ? 'بث مباشر' : '');
  err.hidden = true;
  spin.hidden = false;
  $('#pfav').classList.toggle('on', isFav(kind, item.id));
  $('#pfav').dataset.kind = kind;
  $('#pfav').dataset.id = item.id;

  S.last = { kind, id: String(item.id), name: item.name || '', url: item.url, poster: item.poster || item.logo || '', sub: sub || '', at: Date.now() };
  ls.set(KEY.last, S.last);

  if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
  v.removeAttribute('src');
  v.load();

  const url = item.url || '';
  const isHls = /\.m3u8(\?|$)/i.test(url) || kind === 'live';

  const fail = (msg) => {
    spin.hidden = true;
    err.hidden = false;
    err.innerHTML = '<b>مش قادر يشغّل البث</b>' + esc(msg || '') +
      '<div style="margin-top:8px;opacity:.8;word-break:break-all;font-size:11px;direction:ltr;text-align:left">' + esc(url.slice(0, 160)) + '</div>';
  };

  if (isHls) {
    loadHls().then((Hls) => {
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true, lowLatencyMode: false, backBufferLength: 60 });
        hls.loadSource(url);
        hls.attachMedia(v);
        hls.on(Hls.Events.MANIFEST_PARSED, () => { spin.hidden = true; v.play().catch(() => {}); });
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (!data.fatal) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) { try { hls.startLoad(); return; } catch (e) {} }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) { try { hls.recoverMediaError(); return; } catch (e) {} }
          fail('السيرفر رفض الاتصال أو القناة مش متاحة دلوقتي.');
        });
      } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = url;
        v.addEventListener('loadedmetadata', () => { spin.hidden = true; }, { once: true });
        v.play().catch(() => {});
      } else {
        fail('المتصفح ده مش بيدعم HLS.');
      }
    }).catch(() => {
      v.src = url;
      v.play().catch(() => fail('محتاج إنترنت لتشغيل المشغّل.'));
    });
  } else {
    v.src = url;
    v.addEventListener('loadedmetadata', () => { spin.hidden = true; }, { once: true });
    v.play().catch(() => { spin.hidden = true; });
  }
  v.onerror = () => fail('الرابط مش شغال أو الصيغة مش مدعومة.');
}

function closePlayer() {
  const P = $('#player'), v = $('#video');
  try { v.pause(); } catch (e) {}
  if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
  v.removeAttribute('src');
  v.load();
  P.hidden = true;
  document.body.style.overflow = '';
  if (S.view === 'home') go('home');
  else if (S.view === 'detail') go('detail', { id: S.detail && S.detail.id, kind: S.detail && S.detail.kind });
}

function openDetail(kind, id) {
  const it = findItem(kind, id);
  if (!it) return;
  S.detail = { kind, id: String(id) };
  go('detail', { kind, id: String(id) });
}

/* ---------------- wiring ---------------- */
function wire() {
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-go]');
    if (nav) {
      const v = nav.dataset.go;
      if (v === 'settings' && !S.loaded) return;
      go(v);
      return;
    }
    const det = e.target.closest('[data-detail]');
    if (det) { openDetail(det.dataset.kind, det.dataset.detail); return; }
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.stopPropagation();
      const on = toggleFav(fav.dataset.kind, fav.dataset.fav);
      toast(on ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
      fav.classList.toggle('on', on);
      if (S.view === 'home') VIEWS.home($('#screen-home'), {});
      return;
    }
  });

  $('#pback').addEventListener('click', closePlayer);
  $('#pfav').addEventListener('click', (e) => {
    const b = e.currentTarget;
    const on = toggleFav(b.dataset.kind, b.dataset.id);
    b.classList.toggle('on', on);
    toast(on ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#player').hidden) closePlayer();
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__install = e;
  });
}

function installApp() {
  if (window.__install) {
    window.__install.prompt();
    window.__install = null;
    return;
  }
  toast('من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية»');
}

function route() {
  const h = (location.hash || '').replace(/^#/, '');
  const parts = h.split('/').filter(Boolean);
  if (!parts.length) { go(S.loaded ? 'home' : 'setup'); return; }
  if (parts[0] === 'detail' && parts[1] && parts[2]) { S.detail = { kind: parts[1], id: parts[2] }; go('detail', { kind: parts[1], id: parts[2] }); return; }
  if (parts[0] === 'play' && parts[1] && parts[2]) {
    const it = findItem(parts[1], parts[2]);
    go(parts[1]);
    if (it) openPlayer(it, parts[1], parts[1] === 'live' ? it.group : '');
    return;
  }
  if (VIEWS[parts[0]] && S.loaded) go(parts[0]);
  else go(S.loaded ? 'home' : 'setup');
}

async function boot() {
  if (/[?&]nofx=1/.test(location.search)) document.documentElement.classList.add('nofx');
  wire();
  let ok = await restore();
  if (!ok && /[?&]demo=1/.test(location.search)) { await useDemo(); ok = true; }
  if (ok) { route(); if (!location.hash) go('home'); }
  else go('setup');
  window.addEventListener('hashchange', () => { if (S.loaded) route(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

window.addEventListener('load', boot);
