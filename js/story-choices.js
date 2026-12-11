// Story Choice & Ending Planner (story-choices.html): spoiler shield, filters, search and a checklist.
// Everything is saved in localStorage on this device only, under gl-story-choices-v1
// as {m: 'safe' (shield on) | 'all' (shield off), r: {cardId: 1 revealed}, d: {cardId: true ticked}}.
(function () {
  var KEY = 'gl-story-choices-v1';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.sq-card'));
  if (!cards.length) return;
  var $ = function (id) { return document.getElementById(id); };
  var state = { m: 'safe', r: {}, d: {} };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    if (s.m === 'all') state.m = 'all';
    if (s.r && typeof s.r === 'object') Object.keys(s.r).forEach(function (k) { if (s.r[k] === 1) state.r[k] = 1; });
    if (s.d && typeof s.d === 'object') state.d = s.d;
  } catch (e) {}
  var els = {
    chap: $('sq-chap'), miss: $('sq-miss'), q: $('sq-q'), sw: $('sq-shield-btn'), swt: $('sq-sw-t'),
    count: $('sq-count'), save: $('sq-save'), rev: $('sq-revshown'), lock: $('sq-lock'), clear: $('sq-clear'),
    kShield: $('sq-k-shield'), kRev: $('sq-k-rev'), kCh: $('sq-k-ch'), kEn: $('sq-k-en'), work: $('sq-work'), tabs: $('sq-tabs')
  };
  var panels = {
    choices: { list: $('sq-l-choices'), empty: $('sq-e-choices'), n: $('sq-c-choices') },
    end: { list: $('sq-l-end'), empty: $('sq-e-end'), n: $('sq-c-end') }
  };
  var choiceCards = cards.filter(function (c) { return c.classList.contains('sq-choice'); });
  var endCards = cards.filter(function (c) { return c.classList.contains('sq-ending'); });
  var timers = {};
  var visible = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); if (els.save) els.save.textContent = 'Saved on this device only'; }
    catch (e) { if (els.save) els.save.textContent = 'Could not save here (private mode?)'; }
  }
  function isOpen(c) { return state.m === 'all' || state.r[c.dataset.id] === 1; }
  function arm(btn, label, key, fn) {
    // two-step confirm: first tap arms the button for 4 seconds, second tap runs it
    if (btn.classList.contains('is-arm')) { disarm(btn, key); fn(); return; }
    var t = btn === els.sw ? els.swt : btn;
    btn.dataset.label = t.textContent;
    btn.classList.add('is-arm'); t.textContent = label;
    clearTimeout(timers[key]); timers[key] = setTimeout(function () { disarm(btn, key); }, 4000);
  }
  function disarm(btn, key) {
    clearTimeout(timers[key]);
    if (!btn.classList.contains('is-arm')) return;
    btn.classList.remove('is-arm');
    if (btn === els.sw) renderShield(); else if (btn.dataset.label) btn.textContent = btn.dataset.label;
  }

  function matches(c) {
    var ch = els.chap.value, ms = els.miss.value, q = (els.q.value || '').trim().toLowerCase();
    if (ch !== 'all' && c.dataset.ch !== ch) return false;
    var t = ' ' + c.dataset.t + ' ';
    if (ms === 'missable' && t.indexOf(' missable ') < 0) return false;
    if (ms === 'trophy' && c.dataset.tr !== '1') return false;
    if (q) {
      // while a card is locked, only its public label and mission or ending name are searched, never the outcome text
      var hay = isOpen(c) ? c.dataset.all + ' ' + c.dataset.pub : c.dataset.pub;
      var parts = q.split(/\s+/);
      for (var i = 0; i < parts.length; i++) if (hay.indexOf(parts[i]) < 0) return false;
    }
    return true;
  }
  function renderShield() {
    var on = state.m !== 'all';
    els.sw.setAttribute('aria-checked', on ? 'true' : 'false');
    if (!els.sw.classList.contains('is-arm')) els.swt.textContent = 'Spoiler Shield: ' + (on ? 'ON' : 'OFF');
    els.kShield.textContent = on ? 'ON' : 'OFF';
    els.kShield.className = 'sq-v ' + (on ? 'is-on' : 'is-off');
  }
  function renderCards() {
    var open = 0;
    cards.forEach(function (c) {
      var o = isOpen(c); if (o) open++;
      c.classList.toggle('is-open', o);
      var body = c.querySelector('.sq-body'), sh = c.querySelector('.sq-shield'), hb = c.querySelector('.sq-hide');
      if (body) { body.setAttribute('aria-hidden', o ? 'false' : 'true'); if ('inert' in body) body.inert = !o; }
      if (sh) sh.hidden = o;
      // "Hide again" only helps for a single card revealed on its own; with the shield off use the master toggle
      if (hb) hb.hidden = !(o && state.m !== 'all');
    });
    els.kRev.textContent = open + ' of ' + cards.length + ' cards revealed';
    renderShield();
  }
  function progress() {
    var dc = choiceCards.filter(function (c) { return state.d[c.dataset.id]; }).length;
    var de = endCards.filter(function (c) { return state.d[c.dataset.id]; }).length;
    els.kCh.textContent = dc + ' / ' + choiceCards.length;
    els.kEn.textContent = de + ' / ' + endCards.length;
  }
  function applyFilter() {
    var shown = { choices: 0, end: 0 };
    visible = [];
    cards.forEach(function (c) {
      var ok = matches(c); c.hidden = !ok;
      if (ok) { visible.push(c); shown[c.classList.contains('sq-choice') ? 'choices' : 'end']++; }
    });
    ['choices', 'end'].forEach(function (k) {
      var p = panels[k], tot = k === 'choices' ? choiceCards.length : cards.length - choiceCards.length;
      p.n.textContent = shown[k] === tot ? String(tot) : shown[k] + ' of ' + tot;
      p.empty.hidden = shown[k] > 0; p.list.hidden = shown[k] === 0;
    });
    els.count.textContent = 'Showing ' + visible.length + ' of ' + cards.length;
    updateReveal();
    // mobile: keep the visible tab useful
    var cur = els.work.dataset.tab || 'choices', ch = els.chap.value;
    if (ch === 'end' && cur !== 'end') setTab('end');
    else if (ch !== 'all' && ch !== 'end' && cur !== 'choices') setTab('choices');
    else if (shown[cur === 'end' ? 'end' : 'choices'] === 0 && shown[cur === 'end' ? 'choices' : 'end'] > 0) setTab(cur === 'end' ? 'choices' : 'end');
  }
  function revealable() {
    var inRules = els.chap.value === 'end';
    return visible.filter(function (c) { return !isOpen(c) && (inRules || c.dataset.ch !== 'end'); });
  }
  function updateReveal() {
    var n = revealable().length;
    els.rev.disabled = n === 0 || state.m === 'all';
    if (!els.rev.classList.contains('is-arm')) els.rev.textContent = 'Reveal shown';
  }
  function setTab(t) {
    els.work.dataset.tab = t;
    Array.prototype.forEach.call(els.tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); });
  }
  function renderAll() { renderCards(); progress(); applyFilter(); }

  // checklist
  cards.forEach(function (c) {
    var box = c.querySelector('input[data-ck]'); if (!box) return;
    box.checked = !!state.d[c.dataset.id];
    c.classList.toggle('is-done', box.checked);
    box.addEventListener('change', function () {
      if (box.checked) state.d[c.dataset.id] = true; else delete state.d[c.dataset.id];
      c.classList.toggle('is-done', box.checked); save(); progress();
    });
  });
  // reveal / hide single cards
  cards.forEach(function (c) {
    var sh = c.querySelector('.sq-shield'), hb = c.querySelector('.sq-hide');
    if (sh) sh.addEventListener('click', function () {
      state.r[c.dataset.id] = 1; save(); renderCards(); applyFilter();
      if (hb) hb.focus();
    });
    if (hb) hb.addEventListener('click', function () {
      delete state.r[c.dataset.id]; save(); renderCards(); applyFilter();
      if (sh) sh.focus();
    });
  });
  // master toggle: turning the shield off needs a second tap
  els.sw.addEventListener('click', function () {
    if (state.m === 'all') { state.m = 'safe'; save(); renderAll(); return; }
    arm(els.sw, 'Tap again: reveal everything', 'sw', function () { state.m = 'all'; save(); renderAll(); });
  });
  els.rev.addEventListener('click', function () {
    var n = revealable().length; if (!n) return;
    arm(els.rev, 'Reveal ' + n + '? Tap again', 'rev', function () {
      revealable().forEach(function (c) { state.r[c.dataset.id] = 1; });
      save(); renderAll();
    });
  });
  els.lock.addEventListener('click', function () { state.m = 'safe'; state.r = {}; save(); renderAll(); });
  els.clear.addEventListener('click', function () {
    arm(els.clear, 'Clear ticks? Tap again', 'clr', function () {
      state.d = {}; save();
      cards.forEach(function (c) { var b = c.querySelector('input[data-ck]'); if (b) { b.checked = false; c.classList.remove('is-done'); } });
      progress();
    });
  });
  [els.chap, els.miss].forEach(function (e) { e.addEventListener('change', function () { disarm(els.rev, 'rev'); applyFilter(); }); });
  els.q.addEventListener('input', function () { disarm(els.rev, 'rev'); applyFilter(); });
  els.tabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });
  function hashTab() { var h = location.hash; if (h === '#endings') setTab('end'); else if (h === '#choices') setTab('choices'); }
  window.addEventListener('hashchange', hashTab);

  setTab('choices'); hashTab();
  renderAll();
})();
