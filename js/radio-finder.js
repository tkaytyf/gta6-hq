/* Gatorline Radio: Instant Song, Artist & Station Finder (radio.html).
   Reads the existing verified tracklists in window.HQ_RADIO (js/radio.js). Adds no songs.
   Saved tracks: localStorage "gl-radio-favs-v1" (array of "station|artist|song"). */
(function () {
  'use strict';
  var root = document.getElementById('rf');
  if (!root || !window.HQ_RADIO) return;
  var R = window.HQ_RADIO, KEY = 'gl-radio-favs-v1', PAGE = 40;

  // Genre = the first sentence of each station's own description already shown on this page.
  function genreOf(st) {
    var a = (st.about || '').split('.')[0].trim();
    if (!a) return 'Other';
    if (/^talk/i.test(a)) return 'Talk';
    a = a.replace(/,.*$/, '').replace(/\s+and what came after it$/i, '').replace(/\s+music$/i, '');
    return a.charAt(0).toUpperCase() + a.slice(1);
  }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function wordStart(hay, t) {
    var i = hay.indexOf(t);
    while (i >= 0) { if (i === 0 || !/[a-z0-9]/.test(hay.charAt(i - 1))) return true; i = hay.indexOf(t, i + 1); }
    return false;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var genres = [], stations = [], rows = [];
  R.forEach(function (st) {
    var g = genreOf(st);
    if (st.songs.length && genres.indexOf(g) < 0) genres.push(g);
    if (st.songs.length) stations.push(st.name);
    st.songs.forEach(function (p) {
      rows.push({ a: p[0], s: p[1], st: st.name, g: g, id: st.name + '|' + p[0] + '|' + p[1],
        hay: norm(p[0] + ' ' + p[1] + ' ' + st.name + ' ' + g) });
    });
  });

  var favs = [];
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); favs = Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; }
    catch (e) { favs = []; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch (e) {} }
  load();

  var state = { q: '', genre: '', station: '', saved: false, shown: PAGE };
  var $ = function (id) { return document.getElementById(id); };
  var qEl = $('rf-q'), clearBtn = $('rf-clear'), gBox = $('rf-genres'), sBox = $('rf-stations'),
      list = $('rf-list'), count = $('rf-count'), more = $('rf-more'), savedBtn = $('rf-saved'),
      savedN = $('rf-saved-n'), copyBtn = $('rf-copy'), resetBtn = $('rf-reset');

  function pill(label, attr, val, extra) {
    return '<button type="button" class="rf-pill' + (extra || '') + '" ' + attr + '="' + esc(val) + '" aria-pressed="false">' + esc(label) + '</button>';
  }
  gBox.innerHTML = pill('All', 'data-g', '') + genres.map(function (g) { return pill(g, 'data-g', g); }).join('');
  sBox.innerHTML = pill('All stations', 'data-s', '') + stations.map(function (s) { return pill(s, 'data-s', s); }).join('');

  function matches(r) {
    if (state.saved && favs.indexOf(r.id) < 0) return false;
    if (state.genre && r.g !== state.genre) return false;
    if (state.station && r.st !== state.station) return false;
    if (state.q) {
      var terms = norm(state.q).split(' ').filter(Boolean);
      // each word must start a word, so "lean on" doesn't match "Yung Lean … Gener8ion"
      for (var i = 0; i < terms.length; i++) if (!wordStart(r.hay, terms[i])) return false;
    }
    return true;
  }
  function link(href, label, name) {
    return '<a class="rf-ext" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" aria-label="Search ' + esc(name) + ' on ' + label + ' (opens a search in a new tab)">' + label + '</a>';
  }
  function item(r) {
    var on = favs.indexOf(r.id) >= 0, term = encodeURIComponent(r.a + ' ' + r.s), nm = r.a + ' – ' + r.s;
    return '<li class="rf-item' + (on ? ' is-fav' : '') + '">' +
      '<button type="button" class="rf-fav" data-id="' + esc(r.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Save to') + ' My Saved Tracks: ' + esc(nm) + '"><span aria-hidden="true">' + (on ? '♥' : '♡') + '</span></button>' +
      '<div class="rf-main"><p class="rf-song">' + esc(r.s) + '</p><p class="rf-artist">' + esc(r.a) + '</p></div>' +
      '<div class="rf-meta"><button type="button" class="rf-tag rf-tag-st" data-jump="' + esc(r.st) + '" title="Show only ' + esc(r.st) + '">' + esc(r.st) + '</button><span class="rf-tag rf-tag-g">' + esc(r.g) + '</span></div>' +
      '<div class="rf-links"><span class="rf-lk-l">Look up</span>' +
        link('https://open.spotify.com/search/' + term, 'Spotify', nm) +
        link('https://music.apple.com/us/search?term=' + term, 'Apple Music', nm) +
        link('https://www.youtube.com/results?search_query=' + term, 'YouTube', nm) +
      '</div></li>';
  }
  function syncPills() {
    gBox.querySelectorAll('[data-g]').forEach(function (b) { var on = b.getAttribute('data-g') === state.genre; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    sBox.querySelectorAll('[data-s]').forEach(function (b) { var on = b.getAttribute('data-s') === state.station; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    savedBtn.classList.toggle('on', state.saved); savedBtn.setAttribute('aria-pressed', state.saved);
    savedN.textContent = favs.filter(function (id) { return rows.some(function (r) { return r.id === id; }); }).length;
    var filtered = !!(state.q || state.genre || state.station || state.saved);
    resetBtn.hidden = !filtered;
    copyBtn.hidden = !(state.saved && favs.length);
    clearBtn.hidden = !state.q;
  }
  function draw() {
    var r = rows.filter(matches), view = r.slice(0, state.shown);
    list.innerHTML = view.map(item).join('') ||
      '<li class="rf-empty">' + (state.saved && !favs.length ? 'No saved tracks yet. Tap the ♡ on any song to save it here.' : 'No songs match. Try a different word, or reset the filters.') + '</li>';
    more.hidden = r.length <= state.shown;
    more.textContent = 'Show more (' + Math.max(0, r.length - state.shown) + ' left)';
    var bits = [];
    if (state.genre) bits.push(state.genre);
    if (state.station) bits.push(state.station);
    if (state.saved) bits.push('saved tracks');
    if (state.q) bits.push('“' + state.q + '”');
    count.textContent = r.length + ' of ' + rows.length + ' songs' + (bits.length ? ' · ' + bits.join(' · ') : '') + (r.length > state.shown ? ' · showing ' + state.shown : '');
    syncPills();
  }
  function reset(keepShown) { if (!keepShown) state.shown = PAGE; }

  qEl.addEventListener('input', function () { state.q = qEl.value.trim(); reset(); draw(); });
  clearBtn.addEventListener('click', function () { qEl.value = ''; state.q = ''; reset(); draw(); qEl.focus(); });
  gBox.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; state.genre = b.getAttribute('data-g'); reset(); draw(); });
  sBox.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; var v = b.getAttribute('data-s'); state.station = state.station === v ? '' : v; reset(); draw(); });
  savedBtn.addEventListener('click', function () { state.saved = !state.saved; reset(); draw(); });
  resetBtn.addEventListener('click', function () { state = { q: '', genre: '', station: '', saved: false, shown: PAGE }; qEl.value = ''; draw(); });
  more.addEventListener('click', function () {
    var before = list.children.length; state.shown += PAGE; draw();
    var n = list.children[before]; if (n) { var f = n.querySelector('.rf-fav'); if (f) f.focus({ preventScroll: true }); }
  });
  list.addEventListener('click', function (e) {
    var f = e.target.closest('.rf-fav');
    if (f) {
      var id = f.getAttribute('data-id'), i = favs.indexOf(id);
      if (i < 0) favs.push(id); else favs.splice(i, 1);
      save();
      if (state.saved) { draw(); }
      else {
        var on = i < 0, li = f.closest('.rf-item');
        f.setAttribute('aria-pressed', on); f.querySelector('span').textContent = on ? '♥' : '♡';
        f.setAttribute('aria-label', f.getAttribute('aria-label').replace(on ? 'Save to' : 'Remove from', on ? 'Remove from' : 'Save to'));
        li.classList.toggle('is-fav', on); syncPills();
      }
      return;
    }
    var j = e.target.closest('[data-jump]');
    if (j) { state.station = j.getAttribute('data-jump'); reset(); draw(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  copyBtn.addEventListener('click', function () {
    var txt = rows.filter(function (r) { return favs.indexOf(r.id) >= 0; }).map(function (r) { return r.a + ' – ' + r.s + ' (' + r.st + ')'; }).join('\n');
    txt += '\n\nMy GTA 6 saved tracks · gatorlinehq.com/radio.html';
    var done = function () { copyBtn.textContent = 'Copied!'; setTimeout(function () { copyBtn.textContent = 'Copy saved list'; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); draw(); } });

  draw();
})();
