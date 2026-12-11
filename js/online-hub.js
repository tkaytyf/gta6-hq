// GTA 6 Online Launch Readiness Hub (online-hub.html).
// Runs in your browser. Checklist progress is saved on this device only under localStorage key gl-online-hub-v1 (documented in privacy.html).
// Launch status is "TBA (Official Status)" until Rockstar announces a date. To turn the countdown on, set data-launch on #oh-cd to that official ISO date.
(function () {
  'use strict';
  var KEY = 'gl-online-hub-v1';
  var root = document.getElementById('oh-app');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var boxes = [].slice.call(root.querySelectorAll('.oh-item input[data-id]'));
  var state = {};
  try { state = (JSON.parse(localStorage.getItem(KEY)) || {}).done || {}; } catch (e) { state = {}; }
  var canSave = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ done: state })); canSave = true; } catch (e) { canSave = false; }
    $('oh-save').textContent = canSave ? 'Saved on this device only.' : 'Could not save here. Progress lasts until you leave.';
  }
  function render() {
    var done = 0;
    boxes.forEach(function (b) { b.checked = !!state[b.getAttribute('data-id')]; if (b.checked) done++; });
    [].forEach.call(root.querySelectorAll('.oh-grp'), function (g) {
      var all = g.querySelectorAll('input[data-id]'), n = 0;
      [].forEach.call(all, function (b) { if (b.checked) n++; });
      g.querySelector('[data-gc]').textContent = n;
      g.querySelector('[data-gb]').style.width = (all.length ? Math.round(n / all.length * 100) : 0) + '%';
    });
    var pct = boxes.length ? Math.round(done / boxes.length * 100) : 0;
    $('oh-kp').textContent = pct + '%';
    $('oh-kp-b').style.width = pct + '%';
    $('oh-kp-s').textContent = done + ' of ' + boxes.length + ' steps done';
  }
  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var id = b.getAttribute('data-id');
      if (b.checked) state[id] = 1; else delete state[id];
      save(); render();
    });
  });
  $('oh-reset').addEventListener('click', function () {
    if (Object.keys(state).length && !window.confirm('Clear your Day-1 checklist progress?')) return;
    state = {}; save(); render();
  });

  // Tracker filter + live counts
  var cards = [].slice.call(root.querySelectorAll('.oh-t'));
  var count = function (s) { return cards.filter(function (c) { return c.getAttribute('data-s') === s; }).length; };
  $('oh-kc-s').textContent = count('confirmed') + ' confirmed facts · ' + count('reported') + ' reported · ' + count('unverified') + ' unverified';
  var pills = [].slice.call($('oh-filter').querySelectorAll('button'));
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      var v = p.getAttribute('data-v'), shown = 0;
      pills.forEach(function (q) { q.setAttribute('aria-pressed', q === p ? 'true' : 'false'); });
      cards.forEach(function (c) { var ok = v === 'all' || c.getAttribute('data-s') === v; c.hidden = !ok; if (ok) shown++; });
      $('oh-empty').hidden = shown > 0;
    });
  });

  // Section tabs: mark the tab for the section in view
  var tabs = [].slice.call(root.querySelectorAll('.oh-tabs a'));
  function mark(id) {
    tabs.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  tabs.forEach(function (a) { a.addEventListener('click', function () { mark(a.getAttribute('href').slice(1)); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    ['prep', 'tracker', 'tools', 'sources'].forEach(function (id) { var el = $(id); if (el) io.observe(el); });
  }

  // Countdown: only runs if an official date is set
  var cd = $('oh-cd');
  var launch = cd ? Date.parse(cd.getAttribute('data-launch') || '') : NaN;
  if (cd && !isNaN(launch)) {
    var tick = function () {
      var ms = launch - Date.now();
      if (ms <= 0) { cd.textContent = 'Live'; return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      cd.textContent = d + 'd ' + h + 'h ' + m + 'm';
      setTimeout(tick, 30000);
    };
    tick();
  }
  render();
})();
