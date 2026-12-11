/* Gatorline Radio & Tracklist Hub (radio.html).
   Reads window.HQ_RADIO / HQ_RADIO_HIDDEN (js/radio.js). Adds no songs.
   Saved tracks: localStorage "gl-radio-favs-v1" (array of "station|artist|song"), same key as the old finder. */
(function () {
  'use strict';
  var root = document.getElementById('rd');
  if (!root || !window.HQ_RADIO) return;
  var R = window.HQ_RADIO, HID = window.HQ_RADIO_HIDDEN || [], KEY = 'gl-radio-favs-v1', PAGE = 50;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/&/g, ' and ').replace(/\s+/g, ' ').trim();
  }
  function wordStart(hay, t) {
    var i = hay.indexOf(t);
    while (i >= 0) { if (i === 0 || !/[a-z0-9]/.test(hay.charAt(i - 1))) return true; i = hay.indexOf(t, i + 1); }
    return false;
  }

  var rows = [], stInfo = {}, genres = [];
  R.forEach(function (st) {
    stInfo[st.name] = st;
    if (st.songs.length && genres.indexOf(st.genre) < 0) genres.push(st.genre);
    st.songs.forEach(function (p) {
      rows.push({ a: p[0], s: p[1], v: p[2] === 'b', src: p[2], st: st.name, g: st.genre,
        id: st.name + '|' + p[0] + '|' + p[1], hay: norm(p[0] + ' ' + p[1] + ' ' + st.name + ' ' + st.genre) });
    });
  });

  var favs = [];
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); favs = Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; }
    catch (e) { favs = []; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch (e) {} }
  load();

  var state = { q: '', genre: '', station: '', saved: false, ver: false, shown: PAGE };
  var qEl = $('rd-q'), clearBtn = $('rd-clear'), gBox = $('rd-genres'), sBox = $('rd-stations'),
      list = $('rd-list'), ctx = $('rd-ctx'), more = $('rd-more'), moreBtn = $('rd-more-btn'),
      savedBtn = $('rd-saved'), savedN = $('rd-saved-n'), verBtn = $('rd-ver'), showN = $('rd-showing'), phCount = $('rd-ph-count');

  gBox.innerHTML = ['<button type="button" data-g="" aria-pressed="true" class="on">All</button>'].concat(genres.map(function (g) {
    return '<button type="button" data-g="' + esc(g) + '" aria-pressed="false">' + esc(g) + '</button>';
  })).join('');

  function matchesBase(r, skipStation) {
    if (state.saved && favs.indexOf(r.id) < 0) return false;
    if (state.ver && !r.v) return false;
    if (state.genre && r.g !== state.genre) return false;
    if (!skipStation && state.station && r.st !== state.station) return false;
    if (state.q) {
      var terms = norm(state.q).split(' ').filter(Boolean);
      for (var i = 0; i < terms.length; i++) if (!wordStart(r.hay, terms[i])) return false;
    }
    return true;
  }

  function item(r) {
    var on = favs.indexOf(r.id) >= 0, term = encodeURIComponent(r.a + ' ' + r.s), nm = r.a + ' – ' + r.s;
    return '<li class="rd-item">' +
      '<button type="button" class="rd-fav" data-id="' + esc(r.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Save to') + ' My Saved Tracks: ' + esc(nm) + '"><span aria-hidden="true">' + (on ? '♥' : '♡') + '</span></button>' +
      '<div class="rd-main"><p class="rd-song">' + esc(r.s) + '</p><p class="rd-meta"><span class="a">' + esc(r.a) + '</span><span class="d" aria-hidden="true">·</span>' +
        '<button type="button" class="rd-stag" data-jump="' + esc(r.st) + '" title="Show only ' + esc(r.st) + '">' + esc(r.st) + '</button>' +
        (r.v ? '<span class="rd-badge v" title="Listed by both GameSpot and OpenLeonida">Verified</span>'
             : '<span class="rd-badge" title="Only ' + (r.src === 'g' ? 'GameSpot' : 'OpenLeonida') + ' lists this track so far">1 source · ' + (r.src === 'g' ? 'GameSpot' : 'OpenLeonida') + '</span>') +
      '</p></div>' +
      '<div class="rd-acts">' +
        '<a class="rd-btn" href="https://open.spotify.com/search/' + term + '" target="_blank" rel="noopener noreferrer" aria-label="Search ' + esc(nm) + ' on Spotify (opens a search in a new tab)">Spotify</a>' +
        '<a class="rd-btn" href="https://music.apple.com/us/search?term=' + term + '" target="_blank" rel="noopener noreferrer" aria-label="Search ' + esc(nm) + ' on Apple Music (opens a search in a new tab)">Apple Music</a>' +
        '<button type="button" class="rd-btn" data-copy="' + esc(nm) + '" aria-label="Copy track: ' + esc(nm) + '">Copy Track</button>' +
      '</div></li>';
  }

  function stationNote() {
    var st = stInfo[state.station];
    if (!st) return '';
    if (!st.songs.length) return '<li class="rd-empty"><b>' + esc(st.name) + '</b> is a talk station with no songs. ' + esc(st.about) + (st.hosts ? ' Host: ' + esc(st.hosts) + '.' : '') + '</li>';
    return '';
  }

  function ctxHtml(total) {
    var st = stInfo[state.station];
    if (st) {
      return '<span><b>' + esc(st.name) + '</b> · ' + esc(st.genre) + (st.hosts ? ' · Hosts: ' + esc(st.hosts) : '') + '</span><button type="button" id="rd-allst">All stations</button>';
    }
    return '<span>Showing <b>' + total + '</b> track' + (total === 1 ? '' : 's') + ' from all stations. Tap a station to narrow it down.</span>';
  }

  function draw() {
    var all = rows.filter(function (r) { return matchesBase(r, false); }), view = all.slice(0, state.shown);
    list.innerHTML = view.map(item).join('') || stationNote() ||
      '<li class="rd-empty">' + (state.saved && !favs.length ? 'No saved tracks yet. Tap the ♡ on any song to save it here.' :
        'No tracks match. Try a shorter word, a different genre, or <a href="#" id="rd-resetlink">reset the filters</a>.') + '</li>';
    more.hidden = all.length <= state.shown;
    moreBtn.textContent = 'Show more (' + Math.max(0, all.length - state.shown) + ' left)';
    ctx.innerHTML = ctxHtml(all.length);
    showN.textContent = all.length;
    phCount.textContent = all.length + ' of ' + rows.length;
    // station pills: counts under the current search/genre (ignoring the station itself)
    var per = {};
    rows.forEach(function (r) { if (matchesBase(r, true)) per[r.st] = (per[r.st] || 0) + 1; });
    var filtering = !!(state.q || state.genre || state.saved || state.ver);
    sBox.querySelectorAll('[data-st]').forEach(function (b) {
      var n = b.getAttribute('data-st'), st = stInfo[n], on = n === state.station;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      var tot = st ? st.songs.length : 0;
      b.classList.toggle('dim', filtering && st && tot > 0 && !per[n]);
      var sp = b.querySelector('span');
      if (st && tot) sp.textContent = (filtering ? (per[n] || 0) + ' of ' + tot : tot + ' tracks') + ' · ' + st.genre;
    });
    gBox.querySelectorAll('[data-g]').forEach(function (b) { var on = b.getAttribute('data-g') === state.genre; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    savedBtn.setAttribute('aria-pressed', state.saved); verBtn.setAttribute('aria-pressed', state.ver);
    savedN.textContent = favs.filter(function (id) { return rows.some(function (r) { return r.id === id; }); }).length;
    clearBtn.hidden = !state.q;
  }
  function reset() { state.shown = PAGE; list.scrollTop = 0; }
  function setStation(v) { state.station = state.station === v ? '' : v; reset(); draw(); }

  qEl.addEventListener('input', function () { state.q = qEl.value.trim(); reset(); draw(); });
  clearBtn.addEventListener('click', function () { qEl.value = ''; state.q = ''; reset(); draw(); qEl.focus(); });
  gBox.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; state.genre = b.getAttribute('data-g'); reset(); draw(); });
  sBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-st]'); if (!b) return;
    var h = b.getAttribute('data-hid');
    if (h !== null) { showHidden(+h, b); return; }
    setStation(b.getAttribute('data-st'));
  });
  function showHidden(i, btn) {
    var h = HID[i]; if (!h) return;
    state.station = ''; sBox.querySelectorAll('[data-st]').forEach(function (b) { b.classList.toggle('on', b === btn); });
    ctx.innerHTML = '<span><b>' + esc(h.name) + '</b> · Hidden station · Source: ' + esc(h.src) + '</span><button type="button" id="rd-allst">All stations</button>';
    list.innerHTML = '<li class="rd-empty"><b>' + esc(h.name) + '</b> (unlock required, not counted in the 22 stations). ' + esc(h.about) + ' No tracklist is logged yet, so nothing is listed here.</li>';
    more.hidden = true; list.scrollTop = 0;
  }
  savedBtn.addEventListener('click', function () { state.saved = !state.saved; reset(); draw(); });
  verBtn.addEventListener('click', function () { state.ver = !state.ver; reset(); draw(); });
  moreBtn.addEventListener('click', function () {
    var before = list.children.length; state.shown += PAGE; draw();
    var n = list.children[before]; if (n) { var f = n.querySelector('.rd-fav'); if (f) f.focus({ preventScroll: true }); }
  });
  list.addEventListener('scroll', function () {
    if (!more.hidden && list.scrollTop + list.clientHeight > list.scrollHeight - 160 && list.scrollHeight > list.clientHeight) { state.shown += PAGE; var t = list.scrollTop; draw(); list.scrollTop = t; }
  });
  ctx.addEventListener('click', function (e) { if (e.target.closest('#rd-allst')) { state.station = ''; reset(); draw(); } });
  function fallbackCopy(txt) {
    var t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
  }
  list.addEventListener('click', function (e) {
    var rl = e.target.closest('#rd-resetlink');
    if (rl) { e.preventDefault(); state = { q: '', genre: '', station: '', saved: false, ver: false, shown: PAGE }; qEl.value = ''; draw(); return; }
    var c = e.target.closest('[data-copy]');
    if (c) {
      var txt = c.getAttribute('data-copy');
      var done = function () { c.classList.add('done'); c.textContent = 'Copied ✓'; setTimeout(function () { c.classList.remove('done'); c.textContent = 'Copy Track'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
      else { fallbackCopy(txt); done(); }
      return;
    }
    var f = e.target.closest('.rd-fav');
    if (f) {
      var id = f.getAttribute('data-id'), i = favs.indexOf(id);
      if (i < 0) favs.push(id); else favs.splice(i, 1);
      save();
      if (state.saved) { draw(); }
      else {
        var on = i < 0;
        f.setAttribute('aria-pressed', on); f.querySelector('span').textContent = on ? '♥' : '♡';
        f.setAttribute('aria-label', f.getAttribute('aria-label').replace(on ? 'Save to' : 'Remove from', on ? 'Remove from' : 'Save to'));
        savedN.textContent = favs.filter(function (x) { return rows.some(function (r) { return r.id === x; }); }).length;
      }
      return;
    }
    var j = e.target.closest('[data-jump]');
    if (j) { state.station = j.getAttribute('data-jump'); reset(); draw(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); draw(); } });

  // deep link: radio.html?q=robyn or ?station=Flash%20FM
  try {
    var p = new URLSearchParams(location.search);
    if (p.get('q')) { qEl.value = p.get('q'); state.q = qEl.value.trim(); }
    if (p.get('station') && stInfo[p.get('station')]) state.station = p.get('station');
  } catch (e) {}
  draw();
})();
