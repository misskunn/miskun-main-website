/* MISKUN — MAIN WEBSITE · project details page */
(function () {
  'use strict';
  var root = document.getElementById('detail-root');
  var params = new URLSearchParams(location.search);
  var id = params.get('id');
  var preview = params.get('preview') === '1';   // used by the admin dashboard to preview drafts

  // mobile menu
  var nav = document.getElementById('nav'), btn = document.getElementById('nav-toggle');
  btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) nav.classList.remove('open'); });

  function pill(status) {
    var cls = status === 'LIVE PRODUCTION' ? 'green' : status === 'IN DEVELOPMENT' ? 'orange' : 'gray';
    return '<span class="pill ' + cls + '">' + MK.esc(status) + '</span>';
  }

  function notFound() {
    document.title = 'Project not found — MISKUN';
    root.innerHTML = '<div class="glass empty" style="margin-top:60px"><h3>Project not found</h3><p style="margin-bottom:22px">This project does not exist or is not published yet.</p><a class="btn btn-primary" href="index.html#projects">' + MK.icon('back') + ' Back to projects</a></div>';
  }

  function show(p) {
    document.title = p.name + ' — MISKUN';
    var live = MK.safeUrl(p.liveUrl);
    var hasLive = live !== '#';
    var features = p.features.map(function (f) {
      return '<li><span class="tick">' + MK.icon('check') + '</span><span>' + MK.esc(f) + '</span></li>';
    }).join('');
    var tech = p.technologies.map(function (t) { return '<span class="chip">' + MK.esc(t) + '</span>'; }).join('');

    root.innerHTML = '' +
      '<div class="crumbs"><a href="index.html">Home</a><span>/</span><a href="index.html#projects">Projects</a><span>/</span><span style="color:#fff">' + MK.esc(p.name) + '</span></div>' +
      (preview && !p.published ? '<div class="glass-soft" style="padding:12px 18px;margin-bottom:18px;color:#ffc46e">Draft preview — this project is not visible to visitors until you publish it.</div>' : '') +
      '<section class="glass detail-hero">' +
        '<div class="detail-art">' + MK.artwork(p) + '</div>' +
        '<div class="detail-intro">' +
          '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">' + pill(p.status) + '<span class="card-cat">' + MK.esc(p.category) + '</span></div>' +
          '<h1>' + MK.esc(p.name) + '</h1>' +
          '<p>' + MK.esc(p.summary) + '</p>' +
          '<div class="cta-row" style="margin-top:6px">' +
            (hasLive ? '<a class="btn btn-primary" id="visit-live" href="' + MK.esc(live) + '" target="_blank" rel="noopener noreferrer">Visit Live Website ' + MK.icon('external') + '</a>' : '') +
            '<a class="btn" href="index.html#projects">' + MK.icon('back') + ' Back to projects</a>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="detail-grid">' +
        '<div>' +
          '<section class="glass panel"><h2>Overview</h2><p>' + MK.esc(p.description) + '</p></section>' +
          (p.purpose ? '<section class="glass panel"><h2>Purpose</h2><p>' + MK.esc(p.purpose) + '</p></section>' : '') +
          (features ? '<section class="glass panel"><h2>Key features</h2><ul class="features">' + features + '</ul></section>' : '') +
        '</div>' +
        '<aside class="sticky-side">' +
          (hasLive ? '<div class="glass visit-box"><p>See this project running in production.</p><a class="btn btn-primary" href="' + MK.esc(live) + '" target="_blank" rel="noopener noreferrer">Open ' + MK.esc(MK.host(live)) + ' ' + MK.icon('external') + '</a></div>' : '') +
          (tech ? '<section class="glass panel"><h2>Technologies</h2><div class="chips">' + tech + '</div></section>' : '') +
          '<section class="glass panel facts"><h2>Project facts</h2><dl>' +
            '<div><dt>Status</dt><dd>' + MK.esc(p.status) + '</dd></div>' +
            '<div><dt>Category</dt><dd>' + MK.esc(p.category) + '</dd></div>' +
            (p.devInfo ? '<div><dt>Development info</dt><dd>' + MK.esc(p.devInfo) + '</dd></div>' : '') +
            (hasLive ? '<div><dt>Website</dt><dd>' + MK.esc(MK.host(live)) + '</dd></div>' : '') +
          '</dl></section>' +
        '</aside>' +
      '</div>';
    window.scrollTo(0, 0);
  }

  MK.init().then(function () {
    var p = id ? MK.get(id) : null;
    if (!p || (!p.published && !preview)) return notFound();
    show(p);
  });
})();
