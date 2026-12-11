// GTA 6 Glitch & Exploit Status Board (glitches.html): status/category filters, live search and a local watchlist.
// The watchlist is saved in localStorage on this device only, under gl-glitches-watch-v1 (documented in privacy.html).
(function () {
  var KEY = 'gl-glitches-watch-v1';
  var grid = document.getElementById('gb-grid');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.gb-card'));
  var data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { data = {}; }
  var f = { s: 'all', c: 'all', q: '', w: false };
  var countEl = document.getElementById('gb-count'), emptyEl = document.getElementById('gb-empty');
  var saveEl = document.getElementById('gb-save'), wlBtn = document.getElementById('gb-wl'), wnEl = document.getElementById('gb-wn');
  var clearBtn = document.getElementById('gb-clear'), qEl = document.getElementById('gb-q');
  var LABEL = { working: 'Working (Reported)', patched: 'Patched', unverified: 'Unverified', hoax: 'Hoax / Myth-Busted' };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); if (saveEl) saveEl.textContent = 'Watchlist saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function ids() { return Object.keys(data).filter(function (k) { return data[k]; }); }
  function paintWatch(card) {
    var id = card.dataset.id, on = !!data[id];
    var b = card.querySelector('.gb-watch'), t = b.querySelector('.gb-wt'), i = b.querySelector('.gb-wi');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    t.textContent = on ? 'Watching' : 'Watch'; i.innerHTML = on ? '&#9733;' : '&#9734;';
    var chg = card.querySelector('.gb-chg');
    if (on && data[id].s && data[id].s !== card.dataset.s) {
      chg.textContent = 'Status changed since you watched it: was ' + (LABEL[data[id].s] || data[id].s) + ', now ' + (LABEL[card.dataset.s] || card.dataset.s) + '.';
      chg.hidden = false;
    } else { chg.hidden = true; }
  }
  function counts() {
    var n = ids().length;
    if (wnEl) wnEl.textContent = n;
    if (clearBtn) clearBtn.hidden = n === 0;
  }
  function apply() {
    var q = f.q.trim().toLowerCase(), terms = q ? q.split(/\s+/) : [], shown = 0;
    cards.forEach(function (c) {
      var ok = (f.s === 'all' || c.dataset.s === f.s) && (f.c === 'all' || c.dataset.c === f.c) && (!f.w || !!data[c.dataset.id]);
      if (ok && terms.length) { var hay = c.dataset.q; ok = terms.every(function (t) { return hay.indexOf(t) > -1; }); }
      c.hidden = !ok; if (ok) shown++;
    });
    if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + cards.length;
    if (emptyEl) emptyEl.hidden = shown > 0;
    grid.hidden = shown === 0;
  }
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
  wire('gb-st', 's'); wire('gb-ct', 'c');
  if (qEl) qEl.addEventListener('input', function () { f.q = qEl.value; apply(); });
  cards.forEach(function (c) {
    paintWatch(c);
    c.querySelector('.gb-watch').addEventListener('click', function () {
      var id = c.dataset.id;
      if (data[id]) delete data[id]; else data[id] = { s: c.dataset.s, t: Date.now() };
      save(); paintWatch(c); counts(); apply();
    });
  });
  if (wlBtn) wlBtn.addEventListener('click', function () {
    f.w = !f.w; wlBtn.classList.toggle('on', f.w); wlBtn.setAttribute('aria-pressed', f.w ? 'true' : 'false'); apply();
  });
  if (clearBtn) clearBtn.addEventListener('click', function () {
    data = {}; try { localStorage.removeItem(KEY); } catch (e) {}
    cards.forEach(paintWatch); counts();
    if (saveEl) saveEl.textContent = 'Watchlist cleared.'; apply();
  });
  counts(); apply();
})();
