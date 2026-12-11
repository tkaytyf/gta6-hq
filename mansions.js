// Mansion locations v2 (mansion-locations.html): search, district + status filters, sorting, quick picks
// and a visited checklist. The checklist is saved in localStorage on this device only, under gl-mansions-visited-v1.
(function () {
  var KEY = 'gl-mansions-visited-v1';
  var table = document.getElementById('mz-table');
  if (!table) return;
  var body = table.querySelector('tbody');
  var rows = Array.prototype.slice.call(body.querySelectorAll('tr'));
  rows.forEach(function (r, i) { r.dataset.i = i; });
  var data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { data = {}; }
  var $ = function (id) { return document.getElementById(id); };
  var qEl = $('mz-q'), xEl = $('mz-count'), distEl = $('mz-dist'), sortEl = $('mz-sort'), statEl = $('mz-stat');
  var metaEl = $('mz-shown'), doneEl = $('mz-done'), emptyEl = $('mz-empty'), saveEl = $('mz-save');
  var f = { d: 'all', q: '' };
  var SRANK = { two: 0, single: 1, disputed: 2 };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function progress() {
    var n = rows.filter(function (r) { return data[r.dataset.id]; }).length;
    if (doneEl) doneEl.textContent = n + ' / ' + rows.length;
  }
  function norm(s) { return (s || '').toLowerCase().replace(/[’']/g, ''); }
  function apply() {
    var shown = 0, q = norm(f.q).trim(), s = statEl.value;
    rows.forEach(function (r) {
      var ok = (f.d === 'all' || r.dataset.d === f.d) && (s === 'all' || r.dataset.s === s) && (!q || r.dataset.q.indexOf(q) > -1);
      r.hidden = !ok; if (ok) shown++;
    });
    if (metaEl) metaEl.textContent = shown;
    if (xEl) xEl.textContent = shown;
    if (emptyEl) emptyEl.hidden = shown > 0;
    table.hidden = shown === 0;
  }
  function sortRows() {
    var k = sortEl.value;
    var list = rows.slice();
    var name = function (r) { return r.dataset.n; };
    list.sort(function (a, b) {
      var d = 0;
      if (k === 'verified') d = SRANK[a.dataset.s] - SRANK[b.dataset.s];
      else if (k === 'easy') d = a.dataset.e - b.dataset.e;
      else if (k === 'az') d = name(a).localeCompare(name(b));
      else if (k === 'district') d = a.dataset.o - b.dataset.o;
      return d || (a.dataset.i - b.dataset.i);
    });
    list.forEach(function (r) { body.appendChild(r); });
    Array.prototype.forEach.call(table.querySelectorAll('thead th[data-sort]'), function (th) {
      if (th.dataset.sort === k) th.setAttribute('aria-sort', 'ascending'); else th.removeAttribute('aria-sort');
    });
  }
  rows.forEach(function (r) {
    var c = r.querySelector('input[data-ck]');
    c.checked = !!data[r.dataset.id];
    r.classList.toggle('is-done', c.checked);
    c.addEventListener('change', function () {
      if (c.checked) data[r.dataset.id] = true; else delete data[r.dataset.id];
      r.classList.toggle('is-done', c.checked); save(); progress();
    });
  });
  distEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-v]'); if (!b) return;
    f.d = b.dataset.v;
    Array.prototype.forEach.call(distEl.querySelectorAll('button'), function (x) {
      var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    apply();
  });
  qEl.addEventListener('input', function () { f.q = qEl.value; apply(); });
  sortEl.addEventListener('change', sortRows);
  statEl.addEventListener('change', apply);
  Array.prototype.forEach.call(table.querySelectorAll('thead th[data-sort] button'), function (b) {
    b.addEventListener('click', function () { sortEl.value = b.parentNode.dataset.sort; sortRows(); });
  });
  function resetFilters() {
    f.d = 'all'; f.q = ''; qEl.value = ''; statEl.value = 'all';
    Array.prototype.forEach.call(distEl.querySelectorAll('button'), function (x) {
      var on = x.dataset.v === 'all'; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    apply();
  }
  var rs = $('mz-reset');
  if (rs) rs.addEventListener('click', function () {
    data = {}; rows.forEach(function (r) { r.querySelector('input[data-ck]').checked = false; r.classList.remove('is-done'); });
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (saveEl) saveEl.textContent = 'Checklist cleared.'; progress();
  });
  // quick picks jump to a row (clearing filters first so it is visible)
  Array.prototype.forEach.call(document.querySelectorAll('.mz-pick a[data-go]'), function (a) {
    a.addEventListener('click', function (ev) {
      var r = document.getElementById(a.dataset.go); if (!r) return;
      ev.preventDefault(); resetFilters();
      history.replaceState(null, '', '#' + r.id);
      r.scrollIntoView({ block: 'center', behavior: 'smooth' });
      r.style.outline = '1px solid #d8b878'; setTimeout(function () { r.style.outline = ''; }, 1800);
    });
  });
  // phones: clamp long detail text, tap to expand
  function clamp() {
    var mobile = window.matchMedia('(max-width:760px)').matches;
    Array.prototype.forEach.call(table.querySelectorAll('.mz-det'), function (d) {
      var btn = d.nextElementSibling, open = d.classList.contains('open'), over = false;
      d.classList.remove('clip');
      if (mobile) {
        d.classList.add('clip');
        over = open || d.scrollHeight > d.clientHeight + 2;
        if (!over) d.classList.remove('clip');
      }
      if (btn) btn.classList.toggle('show', mobile && over);
    });
  }
  Array.prototype.forEach.call(table.querySelectorAll('.mz-more'), function (b) {
    b.addEventListener('click', function () {
      var d = b.previousElementSibling, open = d.classList.toggle('open');
      b.textContent = open ? 'Less' : 'More'; b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  window.addEventListener('resize', clamp);
  progress(); sortRows(); apply(); clamp();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(clamp);
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t && t.closest('table') === table) setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 60); }
})();
