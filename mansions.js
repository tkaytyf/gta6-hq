// Mansion locations (mansion-locations.html): district/status filter pills and a visited checklist.
// The checklist is saved in localStorage on this device only, under gl-mansions-visited-v1.
(function () {
  var KEY = 'gl-mansions-visited-v1';
  var table = document.getElementById('mn-table');
  if (!table) return;
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
  var data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { data = {}; }
  var saveEl = document.getElementById('mn-save');
  var nEl = document.getElementById('mn-n'), barEl = document.getElementById('mn-bar');
  var countEl = document.getElementById('mn-count'), emptyEl = document.getElementById('mn-empty');
  var f = { d: 'all', s: 'all' };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function progress() {
    var done = rows.filter(function (r) { return data[r.dataset.id]; }).length;
    if (nEl) nEl.textContent = done + ' / ' + rows.length;
    if (barEl) barEl.style.width = Math.round(done / rows.length * 100) + '%';
  }
  function apply() {
    var shown = 0;
    rows.forEach(function (r) {
      var ok = (f.d === 'all' || r.dataset.d === f.d) && (f.s === 'all' || r.dataset.s === f.s);
      r.hidden = !ok; if (ok) shown++;
    });
    if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + rows.length;
    if (emptyEl) emptyEl.hidden = shown > 0;
    table.hidden = shown === 0;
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
  function wire(id, key) {
    var g = document.getElementById(id); if (!g) return;
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-v]'); if (!b) return;
      f[key] = b.dataset.v;
      Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) {
        var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  }
  wire('mn-dist', 'd'); wire('mn-stat', 's');
  var rs = document.getElementById('mn-reset');
  if (rs) rs.addEventListener('click', function () {
    data = {}; rows.forEach(function (r) { r.querySelector('input[data-ck]').checked = false; r.classList.remove('is-done'); });
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (saveEl) saveEl.textContent = 'Checklist cleared.'; progress();
  });
  progress(); apply();
})();
