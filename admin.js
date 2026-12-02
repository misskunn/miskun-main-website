/* MISKUN — MAIN WEBSITE · admin dashboard */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var VIEWS = { dashboard: ['Hi, MISKUN Admin 👋', 'Welcome to your workspace'], projects: ['Projects', 'Add, edit, publish and delete your projects'],
                messages: ['Messages', 'Private messages sent by website visitors'], analytics: ['Analytics', 'Insights calculated from your portfolio'], settings: ['Settings', 'Data, publishing and housekeeping'] };
  var PALETTE = ['#3aa0ff', '#31d17c', '#ffa83a', '#9b7bff', '#35e0ff', '#ff5d6c', '#2fd4c0'];
  var E = MK.esc;

  /* ---------- Small UI helpers ---------- */
  function statusPill(s) { var c = s === 'LIVE PRODUCTION' ? 'green' : s === 'IN DEVELOPMENT' ? 'orange' : 'gray'; return '<span class="pill ' + c + '">' + E(s) + '</span>'; }
  function pubPill(p) { return p.published ? '<span class="pill blue">Published</span>' : '<span class="pill gray">Draft</span>'; }

  function openModal(id) { var m = $(id); m.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
  function closeModal(id) { $(id).classList.add('hidden'); document.body.style.overflow = ''; }

  var confirmCb = null;
  function confirmBox(title, text, okLabel, cb) {
    $('#c-title').textContent = title; $('#c-text').textContent = text; $('#c-ok').textContent = okLabel || 'Confirm';
    confirmCb = cb; openModal('#confirm-modal'); $('#c-cancel').focus();
  }

  /* ---------- Routing ---------- */
  function route() {
    var v = (location.hash || '#dashboard').replace('#', '');
    if (!VIEWS[v]) v = 'dashboard';
    Object.keys(VIEWS).forEach(function (k) { $('#view-' + k).classList.toggle('hidden', k !== v); });
    $$('.side-nav a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-view') === v); });
    $('#page-title').textContent = VIEWS[v][0]; $('#page-sub').textContent = VIEWS[v][1];
    document.title = (v === 'dashboard' ? 'Dashboard' : VIEWS[v][0]) + ' — MISKUN Admin';
    closeSidebar(); renderAll(); window.scrollTo(0, 0);
  }
  function openSidebar() { $('#sidebar').classList.add('open'); $('#scrim').classList.add('show'); }
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); }

  /* ---------- Rendering ---------- */
  function counts() {
    var all = MK.all(), techs = {};
    all.forEach(function (p) { p.technologies.forEach(function (t) { techs[t] = (techs[t] || 0) + 1; }); });
    var pub = all.filter(function (p) { return p.published; }).length;
    return { total: all.length, published: pub, drafts: all.length - pub, techs: techs, techCount: Object.keys(techs).length };
  }

  function statCards(c) {
    var items = [
      ['Total projects', c.total, 'folder', 'c-blue'], ['Published', c.published, 'globe', 'c-green'],
      ['Drafts', c.drafts, 'edit', 'c-orange'], ['Technologies', c.techCount, 'code', 'c-violet']
    ];
    return items.map(function (i) {
      return '<div class="glass sc"><span class="ico ' + i[3] + '">' + MK.icon(i[2]) + '</span><div><small>' + i[0] + '</small><strong>' + i[1] + '</strong></div></div>';
    }).join('');
  }

  function activityHtml(limit) {
    var log = MK.getLog().slice(0, limit);
    if (!log.length) return '<p class="empty-sm">No activity yet. Changes you make will appear here.</p>';
    return log.map(function (l) {
      return '<div class="act"><span class="dot ' + E(l.action) + '"></span><div><span style="text-transform:capitalize">' + E(l.action) + '</span> — <b>' + E(l.name) + '</b><small>' + MK.ago(l.at) + '</small></div></div>';
    }).join('');
  }

  function renderDashboard() {
    var c = counts();
    $('#dash-stats').innerHTML = statCards(c);
    $('#dirty-banner').classList.toggle('hidden', !MK.isDirty());
    var recent = MK.all().slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); }).slice(0, 5);
    $('#dash-recent').innerHTML = recent.length ? recent.map(function (p) {
      return '<div class="mini-row"><div class="thumb">' + MK.artwork(p) + '</div><div class="txt"><b>' + E(p.name) + '</b><small>' + E(p.category) + '</small></div>' + pubPill(p) + '</div>';
    }).join('') : '<p class="empty-sm">No projects yet.</p>';
    $('#dash-activity').innerHTML = activityHtml(6);
  }

  function renderProjects() {
    var q = ($('#p-search').value || '').trim().toLowerCase(), f = $('#p-filter').value;
    var list = MK.all().filter(function (p) {
      if (f === 'published' && !p.published) return false;
      if (f === 'draft' && p.published) return false;
      return !q || [p.name, p.category, p.liveUrl, p.technologies.join(' ')].join(' ').toLowerCase().indexOf(q) > -1;
    });
    var box = $('#project-list');
    if (!list.length) {
      box.innerHTML = '<div class="glass empty"><h3>' + (MK.all().length ? 'No projects match' : 'No projects yet') + '</h3><p>' + (MK.all().length ? 'Try another search or filter.' : 'Click “New project” to add your first one.') + '</p></div>';
      return;
    }
    box.innerHTML = list.map(function (p) {
      var href = 'project.html?id=' + encodeURIComponent(p.id) + '&preview=1';
      return '' +
        '<article class="glass row" data-id="' + E(p.id) + '">' +
          '<div class="thumb">' + MK.artwork(p) + '</div>' +
          '<div class="info"><h3>' + E(p.name) + (p.isCore ? ' <span class="core-tag">CORE</span>' : '') + '</h3><span class="cat">' + E(p.category) + '</span><span class="url">' + E(p.liveUrl) + '</span></div>' +
          '<div class="meta">' + statusPill(p.status) + pubPill(p) + '</div>' +
          '<div class="ctl">' +
            '<label class="switch" title="Publish on website"><input type="checkbox" data-act="publish" ' + (p.published ? 'checked' : '') + ' aria-label="Publish ' + E(p.name) + '"><span class="track"></span><em>' + (p.published ? 'Published' : 'Draft') + '</em></label>' +
            '<a class="icon-btn" href="' + href + '" target="_blank" rel="noopener" title="Preview details page" aria-label="Preview ' + E(p.name) + '">' + MK.icon('eye') + '</a>' +
            '<button class="icon-btn" data-act="edit" title="Edit" aria-label="Edit ' + E(p.name) + '">' + MK.icon('edit') + '</button>' +
            '<button class="icon-btn danger" data-act="delete" ' + (p.isCore ? 'disabled title="The core project cannot be deleted"' : 'title="Delete"') + ' aria-label="Delete ' + E(p.name) + '">' + MK.icon('trash') + '</button>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function barList(map, total) {
    var keys = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).slice(0, 8);
    if (!keys.length) return '<p class="empty-sm">No data yet.</p>';
    return keys.map(function (k) {
      return '<div class="bar-row"><div class="lbl"><b>' + E(k) + '</b><span>' + map[k] + ' of ' + total + '</span></div><div class="bar"><i style="width:' + Math.max(6, Math.round(map[k] / total * 100)) + '%"></i></div></div>';
    }).join('');
  }

  function donut(map, centerLabel) {
    var keys = Object.keys(map).filter(function (k) { return map[k] > 0; });
    var total = keys.reduce(function (s, k) { return s + map[k]; }, 0);
    if (!total) return '<p class="empty-sm">No data yet.</p>';
    var R = 52, C = 2 * Math.PI * R, off = 0, arcs = '';
    keys.forEach(function (k, i) {
      var len = map[k] / total * C;
      arcs += '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + PALETTE[i % PALETTE.length] + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
      off += len;
    });
    var legend = keys.map(function (k, i) { return '<li><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + E(k) + '<b>' + map[k] + '</b></li>'; }).join('');
    return '<div class="donut-wrap"><svg class="donut" viewBox="0 0 140 140" role="img" aria-label="' + E(centerLabel) + ' chart"><circle cx="70" cy="70" r="' + R + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="16"/>' + arcs +
      '<text x="70" y="68" text-anchor="middle" fill="#fff" font-size="26" font-weight="800" font-family="Inter,sans-serif">' + total + '</text><text x="70" y="86" text-anchor="middle" fill="#a9b8d2" font-size="10" letter-spacing="1.5" font-family="Inter,sans-serif">' + E(centerLabel.toUpperCase()) + '</text></svg><ul class="legend">' + legend + '</ul></div>';
  }

  function renderAnalytics() {
    var c = counts(), all = MK.all(), cats = {};
    all.forEach(function (p) { cats[p.category] = (cats[p.category] || 0) + 1; });
    $('#an-stats').innerHTML = statCards(c);
    $('#an-tech').innerHTML = barList(c.techs, Math.max(1, c.total));
    $('#an-cat').innerHTML = donut(cats, 'Projects');
    $('#an-pub').innerHTML = donut({ Published: c.published, Drafts: c.drafts }, 'Projects');
    $('#an-activity').innerHTML = activityHtml(10);
  }

  function renderMessages() {
    var box = $('#messages-list');
    if (!box) return;
    box.innerHTML = '<p class="empty-sm">Loading messages…</p>';
    MK.api('/admin/messages').then(function(data) {
      var items = data.messages || [];
      if (!items.length) { box.innerHTML = '<p class="empty-sm">No messages received yet.</p>'; return; }
      box.innerHTML = items.map(function(m) {
        var date = m.createdAt ? new Date(m.createdAt).toLocaleString() : '';
        return '<article class="glass card" data-message-id="' + E(m.id) + '" style="margin:12px 0;padding:18px">' +
          '<div class="card-head"><h3>' + E(m.name) + '</h3><button class="btn btn-sm btn-danger" data-message-delete>Delete</button></div>' +
          '<p><a href="mailto:' + E(m.email) + '">' + E(m.email) + '</a></p>' +
          '<small class="muted">' + E(date) + '</small><p style="white-space:pre-wrap;margin-top:14px">' + E(m.message) + '</p></article>';
      }).join('');
    }).catch(function(err) { box.innerHTML = '<p class="empty-sm">' + E(err.message) + '</p>'; });
  }

  function renderAll() {
    $('#nav-count').textContent = MK.all().length;
    var v = (location.hash || '#dashboard').replace('#', '');
    if (v === 'projects') renderProjects();
    else if (v === 'messages') renderMessages();
    else if (v === 'analytics') renderAnalytics();
    else if (VIEWS[v] && v !== 'settings') renderDashboard();
    else if (!VIEWS[v]) renderDashboard();
  }

  /* ---------- Project form ---------- */
  function fillSelects() {
    $('#f-status').innerHTML = MK.STATUSES.map(function (s) { return '<option value="' + E(s) + '">' + E(s.charAt(0) + s.slice(1).toLowerCase()) + '</option>'; }).join('');
    $('#f-theme').innerHTML = Object.keys(MK.THEMES).map(function (k) { return '<option value="' + k + '">' + E(MK.THEMES[k].label) + '</option>'; }).join('');
  }

  function openForm(id) {
    var p = id ? MK.get(id) : null, f = $('#project-form');
    f.reset(); $$('.input.bad').forEach(function (e) { e.classList.remove('bad'); });
    $('#form-title').textContent = p ? 'Edit project' : 'New project';
    $('#f-submit').textContent = p ? 'Save changes' : 'Save project';
    $('#f-id').value = p ? p.id : '';
    $('#f-name').value = p ? p.name : '';
    $('#f-category').value = p ? p.category : '';
    $('#f-url').value = p ? p.liveUrl : '';
    $('#f-status').value = p ? p.status : 'LIVE PRODUCTION';
    $('#f-theme').value = p ? p.theme : 'cyan';
    $('#f-summary').value = p ? p.summary : '';
    $('#f-description').value = p ? p.description : '';
    $('#f-purpose').value = p ? p.purpose : '';
    $('#f-features').value = p ? p.features.join('\n') : '';
    $('#f-tech').value = p ? p.technologies.join(', ') : '';
    $('#f-dev').value = p ? p.devInfo : '';
    $('#f-published').checked = p ? p.published : true;
    updatePubLabel();
    openModal('#project-modal'); $('#f-name').focus();
  }
  function updatePubLabel() { $('#f-pub-label').textContent = $('#f-published').checked ? 'Published on website' : 'Saved as draft (hidden)'; }

  function submitForm(e) {
    e.preventDefault();
    var req = ['#f-name', '#f-category', '#f-url', '#f-summary', '#f-description'], bad = null;
    req.forEach(function (s) { var el = $(s), empty = !el.value.trim(); el.classList.toggle('bad', empty); if (empty && !bad) bad = el; });
    if (bad) { MK.toast('Please fill in the highlighted fields.', 'error'); bad.focus(); return; }
    var url = $('#f-url').value.trim();
    if (MK.safeUrl(url) === '#') { $('#f-url').classList.add('bad'); MK.toast('Enter a valid website address starting with https://', 'error'); $('#f-url').focus(); return; }

    var data = {
      name: $('#f-name').value.trim(), category: $('#f-category').value.trim(), liveUrl: MK.safeUrl(url),
      status: $('#f-status').value, theme: $('#f-theme').value, summary: $('#f-summary').value.trim(),
      description: $('#f-description').value.trim(), purpose: $('#f-purpose').value.trim(),
      features: $('#f-features').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),   // one per line — commas inside a feature are kept
      technologies: $('#f-tech').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      devInfo: $('#f-dev').value.trim(), published: $('#f-published').checked
    };
    var id = $('#f-id').value;
    var save = id ? MK.update(id, data) : MK.add(data);
    save.then(function(){ MK.toast(id ? 'Saved “' + data.name + '”.' : (data.published ? '“' + data.name + '” is published.' : '“' + data.name + '” saved as a draft.')); closeModal('#project-modal'); renderAll(); }).catch(function(err){ MK.toast(err.message || 'Could not save project.', 'error'); });
  }

  /* ---------- Export / import ---------- */
  function doExport() {
    var blob = new Blob([MK.exportJSON()], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'projects.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    MK.markExported(); MK.toast('projects.json downloaded. Upload it to the data/ folder of your site.'); renderAll();
  }

  /* ---------- Events ---------- */
  function bind() {
    window.addEventListener('hashchange', route);
    $('#menu-btn').addEventListener('click', openSidebar);
    var logout = $('#logout-btn'); if (logout) logout.addEventListener('click', function(){ localStorage.removeItem(MK.tokenKey); location.href='login.html'; });
    $('#side-close').addEventListener('click', closeSidebar);
    $('#scrim').addEventListener('click', closeSidebar);
    ['#top-new', '#qa-new', '#p-new'].forEach(function (s) { $(s).addEventListener('click', function () { openForm(); }); });
    ['#qa-export', '#banner-export', '#s-export'].forEach(function (s) { $(s).addEventListener('click', doExport); });
    $('#p-search').addEventListener('input', renderProjects);
    $('#p-filter').addEventListener('change', renderProjects);
    $('#project-form').addEventListener('submit', submitForm);
    $('#f-published').addEventListener('change', updatePubLabel);
    $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeModal('#project-modal'); }); });
    $('#project-modal').addEventListener('mousedown', function (e) { if (e.target === this) closeModal('#project-modal'); });
    $('#confirm-modal').addEventListener('mousedown', function (e) { if (e.target === this) { closeModal('#confirm-modal'); confirmCb = null; } });
    $('#c-cancel').addEventListener('click', function () { closeModal('#confirm-modal'); confirmCb = null; });
    $('#c-ok').addEventListener('click', function () { var cb = confirmCb; confirmCb = null; closeModal('#confirm-modal'); if (cb) cb(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#confirm-modal').classList.contains('hidden')) { closeModal('#confirm-modal'); confirmCb = null; }
      else if (!$('#project-modal').classList.contains('hidden')) closeModal('#project-modal');
      else closeSidebar();
    });

    // Project list actions (event delegation)
    $('#project-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]'); if (!btn || btn.type === 'checkbox') return;
      var id = btn.closest('.row').getAttribute('data-id'), act = btn.getAttribute('data-act'), p = MK.get(id);
      if (!p) return;
      if (act === 'edit') openForm(id);
      if (act === 'delete' && !btn.disabled) {
        confirmBox('Delete project?', '“' + p.name + '” will be removed from the dashboard and the website. This cannot be undone.', 'Delete', function () {
          MK.remove(id).then(function(){ MK.toast('Deleted “' + p.name + '”.', 'info'); renderAll(); }).catch(function(err){MK.toast(err.message,'error');});
        });
      }
    });
    $('#project-list').addEventListener('change', function (e) {
      var cb = e.target.closest('[data-act="publish"]'); if (!cb) return;
      var id = cb.closest('.row').getAttribute('data-id'); MK.setPublished(id, cb.checked).then(function(p){ if(p){MK.toast(p.published ? '“' + p.name + '” is now published.' : '“' + p.name + '” moved to drafts.', p.published ? 'success' : 'info');renderAll();}}).catch(function(err){MK.toast(err.message,'error');});
    });

    // Private customer messages
    var refreshMessages = $('#refresh-messages');
    if (refreshMessages) refreshMessages.addEventListener('click', renderMessages);
    var messagesList = $('#messages-list');
    if (messagesList) messagesList.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-message-delete]');
      if (!btn) return;
      var card = btn.closest('[data-message-id]');
      if (!card) return;
      if (!confirm('Delete this customer message?')) return;
      MK.api('/admin/messages/' + encodeURIComponent(card.getAttribute('data-message-id')), {method:'DELETE'})
        .then(renderMessages).catch(function(err){ MK.toast(err.message, 'error'); });
    });

    // Settings
    $('#s-import').addEventListener('click', function () { $('#s-file').click(); });
    $('#s-file').addEventListener('change', function () {
      var file = this.files[0], input = this; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try { MK.importJSON(String(r.result)); MK.toast('Imported ' + MK.all().length + ' project(s).'); renderAll(); }
        catch (err) { MK.toast(err.message || 'Could not read that file.', 'error'); }
        input.value = '';
      };
      r.onerror = function () { MK.toast('Could not read that file.', 'error'); };
      r.readAsText(file);
    });
    $('#s-reset').addEventListener('click', function () {
      MK.toast('Database reset is disabled. Delete projects individually.', 'info');
    });
    $('#s-clearlog').addEventListener('click', function () { MK.clearLog(); MK.toast('Activity log cleared.', 'info'); renderAll(); });
  }

  /* ---------- Start ---------- */
  fillSelects();
  bind();
  if (!localStorage.getItem(MK.tokenKey)) { location.replace('login.html'); } else { MK.init().then(route).catch(function(){ localStorage.removeItem(MK.tokenKey); location.replace('login.html'); }); }
})();
