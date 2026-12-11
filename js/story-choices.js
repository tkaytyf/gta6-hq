// GTA 6 Story Choices & Endings Guide (story-choices.html): spoiler shield, spoiler modes, filters and a checklist.
// Everything is saved in localStorage on this device only, under gl-story-choices-v1
// as {m: mode ('safe'|'early'|'all'), r: {cardId: 1 revealed | 0 hidden}, d: {cardId: true ticked}}.
(function () {
  var KEY = 'gl-story-choices-v1';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
  if (!cards.length) return;
  var state = { m: 'safe', r: {}, d: {} };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    if (s.m === 'safe' || s.m === 'early' || s.m === 'all') state.m = s.m;
    if (s.r && typeof s.r === 'object') state.r = s.r;
    if (s.d && typeof s.d === 'object') state.d = s.d;
  } catch (e) {}
  var saveEl = document.getElementById('sc-save');
  var nEl = document.getElementById('sc-n'), barEl = document.getElementById('sc-bar');
  var rnEl = document.getElementById('sc-rn'), descEl = document.getElementById('sc-mdesc');
  var countEl = document.getElementById('sc-count'), emptyEl = document.getElementById('sc-empty'), gridEl = document.getElementById('sc-grid');
  var DESC = {
    safe: 'Safe Mode: every choice and ending stays blurred behind a shield. Reveal one card at a time.',
    early: 'Show Early Story: Chapter 1 and 2 cards are open. Chapter 3 to 5 choices, every ending and the rumors stay locked.',
    all: 'Reveal All: everything is open, including every ending. Pick Safe Mode to lock it again.'
  };
  var f = { ch: 'all', t: 'all' };
  var tracked = cards.filter(function (c) { return c.querySelector('input[data-ck]'); });

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function isOpen(c) {
    var v = state.r[c.dataset.id];
    if (v === 1) return true;
    if (v === 0) return false;
    if (state.m === 'all') return true;
    if (state.m === 'early') return c.dataset.ch === '1' || c.dataset.ch === '2';
    return false;
  }
  function render() {
    var open = 0;
    cards.forEach(function (c) {
      var o = isOpen(c); if (o) open++;
      c.classList.toggle('is-open', o);
      var body = c.querySelector('.sc-body'), sh = c.querySelector('.sc-shield');
      if (body) { body.setAttribute('aria-hidden', o ? 'false' : 'true'); if ('inert' in body) body.inert = !o; }
      if (sh) sh.hidden = o;
    });
    if (rnEl) rnEl.textContent = open;
    Array.prototype.forEach.call(document.querySelectorAll('#sc-seg button'), function (b) {
      var on = b.dataset.mode === state.m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (descEl) descEl.textContent = DESC[state.m];
  }
  function progress() {
    var done = tracked.filter(function (c) { return state.d[c.dataset.id]; }).length;
    if (nEl) nEl.textContent = done + ' / ' + tracked.length;
    if (barEl) barEl.style.width = Math.round(done / tracked.length * 100) + '%';
  }
  function applyFilter() {
    var shown = 0;
    cards.forEach(function (c) {
      if (!gridEl || c.parentNode !== gridEl) return;
      var ok = (f.ch === 'all' || c.dataset.ch === f.ch) && (f.t === 'all' || (' ' + c.dataset.t + ' ').indexOf(' ' + f.t + ' ') > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    var total = gridEl ? gridEl.children.length : 0;
    if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + total;
    if (emptyEl) emptyEl.hidden = shown > 0;
    if (gridEl) gridEl.hidden = shown === 0;
  }
  tracked.forEach(function (c) {
    var box = c.querySelector('input[data-ck]');
    box.checked = !!state.d[c.dataset.id];
    c.classList.toggle('is-done', box.checked);
    box.addEventListener('change', function () {
      if (box.checked) state.d[c.dataset.id] = true; else delete state.d[c.dataset.id];
      c.classList.toggle('is-done', box.checked); save(); progress();
    });
  });
  cards.forEach(function (c) {
    var rv = c.querySelector('[data-reveal]'), hd = c.querySelector('[data-hide]');
    if (rv) rv.addEventListener('click', function () {
      state.r[c.dataset.id] = 1; save(); render();
      if (hd) hd.focus({ preventScroll: true });
    });
    if (hd) hd.addEventListener('click', function () {
      state.r[c.dataset.id] = 0; save(); render();
      if (rv) rv.focus({ preventScroll: true });
    });
  });
  var seg = document.getElementById('sc-seg');
  if (seg) seg.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-mode]'); if (!b) return;
    state.m = b.dataset.mode; state.r = {}; save(); render();
  });
  function wire(id, key) {
    var g = document.getElementById(id); if (!g) return;
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-v]'); if (!b) return;
      f[key] = b.dataset.v;
      Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) {
        var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      applyFilter();
    });
  }
  wire('sc-chap', 'ch'); wire('sc-type', 't');
  var rs = document.getElementById('sc-reset');
  if (rs) rs.addEventListener('click', function () {
    state = { m: 'safe', r: {}, d: {} };
    tracked.forEach(function (c) { c.querySelector('input[data-ck]').checked = false; c.classList.remove('is-done'); });
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (saveEl) saveEl.textContent = 'Everything re-locked and the checklist cleared.';
    render(); progress();
  });
  render(); progress(); applyFilter();
})();
