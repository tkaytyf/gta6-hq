// Server status & error-code fixes (server-status.html): error directory search + platform filter, and the 5-step connection checklist.
// The checklist is saved in localStorage on this device only, under gl-status-check-v1. Nothing is sent anywhere.
(function () {
  'use strict';
  var KEY = 'gl-status-check-v1';

  /* ---------- 5-step troubleshooter ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.ss-step'));
  if (steps.length) {
    var data = {};
    try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { data = {}; }
    var saveEl = document.getElementById('ss-save');
    var nEl = document.getElementById('ss-n'), barEl = document.getElementById('ss-bar');
    var resEl = document.getElementById('ss-result');
    var save = function () {
      try { localStorage.setItem(KEY, JSON.stringify(data)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
      catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
    };
    var progress = function () {
      var done = steps.filter(function (s) { return data[s.dataset.id]; }).length;
      if (nEl) nEl.textContent = done + ' / ' + steps.length;
      if (barEl) barEl.style.width = Math.round(done / steps.length * 100) + '%';
      if (resEl) {
        if (done === steps.length) resEl.innerHTML = '<b>All 5 steps done and it still fails?</b> Write down the exact code and where it happens, then contact PlayStation, Xbox or Rockstar Support from the links in the &ldquo;Official status pages&rdquo; section. Search the code below first.';
        else if (done === 0) resEl.innerHTML = 'Tick each step as you finish it. Test the game after every step, because most problems stop early.';
        else resEl.innerHTML = '<b>' + (steps.length - done) + ' step' + (steps.length - done === 1 ? '' : 's') + ' to go.</b> Test the game now. If it works, you can stop here.';
      }
    };
    steps.forEach(function (s) {
      var cb = s.querySelector('input');
      var on = !!data[s.dataset.id];
      cb.checked = on; s.classList.toggle('is-done', on);
      cb.addEventListener('change', function () {
        if (cb.checked) data[s.dataset.id] = 1; else delete data[s.dataset.id];
        s.classList.toggle('is-done', cb.checked); save(); progress();
      });
    });
    var reset = document.getElementById('ss-reset');
    if (reset) reset.addEventListener('click', function () {
      data = {}; steps.forEach(function (s) { s.querySelector('input').checked = false; s.classList.remove('is-done'); });
      try { localStorage.removeItem(KEY); } catch (e) {}
      if (saveEl) saveEl.textContent = 'Checklist cleared.'; progress();
    });
    progress();
  }

  /* ---------- error directory ---------- */
  var list = document.getElementById('ss-list');
  if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll(':scope > li'));
  var input = document.getElementById('ss-q');
  var countEl = document.getElementById('ss-count'), emptyEl = document.getElementById('ss-empty');
  var pills = Array.prototype.slice.call(document.querySelectorAll('#ss-plat button'));
  var plat = 'all';
  var norm = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, ''); };
  var hay = items.map(function (li) { var t = li.textContent + ' ' + (li.dataset.k || ''); return { plain: t.toLowerCase(), flat: norm(t) }; });

  var apply = function () {
    var q = input ? input.value.trim().toLowerCase() : '';
    var toks = q ? q.split(/\s+/) : [];
    var shown = 0;
    items.forEach(function (li, i) {
      var okP = plat === 'all' || (' ' + li.dataset.p + ' ').indexOf(' ' + plat + ' ') > -1;
      var okQ = toks.every(function (t) { var n = norm(t); return hay[i].plain.indexOf(t) > -1 || (n.length > 2 && hay[i].flat.indexOf(n) > -1); });
      var ok = okP && okQ; li.hidden = !ok; if (ok) shown++;
    });
    if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + items.length + ' fixes';
    if (emptyEl) emptyEl.hidden = shown !== 0;
    pills.forEach(function (b) {
      var p = b.dataset.v;
      var n = items.filter(function (li) { return p === 'all' || (' ' + li.dataset.p + ' ').indexOf(' ' + p + ' ') > -1; }).length;
      var sm = b.querySelector('small'); if (sm) sm.textContent = n;
    });
  };
  pills.forEach(function (b) {
    b.addEventListener('click', function () {
      plat = b.dataset.v;
      pills.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      apply();
    });
  });
  if (input) input.addEventListener('input', apply);
  var m = /[?&]q=([^&#]*)/.exec(location.search);
  if (m && input) {
    try { input.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { input.value = m[1]; }
    apply();
    var open = items.filter(function (li) { return !li.hidden; });
    if (open.length === 1) { var d = open[0].querySelector('details'); if (d) d.open = true; }
  } else apply();
})();
