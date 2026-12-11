// GTA 6 Cheat Codes & Button Guide (cheat-codes.html): platform switcher, search, category filter,
// pinned cheats and Copy Combo. Pins are saved in localStorage on this device only, key gl-cheats-favs-v1.
(function () {
  var KEY = 'gl-cheats-favs-v1';
  var list = document.getElementById('cz-list');
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.cz-card'));
  var NAMES = { U: 'Up', D: 'Down', L: 'Left', R: 'Right' };
  var ARR = { U: '\u2191', D: '\u2193', L: '\u2190', R: '\u2192' };
  var st = { plat: 'ps5', cat: 'all', q: '', pinOnly: false };
  var pins = [];
  try { pins = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(pins)) pins = []; } catch (e) { pins = []; }
  var saveEl = document.getElementById('cz-save'), countEl = document.getElementById('cz-count');
  var emptyEl = document.getElementById('cz-empty'), pnEl = document.getElementById('cz-pn');

  function dp(c) { return '<span class="kb dp">' + ARR[c] + '</span>'; }
  function shoulders(p) {
    var a = p === 'xbox' ? ['LB', 'RB', 'xb'] : ['L1', 'R1', 'ps'];
    return '<span class="kb sh ' + a[2] + '">' + a[0] + '</span><span class="kb pl">+</span><span class="kb sh ' + a[2] + '">' + a[1] + '</span>';
  }
  function badges(seq, p) {
    var h = '';
    if (p === 'phone') h += '<span class="kb ph">Phone</span>' + dp('U') + '<span class="kb then">hold</span>' + shoulders('ps') + '<span class="kb then">/</span>' + shoulders('xbox');
    else h += '<span class="kb ph">Phone</span>' + dp('U') + '<span class="kb then">hold</span>' + shoulders(p);
    h += '<span class="kb then">then</span>';
    for (var i = 0; i < seq.length; i++) h += dp(seq.charAt(i));
    return h;
  }
  function renderBadges() {
    cards.forEach(function (c) {
      var seq = c.dataset.seq; if (!seq) return;
      var b = c.querySelector('.cz-badges'); if (b) b.innerHTML = badges(seq, st.plat);
      var n = c.querySelector('.cz-seq'); if (n && st.plat === 'phone' && !c.querySelector('.cz-nonum')) {
        var s = document.createElement('span'); s.className = 'cz-nonum'; s.textContent = ' No number to dial: D-pad code only.'; n.appendChild(s);
      }
      var x = c.querySelector('.cz-nonum'); if (x) x.hidden = st.plat !== 'phone';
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
  function savePins() {
    try { localStorage.setItem(KEY, JSON.stringify(pins)); if (saveEl) saveEl.textContent = 'Pins are saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save pins here (private mode?).'; }
  }
  function paintPins() {
    var n = 0;
    cards.forEach(function (c) {
      var on = pins.indexOf(c.dataset.id) > -1; if (on) n++;
      c.classList.toggle('is-pinned', on); c.style.order = on ? '-1' : '';
      var b = c.querySelector('.cz-pin'); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? '\u2605 Pinned' : '\u2606 Pin';
    });
    if (pnEl) pnEl.textContent = n;
  }
  function apply() {
    var q = st.q.trim().toLowerCase(), shown = 0;
    cards.forEach(function (c) {
      var ok = (st.cat === 'all' || c.dataset.cat === st.cat) && (!q || q.split(/\s+/).every(function (t) { return c.dataset.q.indexOf(t) > -1; })) && (!st.pinOnly || pins.indexOf(c.dataset.id) > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + cards.length;
    if (emptyEl) emptyEl.hidden = shown > 0;
  }
  function setPlat(p) {
    st.plat = p; list.dataset.plat = p;
    document.documentElement.setAttribute('data-cz-plat', p === 'xbox' ? 'xbox' : 'ps5');
    Array.prototype.forEach.call(document.querySelectorAll('.cz-tab'), function (b) { b.setAttribute('aria-pressed', b.dataset.plat === p ? 'true' : 'false'); });
    Array.prototype.forEach.call(document.querySelectorAll('.cz-key'), function (k) { k.hidden = k.dataset.key !== p; });
    renderBadges();
  }
  function setCat(v) {
    st.cat = v;
    var g = document.getElementById('cz-cats');
    Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) { var on = x.dataset.v === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    apply();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.cz-tab'), function (b) { b.addEventListener('click', function () { setPlat(b.dataset.plat); }); });
  document.getElementById('cz-cats').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-v]'); if (b) setCat(b.dataset.v); });
  document.getElementById('cz-q').addEventListener('input', function (ev) { st.q = ev.target.value; apply(); });
  var po = document.getElementById('cz-pinonly');
  po.addEventListener('click', function () { st.pinOnly = !st.pinOnly; po.setAttribute('aria-pressed', st.pinOnly ? 'true' : 'false'); apply(); });
  document.getElementById('cz-clear').addEventListener('click', function () {
    pins = []; try { localStorage.removeItem(KEY); } catch (e) {}
    if (saveEl) saveEl.textContent = 'Pins cleared.'; paintPins(); apply();
  });
  var gm = document.querySelector('[data-goto-myth]');
  if (gm) gm.addEventListener('click', function () { setCat('myth'); var f = document.getElementById('finder'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  function copy(text, btn) {
    var label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    function done(ok) {
      btn.textContent = ok ? 'Copied!' : 'Copy failed'; btn.classList.toggle('done', ok);
      if (saveEl && ok) saveEl.textContent = 'Copied to your clipboard.';
      setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1600);
    }
    function fallback() {
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(t); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }
  list.addEventListener('click', function (ev) {
    var c = ev.target.closest('.cz-card'); if (!c) return;
    var cp = ev.target.closest('.cz-copy'), pn = ev.target.closest('.cz-pin');
    if (cp) copy(cp.hasAttribute('data-copy-combo') ? comboText(c) : cp.getAttribute('data-copy'), cp);
    else if (pn) {
      var i = pins.indexOf(c.dataset.id); if (i > -1) pins.splice(i, 1); else pins.push(c.dataset.id);
      savePins(); paintPins(); if (st.pinOnly) apply();
    }
  });
  paintPins(); setPlat('ps5'); apply();
  if (location.hash.indexOf('#c-') === 0) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 300); }
})();
