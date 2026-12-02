/* =========================================================
   MISKUN — MAIN WEBSITE · shared logic
   Data store (localStorage + optional data/projects.json),
   helpers, icons and generated project artwork.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Constants ---------- */
  // Same storage key as the previous version, so projects already saved in a browser are kept.
  var KEY = 'miskun_main_portal_projects_v1';
  var LOG_KEY = 'miskun_main_portal_activity_v1';
  var DIRTY_KEY = 'miskun_main_portal_dirty_v1';

  // The ONLY project that exists by default.
  var DEFAULT_PROJECTS = [
    {
      id: 'miskun-electronics',
      name: 'MISKUN ELECTRONICS',
      category: 'E-COMMERCE PLATFORM',
      status: 'LIVE PRODUCTION',
      theme: 'cyan',
      isCore: true,
      published: true,
      liveUrl: 'https://miskun-electronics-frontend.onrender.com/',
      summary: 'Consumer electronics storefront with product discovery, category filtering, and an interactive shopping cart.',
      description: 'MISKUN ELECTRONICS is a responsive online electronics storefront. It presents consumer electronics products with search and category filtering, product information, and an interactive shopping cart.',
      purpose: 'Created as a portfolio project to demonstrate the design and development of a responsive electronics storefront.',
      features: [
        'Product catalog with keyword search and category filtering',
        'Interactive shopping cart with quantity updates and subtotal calculation',
        'Responsive storefront layout for mobile and desktop screens'
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript'],
      devInfo: 'Live frontend: Render Static Site. Additional backend or checkout capabilities are not claimed here.'
    }
  ];

  var THEMES = {
    cyan:    { label: 'Ocean Cyan',   a: '#35e0ff', b: '#3aa0ff', c: '#9b7bff' },
    gold:    { label: 'Amber Gold',   a: '#ffc94d', b: '#ff9a3a', c: '#ff6b6b' },
    emerald: { label: 'Emerald',      a: '#3be3a0', b: '#2fd4c0', c: '#3aa0ff' },
    violet:  { label: 'Nebula Violet', a: '#b79bff', b: '#8a7bff', c: '#35e0ff' }
  };

  var STATUSES = ['LIVE PRODUCTION', 'IN DEVELOPMENT', 'ARCHIVED'];

  /* ---------- Helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function esc(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  // Only http(s) links are ever used in href attributes.
  function safeUrl(u) {
    try {
      var url = new URL(String(u || '').trim());
      return (url.protocol === 'http:' || url.protocol === 'https:') ? url.href : '#';
    } catch (e) { return '#'; }
  }

  function host(u) {
    try { return new URL(u).host; } catch (e) { return u; }
  }

  function slug(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'project';
  }

  function arr(v) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' && x.trim(); }).map(function (x) { return x.trim(); }) : []; }

  function normalize(p) {
    p = p || {};
    return {
      id: String(p.id || slug(p.name) + '-' + Date.now().toString(36)),
      name: String(p.name || 'Untitled project'),
      category: String(p.category || 'WEB PROJECT').toUpperCase(),
      status: STATUSES.indexOf(p.status) > -1 ? p.status : 'LIVE PRODUCTION',
      theme: THEMES[p.theme] ? p.theme : 'cyan',
      isCore: !!p.isCore,
      published: p.published !== false,          // older saved projects have no flag → published
      liveUrl: String(p.liveUrl || ''),
      summary: String(p.summary || ''),
      description: String(p.description || ''),
      purpose: String(p.purpose || ''),
      features: arr(p.features),
      technologies: arr(p.technologies),
      devInfo: String(p.devInfo || ''),
      updatedAt: p.updatedAt || null
    };
  }

  function validList(list) {
    return Array.isArray(list) && list.length > 0 && list.every(function (p) {
      return p && typeof p === 'object' && typeof p.id === 'string' && typeof p.name === 'string';
    });
  }

  /* ---------- Database-backed store ---------- */
  var projects = [];
  var TOKEN_KEY = 'miskun_main_admin_token';
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch(e) { return ''; } }
  function api(path, options) {
    options = options || {}; options.headers = Object.assign({'Content-Type':'application/json'}, options.headers || {});
    if (token()) options.headers.Authorization = 'Bearer ' + token();
    return fetch('/api' + path, options).then(function(r){ return r.json().catch(function(){return {};}).then(function(j){ if(!r.ok) throw new Error(j.error || 'Server request failed.'); return j; }); });
  }
  function init() {
    var adminPage = /admin\.html$/.test(location.pathname);
    if (adminPage) return api('/admin/projects').then(function(j){ projects=(j.projects||[]).map(normalize); return projects; });
    return api('/projects').then(function(j){ projects=(j.projects||[]).map(normalize); return projects; }).catch(function(){
      return fetch('data/projects.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){projects=(j.projects||j).map(normalize);return projects;}).catch(function(){projects=clone(DEFAULT_PROJECTS).map(normalize);return projects;});
    });
  }
  function add(data) { var p=normalize(Object.assign({},data,{isCore:false})); return api('/admin/projects',{method:'POST',body:JSON.stringify(p)}).then(function(j){projects.push(normalize(j.project));log('created',p.name);return p;}); }
  function update(id,data) { return api('/admin/projects/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify(data)}).then(function(j){var i=projects.findIndex(function(x){return x.id===id;});if(i>=0)projects[i]=normalize(j.project);log('edited',j.project.name);return j.project;}); }
  function remove(id) { return api('/admin/projects/'+encodeURIComponent(id),{method:'DELETE'}).then(function(){var p=projects.find(function(x){return x.id===id;});projects=projects.filter(function(x){return x.id!==id;});if(p)log('deleted',p.name);return true;}); }
  function setPublished(id,state) { return api('/admin/projects/'+encodeURIComponent(id)+'/publish',{method:'PATCH',body:JSON.stringify({published:!!state})}).then(function(){var p=projects.find(function(x){return x.id===id;});if(p){p.published=!!state;log(state?'published':'unpublished',p.name);}return p;}); }
  function reset() { return Promise.reject(new Error('Reset is disabled for the database version. Delete projects individually.')); }
  function exportJSON() { return JSON.stringify({version:1,exportedAt:new Date().toISOString(),projects:projects},null,2); }
  function importJSON() { return Promise.reject(new Error('Import is not enabled in this database version.')); }
  function markExported() {} function isDirty(){return false;}

  /* ---------- Activity log ---------- */
  function getLog() {
    try { var l = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); return Array.isArray(l) ? l : []; }
    catch (e) { return []; }
  }
  function log(action, name) {
    var l = getLog();
    l.unshift({ action: action, name: name, at: Date.now() });
    try { localStorage.setItem(LOG_KEY, JSON.stringify(l.slice(0, 40))); } catch (e) {}
  }
  function clearLog() { try { localStorage.removeItem(LOG_KEY); } catch (e) {} }

  /* ---------- Icons ---------- */
  var ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l4-5 3 3 5-7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3h0a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5h0a1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9v0a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4L10 14"/><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    down: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M4 3h16"/>',
    play: '<path d="M7 4.5v15l13-7.5-13-7.5z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    code: '<path d="M8 8l-5 4 5 4"/><path d="M16 8l5 4-5 4"/><path d="M14 5l-4 14"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 01-.6-8.96A6 6 0 0118 9.5 4.25 4.25 0 0117.5 18H7z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
    bell: '<path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/>'
  };

  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll('i[data-icon]').forEach(function (el) {
      el.outerHTML = icon(el.getAttribute('data-icon'), el.getAttribute('data-class') || '');
    });
  }

  /* ---------- Generated artwork (pure SVG, no screenshots) ---------- */
  var artSeq = 0;
  function artwork(project) {
    var t = THEMES[project.theme] || THEMES.cyan;
    var id = 'art' + (++artSeq);
    var initials = esc(project.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || 'M');
    return '' +
      '<svg class="art" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(project.name) + ' cover">' +
      '<defs>' +
        '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1d36"/><stop offset="1" stop-color="#16294a"/></linearGradient>' +
        '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.a + '"/><stop offset="1" stop-color="' + t.b + '"/></linearGradient>' +
        '<radialGradient id="' + id + 'r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + t.a + '" stop-opacity=".55"/><stop offset="1" stop-color="' + t.a + '" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="400" fill="url(#' + id + 'g)"/>' +
      '<circle cx="470" cy="120" r="210" fill="url(#' + id + 'r)"/>' +
      '<circle cx="110" cy="360" r="150" fill="' + t.c + '" opacity=".14"/>' +
      // glass UI mock built from shapes
      '<g transform="translate(120 70)">' +
        '<rect width="400" height="260" rx="22" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.3)"/>' +
        '<rect x="16" y="16" width="86" height="228" rx="14" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)"/>' +
        '<rect x="28" y="34" width="62" height="14" rx="7" fill="url(#' + id + 'l)"/>' +
        '<rect x="28" y="62" width="62" height="10" rx="5" fill="rgba(255,255,255,.2)"/>' +
        '<rect x="28" y="82" width="62" height="10" rx="5" fill="rgba(255,255,255,.14)"/>' +
        '<rect x="28" y="102" width="62" height="10" rx="5" fill="rgba(255,255,255,.14)"/>' +
        '<rect x="118" y="16" width="266" height="26" rx="13" fill="rgba(255,255,255,.1)"/>' +
        '<rect x="118" y="56" width="126" height="92" rx="14" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.16)"/>' +
        '<rect x="258" y="56" width="126" height="92" rx="14" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.16)"/>' +
        '<path d="M130 134 C 150 100, 170 124, 188 100 S 226 92, 232 76" fill="none" stroke="url(#' + id + 'l)" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="272" y="104" width="14" height="30" rx="5" fill="' + t.a + '"/><rect x="294" y="88" width="14" height="46" rx="5" fill="' + t.b + '"/><rect x="316" y="74" width="14" height="60" rx="5" fill="' + t.c + '"/><rect x="338" y="96" width="14" height="38" rx="5" fill="' + t.a + '" opacity=".7"/>' +
        '<rect x="118" y="162" width="266" height="82" rx="14" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.16)"/>' +
        '<circle cx="152" cy="203" r="20" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="7"/><circle cx="152" cy="203" r="20" fill="none" stroke="url(#' + id + 'l)" stroke-width="7" stroke-dasharray="85 126" stroke-linecap="round" transform="rotate(-90 152 203)"/>' +
        '<rect x="188" y="184" width="150" height="10" rx="5" fill="rgba(255,255,255,.22)"/><rect x="188" y="206" width="110" height="10" rx="5" fill="rgba(255,255,255,.14)"/>' +
      '</g>' +
      '<text x="36" y="378" font-family="Orbitron, Inter, sans-serif" font-size="30" font-weight="800" letter-spacing="6" fill="rgba(255,255,255,.88)">' + initials + '</text>' +
      '</svg>';
  }

  /* ---------- Toast ---------- */
  function toast(message, type) {
    var box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    el.innerHTML = '<span class="dot"></span><span>' + esc(message) + '</span>';
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 300); }, 3400);
  }

  function ago(ts) {
    var s = Math.max(1, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'just now';
    var m = Math.round(s / 60); if (m < 60) return m + ' min ago';
    var h = Math.round(m / 60); if (h < 24) return h + ' h ago';
    var d = Math.round(h / 24); return d + ' d ago';
  }

  /* ---------- Public API ---------- */
  window.MK = {
    THEMES: THEMES, STATUSES: STATUSES,
    init: init, api: api, tokenKey: TOKEN_KEY,
    all: function () { return projects.slice(); },
    published: function () { return projects.filter(function (p) { return p.published !== false; }); },
    get: function (id) { return projects.find(function (p) { return p.id === id; }) || null; },
    add: add, update: update, remove: remove, setPublished: setPublished, reset: reset,
    exportJSON: exportJSON, importJSON: importJSON, markExported: markExported, isDirty: isDirty,
    getLog: getLog, clearLog: clearLog,
    esc: esc, safeUrl: safeUrl, host: host, icon: icon, hydrateIcons: hydrateIcons,
    artwork: artwork, toast: toast, ago: ago
  };

  document.addEventListener('DOMContentLoaded', function () { hydrateIcons(); });
})();
