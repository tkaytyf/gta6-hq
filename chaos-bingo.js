/* Leonida Chaos Bingo (chaos-bingo.html). Deterministic seeded 5x5 cards, tap-to-stamp, line and BINGO detection,
   spoiler-free share text. Everything is saved in this browser only (localStorage key gl-chaos-bingo-v1). */
(function () {
  'use strict';
  var KEY = 'gl-chaos-bingo-v1';
  var SITE = 'https://gatorlinehq.com/chaos-bingo.html';
  // Challenges: t = text, g = theme, f = modes (S Standard, Q Speedrun, C Co-Op / Streamer Night)
  var CH = [{"t":"Escape 4 stars by boat in the Keys","g":"Cops & chaos","f":"SC"},
    {"t":"Lose a tail in a parking garage","g":"Cops & chaos","f":"SQC"},
    {"t":"Outrun the cops for a full 2 minutes","g":"Cops & chaos","f":"SQC"},
    {"t":"Ditch a stolen car in a canal","g":"Cops & chaos","f":"SQC"},
    {"t":"Hide from the cops under a bridge","g":"Cops & chaos","f":"SQC"},
    {"t":"Shake a wanted level in the swamp","g":"Cops & chaos","f":"SQC"},
    {"t":"Rob a corner store, ditch the car in an alley","g":"Cops & chaos","f":"SQC"},
    {"t":"Escape a wanted level on a motorbike","g":"Cops & chaos","f":"SQC"},
    {"t":"Lose the cops without using a vehicle","g":"Cops & chaos","f":"SC"},
    {"t":"Clear a wanted level in under 90 seconds","g":"Cops & chaos","f":"SQ"},
    {"t":"Cause a pileup on the highway","g":"Cops & chaos","f":"SQC"},
    {"t":"Lose a helicopter by going indoors","g":"Cops & chaos","f":"SC"},
    {"t":"Get busted, then try again immediately","g":"Cops & chaos","f":"SQC"},
    {"t":"Change your outfit mid-chase","g":"Cops & chaos","f":"SC"},
    {"t":"Total a supercar in under 60 seconds","g":"Wheels","f":"SQC"},
    {"t":"Win a street race in the rain","g":"Wheels","f":"SC"},
    {"t":"Drift a full roundabout cleanly","g":"Wheels","f":"SQC"},
    {"t":"Drive along the beach at sunset","g":"Wheels","f":"SQC"},
    {"t":"Land a ramp jump without crashing","g":"Wheels","f":"SQC"},
    {"t":"Top 100 mph on a straight road","g":"Wheels","f":"SQC"},
    {"t":"Drive 5 minutes without hitting a thing","g":"Wheels","f":"SC"},
    {"t":"Park a stolen supercar in a garage","g":"Wheels","f":"SQC"},
    {"t":"Fill up at a gas pump, then peel out","g":"Wheels","f":"SQC"},
    {"t":"Roll your car and land on its wheels","g":"Wheels","f":"SQC"},
    {"t":"Get stuck in sand or mud","g":"Wheels","f":"SQC"},
    {"t":"Reverse down a whole city block","g":"Wheels","f":"SQC"},
    {"t":"Get chased by a car's angry owner","g":"Wheels","f":"SQC"},
    {"t":"Take a rare car for a sunrise drive","g":"Wheels","f":"SC"},
    {"t":"Jet ski through a marina","g":"Water & the Keys","f":"SQC"},
    {"t":"Go under a bridge by boat","g":"Water & the Keys","f":"SQC"},
    {"t":"Dock a boat at a waterfront bar","g":"Water & the Keys","f":"SQC"},
    {"t":"Dive to a shipwreck","g":"Water & the Keys","f":"SC"},
    {"t":"Spot a dolphin from a boat","g":"Water & the Keys","f":"SQC"},
    {"t":"Land a seaplane on the water","g":"Water & the Keys","f":"SC"},
    {"t":"Jump a jet ski off a wave","g":"Water & the Keys","f":"SQC"},
    {"t":"Take a boat out in rough weather","g":"Water & the Keys","f":"SC"},
    {"t":"Catch a fish and keep it","g":"Water & the Keys","f":"SQC"},
    {"t":"Spot a gator in Grassrivers","g":"Swamp & wildlife","f":"SQC"},
    {"t":"Get chased by a gator","g":"Swamp & wildlife","f":"SQC"},
    {"t":"Snap a flamingo photo","g":"Swamp & wildlife","f":"SQC"},
    {"t":"Spot a manatee","g":"Swamp & wildlife","f":"SQC"},
    {"t":"Spot an iguana in the Keys","g":"Swamp & wildlife","f":"SQC"},
    {"t":"Cross the Grassrivers by airboat","g":"Swamp & wildlife","f":"SC"},
    {"t":"Get lost in the swamp for 5 minutes","g":"Swamp & wildlife","f":"SC"},
    {"t":"Watch the sun set over Mount Kalaga","g":"Swamp & wildlife","f":"SC"},
    {"t":"Grab cash and make a clean exit","g":"Cash & crime","f":"SQC"},
    {"t":"Hit an ATM, then spend it all","g":"Cash & crime","f":"SQC"},
    {"t":"Spend $1,000 on clothes in one stop","g":"Cash & crime","f":"SC"},
    {"t":"Visit a pawn shop","g":"Cash & crime","f":"SQC"},
    {"t":"Buy a property","g":"Cash & crime","f":"SC"},
    {"t":"Finish a heist without a wounded crew","g":"Cash & crime","f":"SC"},
    {"t":"Rob a store, then pay for a fresh outfit","g":"Cash & crime","f":"SC"},
    {"t":"Go broke in a single night","g":"Cash & crime","f":"SC"},
    {"t":"Get a tattoo","g":"Vice City life","f":"SC"},
    {"t":"Hit the gym","g":"Vice City life","f":"SQC"},
    {"t":"Ride the Ferris wheel","g":"Vice City life","f":"SC"},
    {"t":"Play a round of golf","g":"Vice City life","f":"SC"},
    {"t":"Spend a night out in Vice City","g":"Vice City life","f":"SC"},
    {"t":"Take a photo in Photo Studio","g":"Vice City life","f":"SQC"},
    {"t":"Check your phone mid-chase","g":"Vice City life","f":"SQC"},
    {"t":"Change the radio 3 times in a minute","g":"Vice City life","f":"SQC"},
    {"t":"Sing along to the radio","g":"Vice City life","f":"SQC"},
    {"t":"Get run over while on foot","g":"Vice City life","f":"SQC"},
    {"t":"Fall off a roof","g":"Vice City life","f":"SC"},
    {"t":"Start a fight in a bar","g":"Vice City life","f":"SQC"},
    {"t":"Make a stranger very angry","g":"Vice City life","f":"SQC"},
    {"t":"Watch a sunrise in Vice City","g":"Vice City life","f":"SC"},
    {"t":"Chat picks your next car","g":"Crew & chat","f":"C"},
    {"t":"Chat names your getaway driver","g":"Crew & chat","f":"C"},
    {"t":"Swap seats with your partner mid-chase","g":"Crew & chat","f":"C"},
    {"t":"Both of you hit 3 stars at once","g":"Crew & chat","f":"C"},
    {"t":"Lose your partner in the swamp","g":"Crew & chat","f":"C"},
    {"t":"Meet at the Ferris wheel, no voice chat","g":"Crew & chat","f":"C"},
    {"t":"Beat your partner to a gator sighting","g":"Crew & chat","f":"C"},
    {"t":"Race your partner to the nearest boat","g":"Crew & chat","f":"C"},
    {"t":"Win a bet against your partner","g":"Crew & chat","f":"C"},
    {"t":"Share one car for 5 minutes","g":"Crew & chat","f":"C"},
    {"t":"Chat votes on your outfit","g":"Crew & chat","f":"C"},
    {"t":"Say one more mission, then play three","g":"Crew & chat","f":"C"},
    {"t":"Take a crew photo in a stolen car","g":"Crew & chat","f":"C"},
    {"t":"Chat calls the stunt, you land it","g":"Crew & chat","f":"C"},
    {"t":"Read a radio ad out loud, in character","g":"Crew & chat","f":"C"},
    {"t":"Rescue your partner from a bust","g":"Crew & chat","f":"C"},
    {"t":"Chat picks the next district","g":"Crew & chat","f":"C"},
    {"t":"Trade controllers after a wipeout","g":"Crew & chat","f":"C"}];
  var MODES = {
    std: { label: 'Standard Chaos', prefix: 'GATOR', flag: 'S' },
    coop: { label: 'Co-Op / Streamer Night', prefix: 'STREAM', flag: 'C' },
    speed: { label: 'Speedrun 30-Min', prefix: 'DASH', flag: 'Q' }
  };
  var LINES = [];
  (function () {
    var i, j, r, c;
    for (r = 0; r < 5; r++) { LINES.push([0, 1, 2, 3, 4].map(function (k) { return r * 5 + k; })); }
    for (c = 0; c < 5; c++) { LINES.push([0, 1, 2, 3, 4].map(function (k) { return k * 5 + c; })); }
    LINES.push([0, 6, 12, 18, 24]); LINES.push([4, 8, 12, 16, 20]);
  })();
  var FREE = 12;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var els = {
    board: $('#cb-board'), seed: $('#cb-seed'), load: $('#cb-load'), form: $('#cb-seedform'), newb: $('#cb-new'), copy: $('#cb-copy'),
    modes: document.querySelectorAll('[data-mode]'), lines: $('#cb-lines'), stamped: $('#cb-stamped'), status: $('#cb-status'),
    banner: $('#cb-banner'), bannerT: $('#cb-banner-t'), bannerS: $('#cb-banner-s'), share: $('#cb-share'), reset: $('#cb-reset'),
    preview: $('#cb-preview'), previewBox: $('#cb-previewbox'), live: $('#cb-live'), modeNote: $('#cb-modenote'), code: $('#cb-code'),
    sDone: $('#cb-s-done'), sStreak: $('#cb-s-streak'), sBest: $('#cb-s-best'), sBlack: $('#cb-s-black'), wipe: $('#cb-wipe')
  };
  if (!els.board) return;

  /* ---------- storage ---------- */
  function blank() { return { v: 1, cur: null, prog: {}, st: { done: [], bo: [], completed: 0, blackouts: 0, streak: 0, best: 0, last: '' } }; }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.v === 1 && d.st && d.prog) return d;
    } catch (e) {}
    return blank();
  }
  var data = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  /* ---------- seeded random ---------- */
  function hash(str) {
    var h = 1779033703 ^ str.length, i;
    for (i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }
  function rng(seedStr) {
    var a = hash(seedStr)();
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- seeds ---------- */
  function randomDigits() {
    var n;
    if (window.crypto && crypto.getRandomValues) { n = crypto.getRandomValues(new Uint32Array(1))[0]; } else { n = Math.floor(Math.random() * 4294967296); }
    return String(1000 + (n % 9000));
  }
  function modeOfPrefix(p) {
    for (var k in MODES) { if (MODES[k].prefix === p) return k; }
    return null;
  }
  // Returns { mode, code } or null. "GATOR-4821", "stream 4821", "4821" (uses fallbackMode) and any short custom word all work.
  function parseSeed(raw, fallbackMode) {
    var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9_ -]/g, '').trim().replace(/[_ ]+/g, '-').replace(/-+/g, '-');
    var m;
    if (!s) return null;
    m = /^([A-Z]+)-?(\d{4})$/.exec(s);
    if (m && modeOfPrefix(m[1])) return { mode: modeOfPrefix(m[1]), code: m[1] + '-' + m[2] };
    if (/^\d{4}$/.test(s)) return { mode: fallbackMode, code: MODES[fallbackMode].prefix + '-' + s };
    s = s.replace(/^-|-$/g, '').slice(0, 18);
    return s ? { mode: fallbackMode, code: s, custom: true } : null;
  }
  function seedFromHash() {
    var h = location.hash.replace(/^#/, ''), p, mode;
    if (!h) return null;
    try { p = new URLSearchParams(h); } catch (e) { return null; }
    if (!p.get('seed')) return null;
    mode = p.get('mode');
    return parseSeed(p.get('seed'), MODES[mode] ? mode : 'std');
  }
  function hashFor(sd) {
    return '#seed=' + encodeURIComponent(sd.code) + (sd.custom ? '&mode=' + sd.mode : '');
  }
  function linkFor(sd) { return SITE + hashFor(sd); }

  /* ---------- board building ---------- */
  function buildBoard(sd) {
    var flag = MODES[sd.mode].flag, rand = rng(sd.mode + ':' + sd.code);
    var pool = CH.filter(function (c) { return c.f.indexOf(flag) > -1; }), picks;
    if (sd.mode === 'coop') {
      var crew = shuffle(pool.filter(function (c) { return c.g === 'Crew & chat'; }), rand).slice(0, 8);
      var rest = shuffle(pool.filter(function (c) { return c.g !== 'Crew & chat'; }), rand).slice(0, 16);
      picks = shuffle(crew.concat(rest), rand);
    } else {
      picks = shuffle(pool, rand).slice(0, 24);
    }
    var cells = [], i, k = 0;
    for (i = 0; i < 25; i++) { cells.push(i === FREE ? { free: true, t: 'Vice City Sunset', g: 'Free space' } : picks[k++]); }
    return cells;
  }

  /* ---------- state ---------- */
  var cur = null, cells = [], stamped = new Set(), prevLines = 0, quiet = true;
  function lineStatus() {
    var done = [], i;
    for (i = 0; i < LINES.length; i++) { if (LINES[i].every(function (n) { return stamped.has(n); })) done.push(i); }
    return done;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function yesterday() {
    var d = new Date(); d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function recordProgress() {
    var arr = Array.from(stamped).filter(function (n) { return n !== FREE; }).sort(function (a, b) { return a - b; });
    delete data.prog[cur.code];
    if (arr.length) { data.prog[cur.code] = { m: cur.mode, s: arr }; }
    var keys = Object.keys(data.prog);
    while (keys.length > 24) { delete data.prog[keys.shift()]; }
  }
  function recordWin(lines) {
    var st = data.st, key = cur.mode + ':' + cur.code, d = today();
    if (lines.length && st.done.indexOf(key) < 0) {
      st.done.push(key); if (st.done.length > 400) st.done.shift();
      st.completed++;
      if (st.last !== d) { st.streak = (st.last === yesterday()) ? st.streak + 1 : 1; st.last = d; }
      if (st.streak > st.best) st.best = st.streak;
    }
    if (stamped.size === 25 && st.bo.indexOf(key) < 0) {
      st.bo.push(key); if (st.bo.length > 400) st.bo.shift(); st.blackouts++;
    }
  }

  /* ---------- rendering ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var tiles = [];
  function render() {
    var html = '', i, c;
    for (i = 0; i < 25; i++) {
      c = cells[i];
      html += '<button type="button" class="cb-tile' + (c.free ? ' is-free' : '') + '" data-i="' + i + '" aria-pressed="false">' +
        '<span class="cb-g">' + esc(c.free ? 'Free space' : c.g) + '</span>' +
        '<span class="cb-t">' + esc(c.t) + '</span>' +
        '<svg class="cb-stamp" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="currentColor" stroke-width="1"/><path d="M20 33.5l8.5 8.5L45 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>';
    }
    els.board.innerHTML = html;
    tiles = Array.from(els.board.querySelectorAll('.cb-tile'));
  }
  function paint() {
    var done = lineStatus(), inLine = new Set(), n = 0;
    done.forEach(function (li) { LINES[li].forEach(function (x) { inLine.add(x); }); });
    tiles.forEach(function (el, i) {
      var on = stamped.has(i), c = cells[i], r = Math.floor(i / 5) + 1, col = (i % 5) + 1;
      el.classList.toggle('is-on', on);
      el.classList.toggle('is-line', inLine.has(i));
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.setAttribute('aria-label', 'Row ' + r + ' column ' + col + ': ' + c.t + (c.free ? ' (free space)' : '') + (on ? ', stamped' : ', not stamped'));
      if (on) n++;
    });
    els.lines.textContent = done.length + ' / 12';
    els.stamped.textContent = (n - 1) + ' / 24';
    var full = n === 25, won = done.length > 0;
    els.board.classList.toggle('has-bingo', won);
    els.banner.hidden = !won;
    els.banner.classList.toggle('is-black', full);
    els.bannerT.textContent = full ? 'BLACKOUT' : 'BINGO';
    els.bannerS.textContent = full ? 'Every tile stamped. Total chaos.' : done.length + (done.length === 1 ? ' line' : ' lines') + ' complete. Keep going for more.';
    els.status.textContent = full ? 'Blackout' : won ? 'Bingo' : (n - 1 === 0 ? 'Ready' : 'In play');
    if (!quiet && done.length > prevLines) {
      els.live.textContent = full ? 'Blackout! Every tile is stamped.' : 'Bingo! ' + done.length + (done.length === 1 ? ' line' : ' lines') + ' complete.';
    }
    prevLines = done.length;
    els.share.disabled = false;
    return { done: done, n: n };
  }
  function paintStats() {
    var s = data.st;
    els.sDone.textContent = s.completed; els.sStreak.textContent = s.streak; els.sBest.textContent = s.best; els.sBlack.textContent = s.blackouts;
  }
  function paintHeader() {
    els.seed.value = cur.code;
    els.code.textContent = cur.code;
    Array.prototype.forEach.call(els.modes, function (b) {
      var on = b.getAttribute('data-mode') === cur.mode;
      b.setAttribute('aria-checked', on ? 'true' : 'false'); b.classList.toggle('is-on', on); b.tabIndex = on ? 0 : -1;
    });
    els.modeNote.textContent = ({
      std: 'A mix of everything Leonida throws at you. No time limit, play it your way.',
      coop: 'Built for two or more. Extra crew and chat tiles, so friends and streamers can call shots together. Everyone who opens the same code gets the same card.',
      speed: 'Quick wins only. Every tile can be done in a 30 minute session. Start a timer and see how many lines you can stamp.'
    })[cur.mode];
    try { history.replaceState(null, '', location.pathname + location.search + hashFor(cur)); } catch (e) {}
    document.title = 'Leonida Chaos Bingo ' + cur.code + ' | Gatorline';
  }

  function openBoard(sd) {
    quiet = true;
    cur = sd; cells = buildBoard(sd); stamped = new Set([FREE]);
    var p = data.prog[sd.code];
    if (p && p.m === sd.mode) { p.s.forEach(function (n) { if (n >= 0 && n < 25 && n !== FREE) stamped.add(n); }); }
    prevLines = 0;
    els.previewBox.hidden = true;
    render(); paintHeader(); paint(); paintStats();
    data.cur = { code: sd.code, mode: sd.mode, custom: !!sd.custom };
    save();
    quiet = false;
  }
  function newBoard(mode) {
    var m = mode || cur.mode, sd;
    do { sd = { mode: m, code: MODES[m].prefix + '-' + randomDigits() }; } while (cur && sd.code === cur.code);
    openBoard(sd);
  }

  /* ---------- share ---------- */
  function shareText() {
    var done = lineStatus(), inLine = new Set(), n = stamped.size;
    done.forEach(function (li) { LINES[li].forEach(function (x) { inLine.add(x); }); });
    var head = n === 25 ? 'BLACKOUT' : done.length ? 'BINGO x' + done.length : 'No bingo yet';
    var rows = [], r, c, i, row;
    for (r = 0; r < 5; r++) {
      row = '';
      for (c = 0; c < 5; c++) {
        i = r * 5 + c;
        row += i === FREE ? '\uD83C\uDF05' : (stamped.has(i) ? (inLine.has(i) ? '\uD83D\uDFE8' : '\uD83D\uDFE7') : '\u2B1B');
      }
      rows.push(row);
    }
    return 'Leonida Chaos Bingo ' + cur.code + '\n' + head + ' \u00B7 ' + (n - 1) + '/24 stamped \u00B7 ' + MODES[cur.mode].label + '\n\n' + rows.join('\n') + '\n\nPlay this exact card: ' + linkFor(cur);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea'), ok = false;
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  var toastT;
  function toast(msg) {
    els.live.textContent = msg;
    var t = $('#cb-toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }

  /* ---------- events ---------- */
  els.board.addEventListener('click', function (e) {
    var b = e.target.closest('.cb-tile'); if (!b) return;
    var i = +b.getAttribute('data-i');
    if (i === FREE) { toast('The Vice City Sunset is always free.'); return; }
    if (stamped.has(i)) stamped.delete(i); else stamped.add(i);
    b.classList.remove('pop'); void b.offsetWidth; if (stamped.has(i)) b.classList.add('pop');
    var res = paint();
    recordProgress(); recordWin(res.done); save(); paintStats();
  });
  els.board.addEventListener('keydown', function (e) {
    var b = e.target.closest('.cb-tile'); if (!b) return;
    var i = +b.getAttribute('data-i'), n = null;
    if (e.key === 'ArrowRight') n = i % 5 < 4 ? i + 1 : null;
    else if (e.key === 'ArrowLeft') n = i % 5 > 0 ? i - 1 : null;
    else if (e.key === 'ArrowDown') n = i < 20 ? i + 5 : null;
    else if (e.key === 'ArrowUp') n = i > 4 ? i - 5 : null;
    if (n !== null) { e.preventDefault(); tiles[n].focus(); }
  });
  Array.prototype.forEach.call(els.modes, function (b, idx, list) {
    b.addEventListener('click', function () { newBoard(b.getAttribute('data-mode')); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      var nx = list[(idx + d + list.length) % list.length]; nx.focus(); newBoard(nx.getAttribute('data-mode'));
    });
  });
  els.newb.addEventListener('click', function () { newBoard(); toast('New board dealt.'); });
  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var sd = parseSeed(els.seed.value, cur.mode);
    if (!sd) { toast('Type a seed code like GATOR-4821.'); els.seed.focus(); return; }
    openBoard(sd); toast('Loaded ' + sd.code + '.');
  });
  els.copy.addEventListener('click', function () {
    Promise.resolve(copyText(linkFor(cur))).then(function (ok) { toast(ok ? 'Invite link copied. Send it to your crew.' : 'Copy failed. Long-press the address bar to copy the link.'); });
  });
  els.share.addEventListener('click', function () {
    var t = shareText();
    els.preview.value = t; els.previewBox.hidden = false;
    Promise.resolve(copyText(t)).then(function (ok) { toast(ok ? 'Result copied. Paste it anywhere.' : 'Select the text below to copy it.'); });
  });
  els.reset.addEventListener('click', function () {
    if (stamped.size <= 1) return;
    stamped = new Set([FREE]); prevLines = 0; paint(); recordProgress(); save(); toast('Stamps cleared. Same card, fresh start.');
  });
  els.wipe.addEventListener('click', function () {
    if (!window.confirm('Clear your saved bingo boards and stats from this browser?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    data = blank(); newBoard(cur.mode); paintStats(); toast('Saved bingo data cleared.');
  });
  window.addEventListener('hashchange', function () {
    var sd = seedFromHash();
    if (sd && (!cur || sd.code !== cur.code || sd.mode !== cur.mode)) openBoard(sd);
  });

  /* ---------- start ---------- */
  var start = seedFromHash();
  if (!start && data.cur) { start = parseSeed(data.cur.code, data.cur.mode); if (start && data.cur.custom) start.custom = true; if (start) start.mode = data.cur.mode; }
  if (!start) start = { mode: 'std', code: 'GATOR-' + randomDigits() };
  openBoard(start);
  window.glChaosBingo = { shareText: shareText, parseSeed: parseSeed };
})();
