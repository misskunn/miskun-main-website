/* MISKUN — MAIN WEBSITE · home page logic */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var grid = $('#projects-grid');
  var search = $('#project-search');
  var list = [];

  /* ---------- Projects ---------- */
  function statusPill(status) {
    var cls = status === 'LIVE PRODUCTION' ? 'green' : status === 'IN DEVELOPMENT' ? 'orange' : 'gray';
    return '<span class="pill ' + cls + '">' + MK.esc(status) + '</span>';
  }

  function card(p) {
    var chips = p.technologies.slice(0, 4).map(function (t) { return '<span class="chip">' + MK.esc(t) + '</span>'; }).join('');
    if (p.technologies.length > 4) chips += '<span class="chip">+' + (p.technologies.length - 4) + '</span>';
    var live = MK.safeUrl(p.liveUrl);
    function shot(q){var f=PREVIEWS[q.id];return f?'<img class="shot" src="'+f+'" alt="'+MK.esc(q.name)+' website preview" loading="lazy" decoding="async" onerror="this.remove()">':'';}
    return '' +
      '<article class="glass project-card reveal in">' +
        '<a class="card-art" href="' + MK.esc(live !== '#' ? live : 'project.html?id=' + encodeURIComponent(p.id)) + '"' + (live !== '#' ? ' target="_blank" rel="noopener noreferrer"' : '') + ' aria-label="Open ' + MK.esc(p.name) + '">' + MK.artwork(p) + shot(p) + statusPill(p.status) + '</a>' +
        '<div class="card-body">' +
          '<span class="card-cat">' + MK.esc(p.category) + '</span>' +
          '<h3><a href="' + MK.esc(live !== '#' ? live : 'project.html?id=' + encodeURIComponent(p.id)) + '"' + (live !== '#' ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + MK.esc(p.name) + '</a></h3>' +
          '<p>' + MK.esc(p.summary) + '</p>' +
          '<div class="chips">' + chips + '</div>' +
          '<div class="card-actions">' +
            (live !== '#' ? '<a class="view" href="' + MK.esc(live) + '" target="_blank" rel="noopener noreferrer">Open project ' + MK.icon('arrow') + '</a>' : '<a class="view" href="project.html?id=' + encodeURIComponent(p.id) + '">View details ' + MK.icon('arrow') + '</a>') +
            (live !== '#' ? '<a class="btn btn-sm btn-primary" href="' + MK.esc(live) + '" target="_blank" rel="noopener noreferrer">Live site ' + MK.icon('external') + '</a>' : '') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var q = (search.value || '').trim().toLowerCase();
    var shown = list.filter(function (p) {
      if (!q) return true;
      return [p.name, p.category, p.summary, p.technologies.join(' ')].join(' ').toLowerCase().indexOf(q) > -1;
    });
    grid.classList.toggle('single', shown.length === 1);
    if (!shown.length) {
      grid.innerHTML = '<div class="glass empty"><h3>' + (list.length ? 'No projects match your search' : 'No projects published yet') + '</h3><p>' + (list.length ? 'Try a different keyword.' : 'Check back soon.') + '</p></div>';
      return;
    }
    grid.innerHTML = shown.map(card).join('');
  }

  function stats() {
    var el = $('#stat-count');
    if (el) el.textContent = String(list.length).padStart(2, '0');
    var feat = $('#hero-featured');
    if (feat && list.length) {
      var featuredUrl = MK.safeUrl(list[0].liveUrl);
      feat.setAttribute('href', featuredUrl !== '#' ? featuredUrl : 'project.html?id=' + encodeURIComponent(list[0].id));
      if (featuredUrl !== '#') { feat.setAttribute('target', '_blank'); feat.setAttribute('rel', 'noopener noreferrer'); }
    }
  }

  var PREVIEWS = { 'miskun-electronics': 'miskun-electronics-preview.jpg' };

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $('#nav'), btn = $('#nav-toggle');
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Highlight the section being read
    var links = {}; nav.querySelectorAll('[data-spy]').forEach(function (a) { links[a.getAttribute('data-spy')] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === e.target.id); });
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) io.observe(s); });
    }
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Start ---------- */
  initNav();
  initReveal();
  search.addEventListener('input', render);
  MK.init().then(function () {
    list = MK.published();
    stats();
    render();
  });
})();
