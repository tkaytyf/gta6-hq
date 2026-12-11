// GTA 6 Cheat Codes v2 (cheat-codes.html): platform switcher, live search, category filter,
// pinned cheats and one-tap Copy. Pins are saved in localStorage on this device only, key gl-cheats-favs-v1.
(function () {
  var KEY = 'gl-cheats-favs-v1';
  var list = document.getElementById('cz-list');
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.cz-card'));
  var TOTAL = cards.filter(function (c) { return c.dataset.cat !== 'myth'; }).length;
  var NAMES = { U: 'Up', D: 'Down', L: 'Left', R: 'Right' };
  var ARR = { U: '\u2191', D: '\u2193', L: '\u2190', R: '\u2192' };
  var st = { plat: 'ps5', cat: 'all', q: '' };
  var pins = [];
  try { pins = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(pins)) pins = []; } catch (e) { pins = []; }
  var qEl = document.getElementById('cz-q'), xEl = document.getElementById('cz-xq'), countEl = document.getElementById('cz-count');
  var emptyEl = document.getElementById('cz-empty'), pnEl = document.getElementById('cz-pn'), entryEl = document.getElementById('cz-entry');

  function dp(c) { return '<span class="kb dp">' + ARR[c] + '</span>'; }
  function sh(a, b, cls) { return '<span class="kb sh ' + cls + '">' + a + '</span><span class="kb then">+</span><span class="kb sh ' + cls + '">' + b + '</span>'; }
  function renderEntry() {
    var h;
    if (st.plat === 'phone') h = '<span>No cheat phone numbers exist. Open the in-game phone:</span>' + dp('U') + '<span class="kb then">hold</span>' + sh('L1', 'R1', 'ps') + '<span class="kb then">/</span>' + sh('LB', 'RB', 'xb') + '<span class="kb then">then code</span>';
    else if (st.plat === 'xbox') h = '<span>Enter:</span>' + dp('U') + '<span class="kb then">hold</span>' + sh('LB', 'RB', 'xb') + '<span class="kb then">then code</span>';
    else h = '<span>Enter:</span>' + dp('U') + '<span class="kb then">hold</span>' + sh('L1', 'R1', 'ps') + '<span class="kb then">then code</span>';
    entryEl.innerHTML = h;
  }
  function renderBadges() {
    cards.forEach(function (c) {
      var seq = c.dataset.seq, b = c.querySelector('.cz-badges'); if (!seq || !b || b.dataset.done) return;
      var h = ''; for (var i = 0; i < seq.length; i++) h += dp(seq.charAt(i));
      b.innerHTML = h; b.dataset.done = '1';
    });
  }
  function words(seq) { return seq.split('').map(function (c) { return NAMES[c]; }).join(', '); }
  function arrows(seq) { return seq.split('').map(function (c) { return ARR[c]; }).join(' '); }
  function comboText(c) {
    var seq = c.dataset.seq, name = c.dataset.name, how;
    if (st.plat === 'xbox') how = '(Xbox): D-pad Up to open the phone, hold LB + RB, then ';
    else if (st.plat === 'phone') how = '(PS5 / Xbox): D-pad Up to open the phone, hold L1 + R1 (Xbox: LB + RB), then ';
    else how = '(PS5): D-pad Up to open the phone, hold L1 + R1, then ';
    return 'GTA 6 cheat ' + name + ' ' + how + arrows(seq) + ' (' + words(seq) + '). Unlock it first; cheats turn off trophies and saving. https://gatorlinehq.com/cheat-codes.html#c-' + c.dataset.id;
  }
  function savePins() { try { localStorage.setItem(KEY, JSON.stringify(pins)); } catch (e) {} }
  function paintPins() {
    var n = 0;
    cards.forEach(function (c) {
      var on = pins.indexOf(c.dataset.id) > -1; if (on) n++;
      c.classList.toggle('is-pinned', on); c.style.order = on ? '-1' : '';
      var b = c.querySelector('.cz-pin'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? 'Unpin' : 'Pin';
    });
    if (pnEl) pnEl.textContent = n;
  }
  function apply() {
    var q = st.q.trim().toLowerCase(), shown = 0, terms = q ? q.split(/\s+/) : [];
    cards.forEach(function (c) {
      var myth = c.dataset.cat === 'myth', ok;
      if (st.cat === 'pins') ok = pins.indexOf(c.dataset.id) > -1;
      else if (st.cat === 'all') ok = !myth || terms.length > 0;
      else ok = c.dataset.cat === st.cat;
      if (ok && terms.length) ok = terms.every(function (t) { return c.dataset.q.indexOf(t) > -1; });
      c.hidden = !ok; if (ok) shown++;
    });
    xEl.hidden = !st.q;
    countEl.textContent = (st.cat === 'all' && !terms.length) ? String(TOTAL) : String(shown);
    if (emptyEl) emptyEl.hidden = shown > 0;
  }
  function setPlat(p) {
    st.plat = p; list.dataset.plat = p;
    Array.prototype.forEach.call(document.querySelectorAll('.cz-tab'), function (b) { b.setAttribute('aria-pressed', b.dataset.plat === p ? 'true' : 'false'); });
    renderEntry();
  }
  function setCat(v) {
    st.cat = v;
    Array.prototype.forEach.call(document.getElementById('cz-cats').querySelectorAll('button'), function (x) { var on = x.dataset.v === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    apply();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.cz-tab'), function (b) { b.addEventListener('click', function () { setPlat(b.dataset.plat); }); });
  document.getElementById('cz-cats').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-v]'); if (b) setCat(b.dataset.v); });
  qEl.addEventListener('input', function () { st.q = qEl.value; apply(); });
  xEl.addEventListener('click', function () { qEl.value = ''; st.q = ''; apply(); qEl.focus(); });
  qEl.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && qEl.value) { qEl.value = ''; st.q = ''; apply(); } });
  function copy(text, btn) {
    var label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    function done(ok) {
      btn.textContent = ok ? 'Copied' : 'Failed'; btn.classList.toggle('done', ok);
      setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1500);
    }
    function fallback() {
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(t); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }
  list.addEventListener('click', function (ev) {
    var c = ev.target.closest('.cz-card'); if (!c) return;
    var cp = ev.target.closest('.cz-copy'), pn = ev.target.closest('.cz-pin'), sm = ev.target.closest('.cz-sum');
    if (cp) copy(cp.hasAttribute('data-copy-combo') ? comboText(c) : cp.getAttribute('data-copy'), cp);
    else if (pn) {
      var i = pins.indexOf(c.dataset.id); if (i > -1) pins.splice(i, 1); else pins.push(c.dataset.id);
      savePins(); paintPins(); if (st.cat === 'pins') apply();
    } else if (sm) {
      var open = !c.classList.contains('open'); c.classList.toggle('open', open); sm.setAttribute('aria-expanded', open ? 'true' : 'false');
      c.querySelector('.cz-xtra').hidden = !open;
    }
  });
  renderBadges(); paintPins(); setPlat('ps5'); apply();
  if (location.hash.indexOf('#c-') === 0) { var t = document.getElementById(location.hash.slice(1)); if (t) { if (t.hidden) { st.q = ''; setCat(t.dataset.cat === 'myth' ? 'myth' : 'all'); } setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 300); } }
})();
